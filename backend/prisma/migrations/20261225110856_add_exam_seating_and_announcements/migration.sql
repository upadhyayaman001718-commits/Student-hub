-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('NORMAL', 'URGENT');

-- CreateTable
CREATE TABLE "Exam" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "examDate" TIMESTAMP(3) NOT NULL,
    "shift" TEXT,
    "startTime" TEXT,
    "endTime" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Exam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamSeating" (
    "id" SERIAL NOT NULL,
    "examId" INTEGER NOT NULL,
    "admissionNo" TEXT NOT NULL,
    "enrollmentNo" TEXT,
    "studentName" TEXT NOT NULL,
    "program" TEXT NOT NULL,
    "semester" TEXT NOT NULL,
    "section" TEXT,
    "subjectCode" TEXT NOT NULL,
    "roomNo" TEXT NOT NULL,
    "seatNo" TEXT NOT NULL,

    CONSTRAINT "ExamSeating_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Announcement" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" "Priority" NOT NULL DEFAULT 'NORMAL',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Announcement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExamSeating_admissionNo_idx" ON "ExamSeating"("admissionNo");

-- CreateIndex
CREATE INDEX "ExamSeating_examId_idx" ON "ExamSeating"("examId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamSeating_examId_admissionNo_subjectCode_key" ON "ExamSeating"("examId", "admissionNo", "subjectCode");

-- CreateIndex
CREATE UNIQUE INDEX "ExamSeating_examId_roomNo_seatNo_key" ON "ExamSeating"("examId", "roomNo", "seatNo");

-- AddForeignKey
ALTER TABLE "ExamSeating" ADD CONSTRAINT "ExamSeating_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam"("id") ON DELETE CASCADE ON UPDATE CASCADE;
