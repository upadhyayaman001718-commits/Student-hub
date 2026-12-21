import { Router } from "express";
import resourceRoutes from "../features/resources/routes/resource.routes";
import authRoutes from "../features/auth/routes/auth.routes";
import academicRoutes from "../features/academic/routes/academic.routes";
import adminRoutes from "../features/admin/routes/admin.routes";

const router = Router();

router.use("/resources", resourceRoutes);
router.use("/auth", authRoutes);
router.use("/academic", academicRoutes);
router.use("/admin", adminRoutes);

export default router;
