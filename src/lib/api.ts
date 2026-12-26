import { Resource } from "@/shared/data/resources";

export type { Resource };

export const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}
const TOKEN_KEY = "student_hub_token";

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "MODERATOR"
  | "STUDENT";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

export interface UpdateResourceInput {
  title?: string;
  subject?: string;
  semester?: number;
  program?: string;
  course?: string;
  resourceType?: string;
}

export const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const handleResponse = async <T>(response: Response): Promise<T> => {
  if (response.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem("student_hub_user");
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || "Session expired or unauthorized. Please log in again.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || `Request failed with status ${response.status}`);
  }

  return response.json();
};

export const getResources = async () => {
  const response = await fetch(`${API_URL}/api/resources`);
  return handleResponse<{ success: boolean; data: Resource[] }>(response);
};

export const getMyResources = async () => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/resources/my`, {
    headers,
  });
  return handleResponse<{ success: boolean; data: Resource[] }>(response);
};

export const getResourceById = async (id: string | number) => {
  const response = await fetch(`${API_URL}/api/resources/${id}`);
  return handleResponse<{ success: boolean; data: Resource }>(response);
};

export const getResourceFileUrl = async (id: string | number) => {
  const response = await fetch(`${API_URL}/api/resources/${id}/file`);
  return handleResponse<{ success: boolean; data: { url: string } }>(response);
};

export const getResourceDownloadUrl = async (id: string | number) => {
  const response = await fetch(`${API_URL}/api/resources/${id}/download`);
  return handleResponse<{ success: boolean; data: { url: string } }>(response);
};

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return handleResponse<LoginResponse>(response);
};

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: AuthUser;
}

export const registerUser = async (name: string, email: string, password: string): Promise<RegisterResponse> => {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  return handleResponse<RegisterResponse>(response);
};

export const uploadResource = async (formData: FormData) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/resources/upload`, {
    method: "POST",
    headers,
    body: formData,
  });

  return handleResponse<{ success: boolean; message: string; data: Resource }>(response);
};

export const updateResource = async (id: string | number, data: UpdateResourceInput) => {
  const headers = {
    ...getAuthHeaders(),
    "Content-Type": "application/json",
  };
  const response = await fetch(`${API_URL}/api/resources/${id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify(data),
  });

  return handleResponse<{ success: boolean; message: string; data: Resource }>(response);
};

export const deleteResource = async (id: string | number) => {
  const headers = getAuthHeaders();
  const response = await fetch(`${API_URL}/api/resources/${id}`, {
    method: "DELETE",
    headers,
  });

  return handleResponse<{ success: boolean; message: string; data: Resource }>(response);
};



export const getAcademicPrograms = async () => {
  const res = await fetch(`${API_URL}/api/academic/programs`);
  return handleResponse(res);
};

export const getAcademicCourses = async (programId: number) => {
  const res = await fetch(
    `${API_URL}/api/academic/courses?programId=${programId}`
  );
  return handleResponse(res);
};

export const getAcademicSemesters = async (courseId: number) => {
  const res = await fetch(
    `${API_URL}/api/academic/semesters?courseId=${courseId}`
  );
  return handleResponse(res);
};

export const getAcademicSubjects = async (semesterId: number) => {
  const res = await fetch(
    `${API_URL}/api/academic/subjects?semesterId=${semesterId}`
  );
  return handleResponse(res);
};

// Exam Seating API
export interface ExamSeatingRecord {
  id: number;
  examId: number;
  admissionNo: string;
  enrollmentNo?: string;
  studentName: string;
  program: string;
  semester: string;
  section?: string;
  subjectCode: string;
  roomNo: string;
  seatNo: string;
  exam: {
    id: number;
    title: string;
    examDate: string;
    shift?: string;
    startTime?: string;
    endTime?: string;
    isPublished: boolean;
  };
}

export const lookupExamSeating = async (admissionNo: string) => {
  const res = await fetch(`${API_URL}/api/exam-seating/lookup?admissionNo=${encodeURIComponent(admissionNo)}`);
  return handleResponse<{ success: boolean; count: number; data: ExamSeatingRecord[] }>(res);
};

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

export const previewExamExcel = async (examId: number, file: File) => {
  const headers = getAuthHeaders();
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_URL}/api/exam-seating/admin/exams/${examId}/preview-excel`, {
    method: "POST",
    headers,
    body: formData,
  });
  return handleResponse<{ success: boolean; data: any }>(res);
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

// Announcements API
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

export const getPublicAnnouncements = async () => {
  const res = await fetch(`${API_URL}/api/announcements`);
  return handleResponse<{ success: boolean; count: number; data: AnnouncementItem[] }>(res);
};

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


