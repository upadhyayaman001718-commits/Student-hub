
import ExcelJS from "exceljs";
import pdfParse from "pdf-parse";
import { Readable } from "stream";
import prisma from "../../../lib/prisma";

export interface CurriculumRow {
  rowNumber: number;
  program: string;
  course: string;
  semester: number;
  code: string | null;
  name: string;
  semesterId?: number;
  status: "VALID" | "DUPLICATE" | "INVALID";
  message?: string;
}

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

const requiredHeaders = [
  "program",
  "course",
  "semester",
  "subject code",
  "subject name",
];

export const previewCurriculumImport = async (
  fileBuffer: Buffer,
  fileName: string
) => {
  const workbook = new ExcelJS.Workbook();

  // Read Excel or CSV
  if (fileName.toLowerCase().endsWith(".csv")) {
    await workbook.csv.read(
      Readable.from(fileBuffer.toString("utf8"))
    );
  } else {
    await workbook.xlsx.load(fileBuffer as any);
  }

  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    throw new Error("The uploaded file contains no worksheet.");
  }

  // Read and validate headers
  const headers: string[] = [];

  worksheet.getRow(1).eachCell((cell, colNumber) => {
    headers[colNumber] = normalize(cell.text);
  });

  const missingHeaders = requiredHeaders.filter(
    (header) => !headers.includes(header)
  );

  if (missingHeaders.length > 0) {
    throw new Error(
      `Missing required columns: ${missingHeaders.join(", ")}`
    );
  }

  const column = (header: string) => headers.indexOf(header);

  const rows: CurriculumRow[] = [];
  const seenSubjects = new Set<string>();

  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);

    // Skip completely empty rows
    if (!row.hasValues) continue;

    const program = row.getCell(column("program")).text.trim();
const course = row.getCell(column("course")).text.trim();
const semesterValue = row.getCell(column("semester")).text.trim();
const code = row.getCell(column("subject code")).text.trim();
const name = row.getCell(column("subject name")).text.trim();

    const semester = Number(semesterValue);

    const result: CurriculumRow = {
      rowNumber,
      program,
      course,
      semester,
      code: code || null,
      name,
      status: "INVALID",
    };

    if (!program || !course || !semesterValue || !name) {
      result.message = "Program, course, semester and subject name are required.";
      rows.push(result);
      continue;
    }

    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
      result.message = "Semester must be a whole number between 1 and 8.";
      rows.push(result);
      continue;
    }

    // Resolve existing Program
    const programRecord = await prisma.program.findFirst({
      where: {
        name: { equals: program, mode: "insensitive" },
        isActive: true,
      },
    });

    if (!programRecord) {
      result.message = `Program "${program}" was not found.`;
      rows.push(result);
      continue;
    }

    // Resolve Course under that Program
    const courseRecord = await prisma.course.findFirst({
      where: {
        name: { equals: course, mode: "insensitive" },
        programId: programRecord.id,
        isActive: true,
      },
    });

    if (!courseRecord) {
      result.message = `Course "${course}" was not found under ${program}.`;
      rows.push(result);
      continue;
    }

    // Resolve Semester under that Course
    const semesterRecord = await prisma.semester.findFirst({
      where: {
        number: semester,
        courseId: courseRecord.id,
        isActive: true,
      },
    });

    if (!semesterRecord) {
      result.message = `Semester ${semester} was not found under ${course}.`;
      rows.push(result);
      continue;
    }

    result.semesterId = semesterRecord.id;

    // Detect duplicates inside the uploaded file
    const duplicateKey = `${semesterRecord.id}:${normalize(name)}`;

    if (seenSubjects.has(duplicateKey)) {
      result.status = "DUPLICATE";
      result.message = "Duplicate subject in uploaded file.";
      rows.push(result);
      continue;
    }

    seenSubjects.add(duplicateKey);

    // Detect subjects already present in PostgreSQL
    const existingSubject = await prisma.subject.findFirst({
      where: {
        semesterId: semesterRecord.id,
        name: { equals: name, mode: "insensitive" },
      },
    });

    if (existingSubject) {
      result.status = "DUPLICATE";
      result.message = "Subject already exists in this semester.";
      rows.push(result);
      continue;
    }

    result.status = "VALID";
    rows.push(result);
  }

  return {
    summary: {
      totalRows: rows.length,
      valid: rows.filter((r) => r.status === "VALID").length,
      duplicates: rows.filter((r) => r.status === "DUPLICATE").length,
      invalid: rows.filter((r) => r.status === "INVALID").length,
    },
    rows,
  };
};


export interface CurriculumImportInput {
  program: string;
  course: string;
  semester: number;
  code: string | null;
  name: string;
}


export const confirmCurriculumImport = async (
  inputRows: CurriculumImportInput[]
) => {
  if (!Array.isArray(inputRows) || inputRows.length === 0) {
    throw new Error("No curriculum rows were provided.");
  }

  if (inputRows.length > 2000) {
    throw new Error("Maximum 2000 rows are allowed per import.");
  }

  return prisma.$transaction(
    async (tx) => {
      // 1. Validate incoming data before database processing
      for (const row of inputRows) {
        if (
          typeof row.program !== "string" ||
          typeof row.course !== "string" ||
          typeof row.name !== "string" ||
          !row.program.trim() ||
          !row.course.trim() ||
          !row.name.trim() ||
          !Number.isInteger(row.semester) ||
          row.semester < 1 ||
          row.semester > 8 ||
          (row.code !== null && typeof row.code !== "string")
        ) {
          throw new Error("Invalid curriculum data received.");
        }
      }

      // 2. Fetch active programs in one query
      const programs = await tx.program.findMany({
        where: { isActive: true },
      });

      const programMap = new Map(
        programs.map((p) => [normalize(p.name), p])
      );

      // 3. Fetch active courses in one query
      const courses = await tx.course.findMany({
        where: {
          isActive: true,
          programId: { in: programs.map((p) => p.id) },
        },
      });

      const courseMap = new Map(
        courses.map((c) => [
          `${c.programId}:${normalize(c.name)}`,
          c,
        ])
      );

      // 4. Fetch active semesters in one query
      const semesters = await tx.semester.findMany({
        where: {
          isActive: true,
          courseId: { in: courses.map((c) => c.id) },
        },
      });

      const semesterMap = new Map(
        semesters.map((s) => [`${s.courseId}:${s.number}`, s])
      );

      // 5. Resolve every input row using in-memory maps
      const resolvedRows: {
        semesterId: number;
        name: string;
        code: string | null;
      }[] = [];

      const seen = new Set<string>();

      let skipped = 0;

      for (const row of inputRows) {
        const program = programMap.get(normalize(row.program.trim()));

        if (!program) {
          throw new Error(`Program "${row.program}" was not found.`);
        }

        const course = courseMap.get(
          `${program.id}:${normalize(row.course.trim())}`
        );

        if (!course) {
          throw new Error(
            `Course "${row.course}" was not found under ${program.name}.`
          );
        }

        const semester = semesterMap.get(
          `${course.id}:${row.semester}`
        );

        if (!semester) {
          throw new Error(
            `Semester ${row.semester} was not found under ${course.name}.`
          );
        }

        const name = row.name.trim();
        const duplicateKey = `${semester.id}:${normalize(name)}`;

        if (seen.has(duplicateKey)) {
          skipped++;
          continue;
        }

        seen.add(duplicateKey);

        resolvedRows.push({
          semesterId: semester.id,
          name,
          code: row.code?.trim() || null,
        });
      }

      // 6. Fetch existing subjects in one query
      const semesterIds = [
        ...new Set(resolvedRows.map((r) => r.semesterId)),
      ];

      const existingSubjects = await tx.subject.findMany({
        where: {
          semesterId: { in: semesterIds },
        },
        select: {
          semesterId: true,
          name: true,
        },
      });

      const existingKeys = new Set(
        existingSubjects.map(
          (s) => `${s.semesterId}:${normalize(s.name)}`
        )
      );

      // 7. Keep only subjects that don't already exist
      const subjectsToCreate = resolvedRows.filter((subject) => {
        const key = `${subject.semesterId}:${normalize(subject.name)}`;

        if (existingKeys.has(key)) {
          skipped++;
          return false;
        }

        existingKeys.add(key);
        return true;
      });

      // 8. Insert subjects in one database operation
      const result = await tx.subject.createMany({
        data: subjectsToCreate,
        skipDuplicates: true,
      });

      return {
        created: result.count,
        skipped: skipped + subjectsToCreate.length - result.count,
        total: inputRows.length,
      };
    },
    {
      maxWait: 10000,
      timeout: 30000,
    }
  );
};
