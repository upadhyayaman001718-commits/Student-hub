import { Request, Response } from "express";
import prisma from "../../../lib/prisma";

export async function getAdminStats(req: Request, res: Response) {
  try {
    const [
      totalUsers,
      totalResources,
      totalPrograms,
      totalCourses,
      totalSubjects,
      recentResources,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.resource.count(),
      prisma.program.count(),
      prisma.course.count(),
      prisma.subject.count(),
      prisma.resource.findMany({
        take: 5,
        orderBy: { id: "desc" },
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
      prisma.user.findMany({
        take: 5,
        orderBy: { id: "desc" },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        counts: {
          users: totalUsers,
          resources: totalResources,
          programs: totalPrograms,
          courses: totalCourses,
          subjects: totalSubjects,
        },
        recentResources,
        recentUsers,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch admin statistics" });
  }
}

export async function getUsers(req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { resources: true } },
      },
      orderBy: { id: "desc" },
    });
    return res.status(200).json({ success: true, data: users });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to fetch users" });
  }
}

export async function updateUserRole(req: Request, res: Response) {
  try {
    const targetUserId = Number(req.params.id);
    const { role } = req.body;
    const requestingUser = req.user;

    const validRoles = ["SUPER_ADMIN", "ADMIN", "MODERATOR", "STUDENT"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role specified" });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "Target user not found" });
    }

    // Prevent modifying Super Admin unless Super Admin
    if (targetUser.role === "SUPER_ADMIN" && requestingUser?.role !== "SUPER_ADMIN") {
      return res.status(403).json({ success: false, message: "Only a Super Admin can modify another Super Admin's role" });
    }

    const updated = await prisma.user.update({
      where: { id: targetUserId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    return res.status(200).json({ success: true, message: "User role updated successfully", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to update user role" });
  }
}

export async function adminDeleteResource(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const resource = await prisma.resource.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Resource moderated and deleted successfully", data: resource });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error?.message || "Failed to delete resource" });
  }
}
