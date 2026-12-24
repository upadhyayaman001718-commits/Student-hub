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

