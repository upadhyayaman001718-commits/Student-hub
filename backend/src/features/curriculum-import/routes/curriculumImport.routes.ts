
import { Router } from "express";
import multer from "multer";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import { previewCurriculum, confirmCurriculum } from "../controllers/curriculumImport.controller";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (_req, file, callback) => {
    const allowedExtensions = [".xlsx", ".xls", ".csv", ".pdf"];
    const extension = file.originalname
      .toLowerCase()
      .slice(file.originalname.lastIndexOf("."));

    if (!allowedExtensions.includes(extension)) {
      return callback(new Error("Only .xlsx, .xls, .csv, and .pdf files are allowed."));
    }

    callback(null, true);
  },
});

router.post(
  "/preview",
  authenticateToken,
  requireRole(["SUPER_ADMIN", "ADMIN"]),
  upload.single("file"),
  previewCurriculum
);

router.post(
  "/confirm",
  authenticateToken,
  requireRole(["SUPER_ADMIN", "ADMIN"]),
  confirmCurriculum
);
export default router;
