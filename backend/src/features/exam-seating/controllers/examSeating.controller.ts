import { Request, Response, NextFunction } from "express";
import { ExamSeatingService } from "../services/examSeating.service";

export async function lookupExamSeating(req: Request, res: Response, next: NextFunction) {
  try {
    const admissionNo = req.query.admissionNo as string;
    if (!admissionNo) {
      return res.status(400).json({
        success: false,
        error: "Admission number parameter (?admissionNo=...) is required.",
      });
    }

    const seatings = await ExamSeatingService.lookupByAdmissionNo(admissionNo);
    return res.status(200).json({
      success: true,
      count: seatings.length,
      data: seatings,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminCreateExam(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, examDate, shift, startTime, endTime } = req.body;
    if (!title || !examDate) {
      return res.status(400).json({ success: false, error: "Title and examDate are required." });
    }

    const exam = await ExamSeatingService.createExam({
      title,
      examDate,
      shift,
      startTime,
      endTime,
    });

    return res.status(201).json({
      success: true,
      message: "Exam created successfully.",
      data: exam,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminListExams(req: Request, res: Response, next: NextFunction) {
  try {
    const exams = await ExamSeatingService.listExams();
    return res.status(200).json({
      success: true,
      data: exams,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminSetPublishStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const examId = parseInt(String(req.params.id || ""), 10);
    const { isPublished } = req.body;
    if (isNaN(examId) || typeof isPublished !== "boolean") {
      return res.status(400).json({ success: false, error: "Valid exam ID and boolean isPublished flag required." });
    }

    const exam = await ExamSeatingService.setExamPublishStatus(examId, isPublished);
    return res.status(200).json({
      success: true,
      message: `Exam ${isPublished ? "published" : "unpublished"} successfully.`,
      data: exam,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminPreviewExcel(req: Request, res: Response, next: NextFunction) {
  try {
    const examId = parseInt(String(req.params.examId || ""), 10);
    if (isNaN(examId)) {
      return res.status(400).json({ success: false, error: "Valid exam ID required." });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: "Excel file upload is required." });
    }

    const preview = await ExamSeatingService.parseAndValidateExcel(examId, req.file.buffer);
    return res.status(200).json({
      success: true,
      data: preview,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message || "Failed to parse Excel file." });
  }
}

export async function adminImportExcel(req: Request, res: Response, next: NextFunction) {
  try {
    const examId = parseInt(String(req.params.examId || ""), 10);
    if (isNaN(examId)) {
      return res.status(400).json({ success: false, error: "Valid exam ID required." });
    }

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ success: false, error: "Excel file upload is required." });
    }

    const result = await ExamSeatingService.importExcel(examId, req.file.buffer);
    return res.status(200).json({
      success: true,
      message: "Excel import completed successfully.",
      data: result,
    });
  } catch (error: any) {
    return res.status(400).json({ success: false, error: error.message || "Excel import failed." });
  }
}
