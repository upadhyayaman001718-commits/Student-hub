import { API_URL, getAuthHeaders, handleResponse } from "./api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role?: string;
}

export interface AdminStats {
  counts: {
    users: number;
    resources: number;
    programs: number;
    courses: number;
    subjects: number;
  };
  recentResources: any[];
  recentUsers: any[];
}

export const getAdminStats = async () => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/admin/stats`, { headers });
  return handleResponse<{ success: boolean; data: AdminStats }>(response);
};

export const getAdminUsers = async () => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/admin/users`, { headers });
  return handleResponse<{ success: boolean; data: any[] }>(response);
};

export const updateUserRole = async (userId: number, role: string) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const response = await fetch(`${API_URL}/api/admin/users/${userId}/role`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ role }),
  });
  return handleResponse<{ success: boolean; message: string; data: any }>(response);
};

export const adminDeleteResource = async (resourceId: number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/admin/resources/${resourceId}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; message: string; data: any }>(response);
};

export const getPrograms = async () => {
  const response = await fetch(`${API_URL}/api/academic/programs`);
  return handleResponse<{ success: boolean; data: any[] }>(response);
};

export const createProgram = async (data: { name: string; slug: string }) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const response = await fetch(`${API_URL}/api/academic/programs`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const deleteProgram = async (id: number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/academic/programs/${id}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const getCourses = async () => {
  const response = await fetch(`${API_URL}/api/academic/courses`);
  return handleResponse<{ success: boolean; data: any[] }>(response);
};

export const createCourse = async (data: { name: string; slug: string; programId: number }) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const response = await fetch(`${API_URL}/api/academic/courses`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const deleteCourse = async (id: number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/academic/courses/${id}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const getSemesters = async (courseId?: number) => {
  const url = courseId ? `${API_URL}/api/academic/semesters?courseId=${courseId}` : `${API_URL}/api/academic/semesters`;
  const response = await fetch(url);
  return handleResponse<{ success: boolean; data: any[] }>(response);
};

export const createSemester = async (data: { number: number; courseId: number }) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const response = await fetch(`${API_URL}/api/academic/semesters`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const deleteSemester = async (id: number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/academic/semesters/${id}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const getSubjects = async (semesterId?: number) => {
  const url = semesterId ? `${API_URL}/api/academic/subjects?semesterId=${semesterId}` : `${API_URL}/api/academic/subjects`;
  const response = await fetch(url);
  return handleResponse<{ success: boolean; data: any[] }>(response);
};

export const createSubject = async (data: { name: string; code?: string; semesterId: number }) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const response = await fetch(`${API_URL}/api/academic/subjects`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};

export const deleteSubject = async (id: number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/academic/subjects/${id}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; data: any }>(response);
};


export interface CurriculumPreviewRow {
  rowNumber: number;
  program: string;
  course: string;
  semester: number;
  code: string | null;
  name: string;
  semesterId?: number;
  status: "VALID" | "DUPLICATE" | "INVALID";
  message?: string;
}

export interface CurriculumPreviewResult {
  summary: {
    totalRows: number;
    valid: number;
    duplicates: number;
    invalid: number;
  };
  rows: CurriculumPreviewRow[];
}

export const previewCurriculumImport = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/api/curriculum-import/preview`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: formData,
    }
  );

  return handleResponse<{
    success: boolean;
    message: string;
    data: CurriculumPreviewResult;
  }>(response);
};

export const confirmCurriculumImport = async (
  rows: CurriculumPreviewRow[]
) => {
  const response = await fetch(
    `${API_URL}/api/curriculum-import/confirm`,
    {
      method: "POST",
      headers: {
        ...getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        rows: rows.filter((row) => row.status === "VALID").map(
          ({ program, course, semester, code, name }) => ({
            program,
            course,
            semester,
            code,
            name,
          })
        ),
      }),
    }
  );

  return handleResponse<{
    success: boolean;
    message: string;
    data: {
      created: number;
      skipped: number;
      total: number;
    };
  }>(response);
};

// Exam Seating & Announcements Admin APIs
export const getAdminExams = async () => {
  const headers = getAuthHeaders();
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams`, { headers });
  return handleResponse<{ success: boolean; data: any[] }>(res);
};

export const createExam = async (data: { title: string; examDate: string; shift?: string; startTime?: string; endTime?: string }) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; message: string; data: any }>(res);
};

export const publishExam = async (examId: number, isPublished: boolean) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams/${examId}/publish`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ isPublished }),
  });
  return handleResponse<{ success: boolean; message: string; data: any }>(res);
};

export interface ExamSeatingPreviewRow {
  rowNumber: number;
  sheetName: string;
  sNo?: any;
  admissionNo: string;
  enrollmentNo?: string;
  studentName: string;
  program: string;
  semester: string;
  section?: string;
  subjectCode: string;
  roomNo: string;
  seatNo: string;
  status: "VALID" | "DUPLICATE" | "INVALID";
  message?: string;
}

export interface ExamSeatingPreviewResult {
  totalRows: number;
  validRows: number;
  duplicateRows: number;
  invalidRows: number;
  errors: ExamSeatingPreviewRow[];
  previewData: ExamSeatingPreviewRow[];
  allRows: ExamSeatingPreviewRow[];
  hasConflicts: boolean;
}

export const previewExamExcel = async (examId: number, file: File) => {
  const headers = getAuthHeaders();
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams/${examId}/preview-excel`, {
    method: "POST",
    headers,
    body: formData,
  });
  return handleResponse<{ success: boolean; data: ExamSeatingPreviewResult }>(res);
};

export const importExamExcel = async (examId: number, file: File) => {
  const headers = getAuthHeaders();
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams/${examId}/import-excel`, {
    method: "POST",
    headers,
    body: formData,
  });
  return handleResponse<{ success: boolean; message: string; data: any }>(res);
};

export interface AnnouncementItem {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: "NORMAL" | "URGENT";
  published: boolean;
  publishedAt?: string;
  link?: string;
  createdAt: string;
}

export const getAdminAnnouncements = async () => {
  const headers = getAuthHeaders();
  const res = await fetch(`${API_URL}/api/announcements/admin`, { headers });
  return handleResponse<{ success: boolean; count: number; data: AnnouncementItem[] }>(res);
};

export const createAnnouncement = async (data: Partial<AnnouncementItem>) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const res = await fetch(`${API_URL}/api/announcements`, {
    method: "POST",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; message: string; data: AnnouncementItem }>(res);
};

export const updateAnnouncement = async (id: number, data: Partial<AnnouncementItem>) => {
  const headers = { ...getAuthHeaders(), "Content-Type": "application/json" };
  const res = await fetch(`${API_URL}/api/announcements/${id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(data),
  });
  return handleResponse<{ success: boolean; message: string; data: AnnouncementItem }>(res);
};

export const deleteAnnouncement = async (id: number) => {
  const headers = getAuthHeaders();
  const res = await fetch(`${API_URL}/api/announcements/${id}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse<{ success: boolean; message: string }>(res);
};


