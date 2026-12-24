
import prisma from "../../../lib/prisma";
import type { Prisma } from "@prisma/client";
import {
  getFileUrlFromS3,
  getDownloadUrl,
} from "../../../services/s3.services";

const resourceInclude = {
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
};


// Keep the existing arguments compatible with older callers.
// New uploads should supply subjectId.
export const createResource = async (
  title: string,
  subject: string,
  semester: number,
  s3Key: string,
  fileName?: string,
  fileType?: string,
  program?: string,
  course?: string,
  resourceType?: string,
  userId?: number,
  subjectId?: number
) => {
  if (!userId) {
    throw new Error("Authenticated user is required");
  }

  return prisma.resource.create({
  data: {
  title,
  subject,
  semester,
  s3Key,
  fileName,
  fileType,
  program,
  course,
  resourceType,
  userId,
  subjectId: subjectId ?? null,
},
    include: resourceInclude,
  });
};

export const getAllResources = async () => {
  return prisma.resource.findMany({
    include: resourceInclude,
    orderBy: { id: "desc" },
  });
};

export const getUserResources = async (userId: number) => {
  return prisma.resource.findMany({
    where: { userId },
    include: resourceInclude,
    orderBy: { id: "desc" },
  });
};

export const getResourceById = async (id: number) => {
  return prisma.resource.findUnique({
    where: { id },
    include: resourceInclude,
  });
};

export const getResourceFileUrl = async (id: number) => {
  const resource = await prisma.resource.findUnique({ where: { id } });

  if (!resource) throw new Error("Resource not found");
  if (!resource.s3Key) throw new Error("Resource file not found");

  return getFileUrlFromS3(resource.s3Key);
};

export const getResourceDownloadUrl = async (id: number) => {
  const resource = await prisma.resource.findUnique({ where: { id } });

  if (!resource) throw new Error("Resource not found");
  if (!resource.s3Key) throw new Error("Resource file not found");

  return getDownloadUrl(resource.s3Key);
};

export const updateResource = async (
  id: number,
  data: {
    title?: string;
    subject?: string;
    semester?: number;
    program?: string;
    course?: string;
    resourceType?: string;
    subjectId?: number;
  }
) => {
  const { subjectId, ...otherData } = data;

  return prisma.resource.update({
    where: { id },
    data: {
  ...otherData,
  ...(subjectId !== undefined ? { subjectId } : {}),
},
    include: resourceInclude,
  });
};

export const deleteResource = async (id: number) => {
  return prisma.resource.delete({ where: { id } });
};
