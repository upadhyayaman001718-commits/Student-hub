
import { Request, Response, NextFunction } from "express";
import {
  previewCurriculumImport,
  confirmCurriculumImport,
} from "../services/curriculumImport.service";

export const previewCurriculum = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel, CSV, or PDF curriculum file.",
      });
    }

    const result = await previewCurriculumImport(
      req.file.buffer,
      req.file.originalname
    );

    return res.status(200).json({
      success: true,
      message: "Curriculum preview generated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};



export const confirmCurriculum = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const result = await confirmCurriculumImport(req.body.rows);

    return res.status(200).json({
      success: true,
      message: "Curriculum imported successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
