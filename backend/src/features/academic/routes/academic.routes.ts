import { Router } from "express";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import {
  getPrograms, createProgram, updateProgram, deleteProgram,
  getCourses, createCourse, updateCourse, deleteCourse,
  getSemesters, createSemester, deleteSemester,
  getSubjects, createSubject, updateSubject, deleteSubject,
} from "../controllers/academic.controller";

const router = Router();

// Publicly readable academic hierarchy (for student dropdowns & browsing)
router.get("/programs", getPrograms);
router.get("/courses", getCourses);
router.get("/semesters", getSemesters);
router.get("/subjects", getSubjects);

// Admin / Super Admin protected mutations
const adminOrSuper = [authenticateToken, requireRole(["SUPER_ADMIN", "ADMIN"])];

router.post("/programs", adminOrSuper, createProgram);
router.patch("/programs/:id", adminOrSuper, updateProgram);
router.delete("/programs/:id", adminOrSuper, deleteProgram);

router.post("/courses", adminOrSuper, createCourse);
router.patch("/courses/:id", adminOrSuper, updateCourse);
router.delete("/courses/:id", adminOrSuper, deleteCourse);

router.post("/semesters", adminOrSuper, createSemester);
router.delete("/semesters/:id", adminOrSuper, deleteSemester);

router.post("/subjects", adminOrSuper, createSubject);
router.patch("/subjects/:id", adminOrSuper, updateSubject);
router.delete("/subjects/:id", adminOrSuper, deleteSubject);

export default router;
