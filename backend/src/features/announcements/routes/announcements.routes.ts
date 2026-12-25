import { Router } from "express";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import {
  getPublicAnnouncements,
  adminGetAllAnnouncements,
  adminCreateAnnouncement,
  adminUpdateAnnouncement,
  adminDeleteAnnouncement,
} from "../controllers/announcements.controller";

const router = Router();
const modOrHigher = [authenticateToken, requireRole(["SUPER_ADMIN", "ADMIN", "MODERATOR"])];

// Public
router.get("/", getPublicAnnouncements);

// Admin
router.get("/admin", modOrHigher, adminGetAllAnnouncements);
router.post("/", modOrHigher, adminCreateAnnouncement);
router.patch("/:id", modOrHigher, adminUpdateAnnouncement);
router.delete("/:id", modOrHigher, adminDeleteAnnouncement);

export default router;
