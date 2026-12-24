import prisma from "../../../lib/prisma";
import { getDownloadUrl } from "../../../services/s3.services";
import { Router } from "express";
import { validate } from "../../../middleware/validate.middleware";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { createResourceScheme, updateResourceScheme } from "../../../validators/resource.schema";
import {
  getResources,
  getMyResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  getResourceFile,
  getResourceDownload,
} from "../controllers/resource.controller";
import multer from "multer";
import { uploadFileToS3 } from "../../../services/s3.services";

const upload = multer({ storage: multer.memoryStorage(), });

const router = Router();

router.get("/", getResources);

router.get("/my", authenticateToken, getMyResources);

router.get("/:id/file", getResourceFile);

router.get("/:id/download", getResourceDownload);

router.get("/:id", getResourceById);

router.post(
  "/",
  authenticateToken,
  validate(createResourceScheme),
  createResource
);

router.patch("/:id", authenticateToken, validate(updateResourceScheme),
  updateResource);

router.delete("/:id", authenticateToken, deleteResource);


router.post(
  "/upload",
  authenticateToken,
  upload.single("file"),
  async (req, res, next) => {
    let uploadedKey: string | undefined;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file received",
        });
      }

      const userId = Number(req.user?.userId);
      const subjectId = Number(req.body.subjectId);
      const title = String(req.body.title || "").trim();
      const resourceType = String(req.body.resourceType || "").trim();

      if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid authenticated user",
        });
      }

      if (!Number.isInteger(subjectId) || subjectId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid subject",
        });
      }

      if (!title) {
        return res.status(400).json({
          success: false,
          message: "Resource title is required",
        });
      }

      // Resolve the complete academic hierarchy from the database.
      const academicSubject = await prisma.subject.findFirst({
        where: {
          id: subjectId,
          isActive: true,
          semester: {
            isActive: true,
            course: {
              isActive: true,
              program: {
                isActive: true,
              },
            },
          },
        },
        include: {
          semester: {
            include: {
              course: {
                include: {
                  program: true,
                },
              },
            },
          },
        },
      });

      if (!academicSubject) {
        return res.status(404).json({
          success: false,
          message: "Selected subject is unavailable",
        });
      }

      // Upload file to S3.
      const result = await uploadFileToS3(req.file);
      uploadedKey = result.key;

      const semester = academicSubject.semester;
      const course = semester.course;
      const program = course.program;

      const resource = await prisma.resource.create({
        data: {
          title,
          subject: academicSubject.name,
          subjectId: academicSubject.id,
          semester: semester.number,
          program: program.name,
          course: course.name,
          resourceType: resourceType || null,
          fileName: result.fileName,
          s3Key: result.key,
          fileType: result.fileType,
          userId,
        },
        include: {
          subjectRef: {
            include: {
              semester: {
                include: {
                  course: {
                    include: {
                      program: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      return res.status(201).json({
        success: true,
        message: "Resource uploaded successfully",
        data: resource,
      });
    } catch (error) {
      console.error("Resource upload error:", error);
      next(error);
    }
  }
);




export default router;