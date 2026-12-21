import { Router } from "express";
import { authenticateToken } from "../../../middleware/auth.middleware";
import { requireRole } from "../../../middleware/rbac.middleware";
import {
  getAdminStats,
  getUsers,
  updateUserRole,
  adminDeleteResource,
} from "../controllers/admin.controller";

const router = Router();

// All admin routes require authentication and at least MODERATOR or ADMIN/SUPER_ADMIN role
const modOrHigher = [authenticateToken, requireRole(["SUPER_ADMIN", "ADMIN", "MODERATOR"])];
const adminOrSuper = [authenticateToken, requireRole(["SUPER_ADMIN", "ADMIN"])];
const superOnly = [authenticateToken, requireRole(["SUPER_ADMIN"])];

router.get("/stats", modOrHigher, getAdminStats);
router.get("/users", adminOrSuper, getUsers);
router.patch("/users/:id/role", superOnly, updateUserRole);
router.delete("/resources/:id", modOrHigher, adminDeleteResource);

export default router;
