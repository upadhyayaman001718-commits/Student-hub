import { Router } from "express";
import multer from "multer";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import {
  lookupExamSeating,
  adminCreateExam,
  adminListExams,
  adminSetPublishStatus,
  adminPreviewExcel,
  adminImportExcel,
} from "../controllers/examSeating.controller";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.mimetype === "application/vnd.ms-excel" ||
      file.originalname.match(/\.(xlsx|xls)$/i)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel (.xlsx, .xls) files are allowed!"));
    }
  },
});

const router = Router();

const modOrHigher = [authenticateToken, requireRole(["SUPER_ADMIN", "ADMIN", "MODERATOR"])];

// Public
router.get("/lookup", lookupExamSeating);

// Admin
router.get("/admin/exams", modOrHigher, adminListExams);
router.post("/admin/exams", modOrHigher, adminCreateExam);
router.patch("/admin/exams/:id/publish", modOrHigher, adminSetPublishStatus);
router.post("/admin/exams/:examId/preview-excel", modOrHigher, upload.single("file"), adminPreviewExcel);
router.post("/admin/exams/:examId/import-excel", modOrHigher, upload.single("file"), adminImportExcel);

export default router;
