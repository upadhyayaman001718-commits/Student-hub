import prisma from "../../../lib/prisma";
import ExcelJS from "exceljs";

export interface SeatingRowPreviewItem {
  rowNumber: number;
  sheetName: string;
  admissionNo: string;
  enrollmentNo?: string;
  studentName: string;
  program: string;
  semester: string;
  section?: string;
  subjectCode: string;
  roomNo: string;
  seatNo: string;
  status: "VALID" | "DUPLICATE" | "INVALID";
  message?: string;
}

export class ExamSeatingService {
  static async lookupByAdmissionNo(admissionNo: string) {
    if (!admissionNo) return [];

    const cleanNo = admissionNo.trim();
    const seatings = await prisma.examSeating.findMany({
      where: {
        admissionNo: {
          equals: cleanNo,
          mode: "insensitive",
        },
        exam: {
          isPublished: true,
        },
      },
      include: {
        exam: true,
      },
      orderBy: {
        exam: {
          examDate: "desc",
        },
      },
    });

    return seatings;
  }

  static async createExam(data: {
    title: string;
    examDate: string | Date;
    shift?: string;
    startTime?: string;
    endTime?: string;
  }) {
    return prisma.exam.create({
      data: {
        title: data.title,
        examDate: new Date(data.examDate),
        shift: data.shift,
        startTime: data.startTime,
        endTime: data.endTime,
        isPublished: false,
      },
    });
  }

  static async listExams() {
    return prisma.exam.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { seatings: true },
        },
      },
    });
  }

  static async setExamPublishStatus(examId: number, isPublished: boolean) {
    return prisma.exam.update({
      where: { id: examId },
      data: { isPublished },
    });
  }

  static async parseAndValidateExcel(examId: number, buffer: Buffer) {
    const workbook = new ExcelJS.Workbook();
    try {
      await workbook.xlsx.load(buffer as any);
    } catch (e: any) {
      throw new Error("Invalid Excel file format or corrupted file.");
    }

    if (!workbook.worksheets || workbook.worksheets.length === 0) {
      throw new Error("Excel workbook contains no worksheets.");
    }

    const allParsedRows: {
      rowNumber: number;
      sheetName: string;
      sNo: any;
      admissionNo: string;
      enrollmentNo: string;
      studentName: string;
      program: string;
      semester: string;
      section: string;
      subjectCode: string;
      roomNo: string;
      seatNo: string;
    }[] = [];

    // Robust cell text extractor handling richText, objects, numbers, and strings
    const getCellText = (val: any): string => {
      if (val === null || val === undefined) return "";
      if (typeof val === "object") {
        if (val.text !== undefined) return String(val.text).trim();
        if (val.result !== undefined) return String(val.result).trim();
        if (Array.isArray(val.richText)) {
          return val.richText.map((rt: any) => rt.text || "").join("").trim();
        }
        return String(val.result || val.text || "");
      }
      return String(val).trim();
    };

    let globalColMap = {
      admissionNo: 2,
      enrollmentNo: 3,
      studentName: 4,
      program: 5,
      semester: 6,
      section: 7,
      subjectCode: 8,
      roomNo: 9,
      seatNo: 10,
    };

    // Iterate through all worksheets in the workbook
    workbook.eachSheet((worksheet, sheetIdx) => {
      let sheetColMap = { ...globalColMap };
      let headerFound = false;

      worksheet.eachRow((row, rowNumber) => {
        const values = (row.values as any[]).map(getCellText);
        const rowText = values.join(" ").toLowerCase();

        // Check if this row is a header row
        if (!headerFound && (rowText.includes("admission") || rowText.includes("roll") || rowText.includes("seat") || rowText.includes("room"))) {
          headerFound = true;
          values.forEach((val, idx) => {
            const h = val.toLowerCase().replace(/\n/g, " ");
            if (h.includes("admission") || h.includes("adm") || h.includes("roll")) sheetColMap.admissionNo = idx;
            else if (h.includes("enroll") || h.includes("enrol")) sheetColMap.enrollmentNo = idx;
            else if (h.includes("name") || h.includes("student")) sheetColMap.studentName = idx;
            else if (h.includes("program") || h.includes("programme") || h.includes("course") || h.includes("degree")) sheetColMap.program = idx;
            else if (h.includes("sem") || h.includes("year")) sheetColMap.semester = idx;
            else if (h.includes("sec") || h.includes("section")) sheetColMap.section = idx;
            else if (h.includes("sub") || h.includes("code") || h.includes("paper")) sheetColMap.subjectCode = idx;
            else if (h.includes("room")) sheetColMap.roomNo = idx;
            else if (h.includes("seat") || h.includes("bench")) sheetColMap.seatNo = idx;
          });
          globalColMap = { ...sheetColMap };
          return;
        }

        // If sheet 1 has not found header yet within metadata rows, skip
        if (sheetIdx === 0 && !headerFound) {
          return;
        }

        const valArray = row.values as any[];
        const admIdx = sheetColMap.admissionNo;
        const enrIdx = sheetColMap.enrollmentNo;
        const nameIdx = sheetColMap.studentName;
        const progIdx = sheetColMap.program;
        const semIdx = sheetColMap.semester;
        const secIdx = sheetColMap.section;
        const subIdx = sheetColMap.subjectCode;
        const roomIdx = sheetColMap.roomNo;
        const seatIdx = sheetColMap.seatNo;

        const admissionNo = getCellText(valArray[admIdx]);
        const studentName = getCellText(valArray[nameIdx]);
        const subjectCode = getCellText(valArray[subIdx]).toUpperCase();
        const roomNo = getCellText(valArray[roomIdx]);
        const seatNo = getCellText(valArray[seatIdx]);

        // Skip blank rows or header repetitions
        if (!admissionNo && !studentName && !subjectCode && !roomNo && !seatNo) return;
        const lowerAdm = admissionNo.toLowerCase();
        if (lowerAdm.includes("admission") || lowerAdm.includes("roll") || lowerAdm.includes("s. no") || lowerAdm.includes("galgotias") || lowerAdm.includes("uttar pradesh") || lowerAdm.includes("end term") || lowerAdm.includes("date of exam")) {
          return;
        }

        allParsedRows.push({
          rowNumber,
          sheetName: worksheet.name,
          sNo: valArray[1],
          admissionNo: admissionNo.toUpperCase(),
          enrollmentNo: getCellText(valArray[enrIdx]),
          studentName,
          program: getCellText(valArray[progIdx]),
          semester: getCellText(valArray[semIdx]),
          section: getCellText(valArray[secIdx]),
          subjectCode,
          roomNo,
          seatNo,
        });
      });
    });

    if (allParsedRows.length === 0) {
      throw new Error("Excel file is empty or missing required data rows/headers.");
    }

    const totalRows = allParsedRows.length;
    const previewRows: SeatingRowPreviewItem[] = [];

    // Tracking maps for duplicate & conflict detection
    const fileSeatMap = new Set<string>();
    const fileStudentSubMap = new Set<string>();

    // Fetch existing DB records for this exam to detect DB conflicts
    const existingSeatings = await prisma.examSeating.findMany({
      where: { examId },
    });
    const dbSeatMap = new Set(existingSeatings.map((s) => `${s.roomNo}_${s.seatNo}`));
    const dbStudentSubMap = new Set(existingSeatings.map((s) => `${s.admissionNo}_${s.subjectCode}`));

    let validCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;

    for (const r of allParsedRows) {
      let status: "VALID" | "DUPLICATE" | "INVALID" = "VALID";
      let message = "";

      // 1. Check mandatory fields
      if (!r.admissionNo || !r.studentName || !r.program || !r.semester || !r.subjectCode || !r.roomNo || !r.seatNo) {
        status = "INVALID";
        message = "Missing mandatory fields (AdmissionNo, Name, Program, Semester, SubjectCode, RoomNo, SeatNo).";
        invalidCount++;
      } else {
        const seatKey = `${r.roomNo}_${r.seatNo}`;
        const studentSubKey = `${r.admissionNo}_${r.subjectCode}`;

        // 2. Check seat conflict in file or DB
        if (fileSeatMap.has(seatKey) || dbSeatMap.has(seatKey)) {
          status = "INVALID";
          message = `Seat conflict: Room ${r.roomNo}, Seat ${r.seatNo} is already allocated.`;
          invalidCount++;
        }
        // 3. Check student-subject duplicate in file or DB
        else if (fileStudentSubMap.has(studentSubKey) || dbStudentSubMap.has(studentSubKey)) {
          status = "DUPLICATE";
          message = `Duplicate entry: Student ${r.admissionNo} already registered for Subject ${r.subjectCode}.`;
          duplicateCount++;
        } else {
          fileSeatMap.add(seatKey);
          fileStudentSubMap.add(studentSubKey);
          validCount++;
        }
      }

      previewRows.push({
        rowNumber: r.rowNumber,
        sheetName: r.sheetName,
        admissionNo: r.admissionNo,
        enrollmentNo: r.enrollmentNo,
        studentName: r.studentName,
        program: r.program,
        semester: r.semester,
        section: r.section,
        subjectCode: r.subjectCode,
        roomNo: r.roomNo,
        seatNo: r.seatNo,
        status,
        message: message || undefined,
      });
    }

    const errorsList = previewRows.filter((r) => r.status === "INVALID" || r.status === "DUPLICATE");

    return {
      totalRows,
      validRows: validCount,
      duplicateRows: duplicateCount,
      invalidRows: invalidCount,
      errors: errorsList,
      previewData: previewRows.slice(0, 100), // first 100 for UI preview
      allRows: previewRows,
      hasConflicts: invalidCount > 0,
    };
  }

  static async importExcel(examId: number, buffer: Buffer) {
    const parseResult = await this.parseAndValidateExcel(examId, buffer);
    const validItems = parseResult.allRows.filter((r) => r.status === "VALID");

    let importedCount = 0;
    let skippedCount = parseResult.duplicateRows + parseResult.invalidRows;

    await prisma.$transaction(
      async (tx) => {
        const batchSize = 1000;
        for (let i = 0; i < validItems.length; i += batchSize) {
          const batch = validItems.slice(i, i + batchSize).map((r) => ({
            examId,
            admissionNo: r.admissionNo,
            enrollmentNo: r.enrollmentNo,
            studentName: r.studentName,
            program: r.program,
            semester: r.semester,
            section: r.section,
            subjectCode: r.subjectCode,
            roomNo: r.roomNo,
            seatNo: r.seatNo,
          }));

          if (batch.length > 0) {
            const result = await tx.examSeating.createMany({
              data: batch,
              skipDuplicates: true,
            });
            importedCount += result.count;
          }
        }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    );

    return {
      importedCount,
      skippedCount,
      totalProcessed: parseResult.totalRows,
    };
  }
}
