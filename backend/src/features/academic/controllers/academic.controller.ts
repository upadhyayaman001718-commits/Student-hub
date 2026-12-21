import { Request, Response } from "express";
import prisma from "../../../lib/prisma";

// ================= PROGRAMS =================

export async function getPrograms(req: Request, res: Response) {
  try {
    const programs = await prisma.program.findMany({
      include: {
        courses: {
          include: {
            semesters: {
              include: {
                subjects: true,
              },
            },
          },
        },
      },
      orderBy: { name: "asc" },
    });
    return res.status(200).json({ success: true, data: programs });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch programs" });
  }
}

export async function createProgram(req: Request, res: Response) {
  try {
    const { name, slug } = req.body;
    if (!name || !slug) {
      return res.status(400).json({ success: false, message: "Name and slug are required" });
    }

    const program = await prisma.program.create({
      data: { name: name.trim(), slug: slug.trim().toLowerCase() },
    });

    return res.status(201).json({ success: true, message: "Program created successfully", data: program });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to create program" });
  }
}

export async function updateProgram(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, slug, isActive } = req.body;

    const program = await prisma.program.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug: slug.trim().toLowerCase() }),
        ...(typeof isActive === "boolean" && { isActive }),
      },
    });

    return res.status(200).json({ success: true, message: "Program updated successfully", data: program });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to update program" });
  }
}

export async function deleteProgram(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const program = await prisma.program.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Program deleted successfully", data: program });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to delete program (may have active dependencies)" });
  }
}

// ================= COURSES =================

export async function getCourses(req: Request, res: Response) {
  try {
    const { programId } = req.query;
    const courses = await prisma.course.findMany({
      where: programId ? { programId: Number(programId) } : undefined,
      include: {
        program: true,
        semesters: {
          include: { subjects: true },
          orderBy: { number: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });
    return res.status(200).json({ success: true, data: courses });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch courses" });
  }
}

export async function createCourse(req: Request, res: Response) {
  try {
    const { name, slug, programId } = req.body;
    if (!name || !slug || !programId) {
      return res.status(400).json({ success: false, message: "Name, slug, and programId are required" });
    }

    const course = await prisma.course.create({
      data: {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        programId: Number(programId),
      },
    });

    return res.status(201).json({ success: true, message: "Course created successfully", data: course });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to create course" });
  }
}

export async function updateCourse(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, slug, programId, isActive } = req.body;

    const course = await prisma.course.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(slug && { slug: slug.trim().toLowerCase() }),
        ...(programId && { programId: Number(programId) }),
        ...(typeof isActive === "boolean" && { isActive }),
      },
    });

    return res.status(200).json({ success: true, message: "Course updated successfully", data: course });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to update course" });
  }
}

export async function deleteCourse(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const course = await prisma.course.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Course deleted successfully", data: course });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to delete course" });
  }
}

// ================= SEMESTERS =================

export async function getSemesters(req: Request, res: Response) {
  try {
    const { courseId } = req.query;
    const semesters = await prisma.semester.findMany({
      where: courseId ? { courseId: Number(courseId) } : undefined,
      include: {
        course: true,
        subjects: true,
      },
      orderBy: { number: "asc" },
    });
    return res.status(200).json({ success: true, data: semesters });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch semesters" });
  }
}

export async function createSemester(req: Request, res: Response) {
  try {
    const { number, courseId } = req.body;
    if (!number || !courseId) {
      return res.status(400).json({ success: false, message: "Number and courseId are required" });
    }

    const semester = await prisma.semester.create({
      data: {
        number: Number(number),
        courseId: Number(courseId),
      },
    });

    return res.status(201).json({ success: true, message: "Semester created successfully", data: semester });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to create semester" });
  }
}

export async function deleteSemester(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const semester = await prisma.semester.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Semester deleted successfully", data: semester });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to delete semester" });
  }
}

// ================= SUBJECTS =================

export async function getSubjects(req: Request, res: Response) {
  try {
    const { semesterId } = req.query;
    const subjects = await prisma.subject.findMany({
      where: semesterId ? { semesterId: Number(semesterId) } : undefined,
      include: {
        semester: {
          include: { course: true },
        },
      },
      orderBy: { name: "asc" },
    });
    return res.status(200).json({ success: true, data: subjects });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch subjects" });
  }
}

export async function createSubject(req: Request, res: Response) {
  try {
    const { name, code, semesterId } = req.body;
    if (!name || !semesterId) {
      return res.status(400).json({ success: false, message: "Name and semesterId are required" });
    }

    const subject = await prisma.subject.create({
      data: {
        name: name.trim(),
        code: code ? code.trim().toUpperCase() : null,
        semesterId: Number(semesterId),
      },
    });

    return res.status(201).json({ success: true, message: "Subject created successfully", data: subject });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to create subject" });
  }
}

export async function updateSubject(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const { name, code, semesterId, isActive } = req.body;

    const subject = await prisma.subject.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(code !== undefined && { code: code ? code.trim().toUpperCase() : null }),
        ...(semesterId && { semesterId: Number(semesterId) }),
        ...(typeof isActive === "boolean" && { isActive }),
      },
    });

    return res.status(200).json({ success: true, message: "Subject updated successfully", data: subject });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to update subject" });
  }
}

export async function deleteSubject(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const subject = await prisma.subject.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Subject deleted successfully", data: subject });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to delete subject" });
  }
}
