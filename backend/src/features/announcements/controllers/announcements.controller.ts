import { Request, Response, NextFunction } from "express";
import prisma from "../../../lib/prisma";

export async function getPublicAnnouncements(req: Request, res: Response, next: NextFunction) {
  try {
    const announcements = await prisma.announcement.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
    });
    return res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminGetAllAnnouncements(req: Request, res: Response, next: NextFunction) {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminCreateAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, description, category, priority, published, link } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ success: false, error: "Title, description, and category are required." });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        description,
        category,
        priority: priority || "NORMAL",
        published: !!published,
        publishedAt: published ? new Date() : null,
        link,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Announcement created successfully.",
      data: announcement,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminUpdateAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id || ""), 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Valid announcement ID required." });
    }

    const { title, description, category, priority, published, link } = req.body;

    const existing = await prisma.announcement.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: "Announcement not found." });
    }

    const wasPublished = existing.published;
    const isNowPublished = published !== undefined ? !!published : wasPublished;

    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(category !== undefined && { category }),
        ...(priority !== undefined && { priority }),
        ...(published !== undefined && {
          published: isNowPublished,
          publishedAt: isNowPublished && !wasPublished ? new Date() : isNowPublished ? existing.publishedAt : null,
        }),
        ...(link !== undefined && { link }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Announcement updated successfully.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function adminDeleteAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(String(req.params.id || ""), 10);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: "Valid announcement ID required." });
    }

    await prisma.announcement.delete({ where: { id } });
    return res.status(200).json({
      success: true,
      message: "Announcement deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}
