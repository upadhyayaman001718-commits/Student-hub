"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/shared/components/layout/Navbar";
import Footer from "@/shared/components/layout/Footer";
import Container from "@/shared/components/layout/Container";
import { useAuth } from "@/shared/context/AuthContext";
import {
  getAdminStats,
  getAdminUsers,
  updateUserRole,
  adminDeleteResource,
  getPrograms,
  createProgram,
  deleteProgram,
  getCourses,
  createCourse,
  deleteCourse,
  previewCurriculumImport,
  confirmCurriculumImport,
  type CurriculumPreviewResult,
} from "@/lib/adminApi";
import {
  LayoutDashboard, GraduationCap, FolderKanban, Users, Shield,
  Settings, Loader2, AlertCircle, Plus, Trash2, CheckCircle2,
  FileText, ArrowUpRight, Lock, RotateCcw,FileSpreadsheet,
Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"overview" | "academic" | "resources" | "users">("overview");
  const [stats, setStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [programsList, setProgramsList] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [allResources, setAllResources] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states for academic management
  const [newProgName, setNewProgName] = useState("");
  const [newProgSlug, setNewProgSlug] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseSlug, setNewCourseSlug] = useState("");
  const [newCourseProgId, setNewCourseProgId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [curriculumFile, setCurriculumFile] = useState<File | null>(null);
  const [curriculumPreview, setCurriculumPreview] = useState<CurriculumPreviewResult | null>(null);

  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, usersRes, progsRes, coursesRes] = await Promise.all([
        getAdminStats(),
        getAdminUsers().catch(() => ({ success: true, data: [] })),
        getPrograms(),
        getCourses(),
      ]);

      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
        setAllResources(statsRes.data.recentResources || []);
      }
      if (usersRes.success && usersRes.data) setUsersList(usersRes.data);
      if (progsRes.success && progsRes.data) setProgramsList(progsRes.data);
      if (coursesRes.success && coursesRes.data) setCoursesList(coursesRes.data);
    } catch (err: any) {
      setError(err?.message || "Failed to load administration data. Make sure you have admin privileges.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgName || !newProgSlug) return;
    try {
      setActionLoading(true);
      await createProgram({ name: newProgName, slug: newProgSlug });
      setNewProgName("");
      setNewProgSlug("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create program");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteProgram = async (id: number) => {
    if (!confirm("Are you sure you want to delete this program?")) return;
    try {
      setActionLoading(true);
      await deleteProgram(id);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete program");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName || !newCourseSlug || !newCourseProgId) return;
    try {
      setActionLoading(true);
      await createCourse({ name: newCourseName, slug: newCourseSlug, programId: Number(newCourseProgId) });
      setNewCourseName("");
      setNewCourseSlug("");
      setNewCourseProgId("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create course");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteCourse = async (id: number) => {
    if (!confirm("Are you sure you want to delete this course?")) return;
    try {
      setActionLoading(true);
      await deleteCourse(id);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete course");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCurriculumPreview = async () => {
  if (!curriculumFile) return;

  try {
    setImportLoading(true);
    setImportMessage("");
    setCurriculumPreview(null);

    const response = await previewCurriculumImport(curriculumFile);

    if (response.success) {
      setCurriculumPreview(response.data);
    }
  } catch (err: any) {
    setImportMessage(err?.message || "Failed to preview curriculum.");
  } finally {
    setImportLoading(false);
  }
};

const handleCurriculumConfirm = async () => {
  if (!curriculumPreview || curriculumPreview.summary.valid === 0) return;

  if (!confirm(
    `Import ${curriculumPreview.summary.valid} valid subjects into Student Hub?`
  )) return;

  try {
    setImportLoading(true);
    setImportMessage("");

    const response = await confirmCurriculumImport(curriculumPreview.rows);

    setImportMessage(
      `Import successful! Created: ${response.data.created}, Skipped: ${response.data.skipped}.`
    );

    setCurriculumPreview(null);
    setCurriculumFile(null);

    await fetchData();
  } catch (err: any) {
    setImportMessage(err?.message || "Curriculum import failed.");
  } finally {
    setImportLoading(false);
  }
};

  const handleUpdateRole = async (userId: number, newRole: string) => {
    try {
      setActionLoading(true);
      await updateUserRole(userId, newRole);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to update user role");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteResource = async (resourceId: number) => {
    if (!confirm("Are you sure you want to remove this resource?")) return;
    try {
      setActionLoading(true);
      await adminDeleteResource(resourceId);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete resource");
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#080A12] text-white flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        <p className="text-sm text-slate-400">Loading Administration Suite…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[#080A12] text-slate-100 min-h-screen selection:bg-indigo-500/25 selection:text-indigo-200">
      <div aria-hidden="true" className="fixed inset-0 bg-grid pointer-events-none -z-10" />
      <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[500px] glow-mesh pointer-events-none -z-10" />

      <Navbar />

      <main className="flex-1 py-12 md:py-16">
        <Container>
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-8 border-b border-white/[0.06]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 label-mono text-indigo-400 mb-3">
                <Shield className="h-3.5 w-3.5" />
                Administrative Control Panel
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                System Administration
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Manage academic catalogs, moderation queues, user roles, and system telemetry.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 label-mono bg-[#111525] px-4 py-2 rounded-xl border border-white/8">
                Role: <strong className="text-indigo-400">{user?.role || "ADMIN"}</strong>
              </span>
            </div>
          </div>

          {error ? (
            <div className="glass-light rounded-2xl p-8 border border-rose-500/20 text-center max-w-lg mx-auto space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-white">Access Restricted / Error</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{error}</p>
              <button
                onClick={fetchData}
                className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold shadow-md hover:bg-indigo-500 transition-all cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Tabs Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-white/[0.06] pb-4">
                {[
                  { id: "overview", label: "Overview", icon: LayoutDashboard },
                  { id: "academic", label: "Academic Catalog", icon: FolderKanban },
                  { id: "resources", label: "Resource Moderation", icon: FileText },
                  { id: "users", label: "User Management", icon: Users },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        active
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-400/30 shadow-lg shadow-indigo-500/20"
                          : "glass border-white/6 text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && stats && (
                <div className="space-y-8 animate-in fade-in duration-200">
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                      { label: "Total Users", value: stats.counts.users, icon: Users, color: "text-indigo-400" },
                      { label: "Total Resources", value: stats.counts.resources, icon: FileText, color: "text-purple-400" },
                      { label: "Programmes", value: stats.counts.programs, icon: GraduationCap, color: "text-cyan-400" },
                      { label: "Courses", value: stats.counts.courses, icon: FolderKanban, color: "text-emerald-400" },
                      { label: "Subjects", value: stats.counts.subjects, icon: Shield, color: "text-amber-400" },
                    ].map(({ label, value, icon: Icon, color }) => (
                      <div key={label} className="glass-light rounded-2xl p-5 border border-white/8 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="label-mono text-slate-500">{label}</span>
                          <Icon className={`h-4.5 w-4.5 ${color}`} />
                        </div>
                        <p className="text-2xl font-black text-white">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent uploads */}
                    <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-4">
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <FileText className="h-4.5 w-4.5 text-indigo-400" />
                        Recent Uploads
                      </h2>
                      <div className="divide-y divide-white/6">
                        {stats.recentResources.map((res: any) => (
                          <div key={res.id} className="py-3 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">{res.title}</p>
                              <p className="text-xs text-slate-400">
                                {res.subject} • Uploaded by {res.user?.name || "Unknown"}
                              </p>
                            </div>
                            <Badge className="label-mono bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                              Sem {res.semester}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent users */}
                    <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-4">
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <Users className="h-4.5 w-4.5 text-purple-400" />
                        Recent Registrations
                      </h2>
                      <div className="divide-y divide-white/6">
                        {stats.recentUsers.map((u: any) => (
                          <div key={u.id} className="py-3 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">{u.name}</p>
                              <p className="text-xs text-slate-400 truncate">{u.email}</p>
                            </div>
                            <Badge className="label-mono bg-purple-500/10 text-purple-400 border-purple-500/20">
                              {u.role}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ACADEMIC MANAGEMENT */}
              {activeTab === "academic" && (
                <div className="space-y-10 animate-in fade-in duration-200">
                  {/* Create Programme */}
                  <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Manage Programmes</h2>
                    <form onSubmit={handleCreateProgram} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <input
                        type="text"
                        placeholder="Programme Name (e.g. B.Tech)"
                        value={newProgName}
                        onChange={(e) => setNewProgName(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Slug (e.g. b-tech)"
                        value={newProgSlug}
                        onChange={(e) => setNewProgSlug(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="h-11 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                      >
                        <Plus className="h-4 w-4" />
                        Add Programme
                      </button>
                    </form>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/6">
                      {programsList.map((prog: any) => (
                        <div key={prog.id} className="rounded-xl border border-white/8 bg-[#131828] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">{prog.name}</p>
                            <span className="label-mono text-slate-500">{prog.slug}</span>
                          </div>
                          <button
                            onClick={() => handleDeleteProgram(prog.id)}
                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete programme"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Create Course */}
                  <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Manage Courses / Branches</h2>
                    <form onSubmit={handleCreateCourse} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <select
                        value={newCourseProgId}
                        onChange={(e) => setNewCourseProgId(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white cursor-pointer"
                        required
                      >
                        <option value="">Select Programme</option>
                        {programsList.map((p: any) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Course Name (e.g. Computer Science)"
                        value={newCourseName}
                        onChange={(e) => setNewCourseName(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Slug (e.g. computer-science)"
                        value={newCourseSlug}
                        onChange={(e) => setNewCourseSlug(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="h-11 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                      >
                        <Plus className="h-4 w-4" />
                        Add Course
                      </button>
                    </form>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-white/6">
                      {coursesList.map((course: any) => (
                        <div key={course.id} className="rounded-xl border border-white/8 bg-[#131828] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">{course.name}</p>
                            <p className="text-xs text-slate-400">{course.program?.name} ({course.slug})</p>
                          </div>
                          <button
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete course"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>

{/* Curriculum Bulk Import */}
<div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
  <div className="flex items-center gap-3">
    <div className="h-11 w-11 rounded-xl bg-emerald-500/10 flex items-center justify-center">
      <FileSpreadsheet className="h-5 w-5 text-emerald-400" />
    </div>
    <div>
      <h2 className="text-base font-bold text-white">
        Curriculum Bulk Import
      </h2>
      <p className="text-xs text-slate-400">
        Import semester-wise subjects using Excel or CSV.
      </p>
    </div>
  </div>

  <div className="rounded-xl border border-dashed border-white/15 bg-[#131828] p-5 space-y-4">
    <input
      type="file"
      accept=".xlsx,.csv"
      onChange={(e) => {
        setCurriculumFile(e.target.files?.[0] || null);
        setCurriculumPreview(null);
        setImportMessage("");
      }}
      className="block w-full text-xs text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white file:font-bold file:cursor-pointer"
    />

    {curriculumFile && (
      <p className="text-xs text-emerald-400">
        Selected: {curriculumFile.name}
      </p>
    )}

    <button
      type="button"
      onClick={handleCurriculumPreview}
      disabled={!curriculumFile || importLoading}
      className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
    >
      {importLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Upload className="h-4 w-4" />
      )}
      Generate Preview
    </button>
  </div>

  {importMessage && (
    <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4 text-sm text-indigo-300">
      {importMessage}
    </div>
  )}

  {curriculumPreview && (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            label: "Total Rows",
            value: curriculumPreview.summary.totalRows,
            color: "text-white",
          },
          {
            label: "Valid",
            value: curriculumPreview.summary.valid,
            color: "text-emerald-400",
          },
          {
            label: "Duplicates",
            value: curriculumPreview.summary.duplicates,
            color: "text-amber-400",
          },
          {
            label: "Invalid",
            value: curriculumPreview.summary.invalid,
            color: "text-rose-400",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-[#131828] border border-white/8 p-4"
          >
            <p className="text-xs text-slate-400">{item.label}</p>
            <p className={`text-2xl font-bold mt-1 ${item.color}`}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/8">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="bg-[#131828] text-slate-400">
            <tr>
              <th className="p-3">Row</th>
              <th className="p-3">Course</th>
              <th className="p-3">Semester</th>
              <th className="p-3">Code</th>
              <th className="p-3">Subject</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {curriculumPreview.rows.map((row) => (
              <tr key={row.rowNumber}>
                <td className="p-3 text-slate-400">{row.rowNumber}</td>
                <td className="p-3 text-slate-300">{row.course}</td>
                <td className="p-3 text-slate-300">{row.semester}</td>
                <td className="p-3 text-slate-300">{row.code || "—"}</td>
                <td className="p-3 text-white">
                  <div>{row.name || "—"}</div>
                  {row.message && (
                    <p className="text-rose-400 mt-1">{row.message}</p>
                  )}
                </td>
                <td className="p-3">
                  <Badge
                    className={
                      row.status === "VALID"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : row.status === "DUPLICATE"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }
                  >
                    {row.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={handleCurriculumConfirm}
        disabled={
          importLoading || curriculumPreview.summary.valid === 0
        }
        className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
      >
        {importLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
        Confirm Import ({curriculumPreview.summary.valid})
      </button>
    </div>
  )}
</div>

                  </div>
                </div>
              )}

              {/* TAB 3: RESOURCE MODERATION */}
              {activeTab === "resources" && (
                <div className="glass-light rounded-2xl border border-white/8 overflow-hidden animate-in fade-in duration-200">
                  <div className="p-6 border-b border-white/6 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-white">Resource Moderation</h2>
                      <p className="text-xs text-slate-400">Review and remove inappropriate or duplicate study materials.</p>
                    </div>
                    <Badge className="label-mono bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                      {allResources.length} Indexed
                    </Badge>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                      <thead>
                        <tr className="border-b border-white/6">
                          {["Title & Subject", "Programme & Course", "Semester", "Uploader", "Actions"].map((h, i) => (
                            <th key={h} className={`py-3.5 px-6 label-mono text-slate-500 ${i === 4 ? "text-right" : ""}`}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/4">
                        {allResources.map((res: any) => (
                          <tr key={res.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-4 px-6">
                              <Link href={`/resources/${res.id}`} className="font-bold text-white hover:text-indigo-400 transition-colors flex items-center gap-1.5 text-sm">
                                {res.title}
                                <ArrowUpRight className="h-3 w-3 text-indigo-400" />
                              </Link>
                              <span className="text-xs text-slate-400">{res.subject}</span>
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-300">
                              {res.program || "General"} / {res.course || "N/A"}
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-300 font-mono">
                              Sem {res.semester}
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-300">
                              {res.user?.name || "Student"}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                onClick={() => handleDeleteResource(res.id)}
                                disabled={actionLoading}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-bold transition-colors cursor-pointer border border-rose-500/20"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}



              {/* TAB 4: USER MANAGEMENT */}
              {activeTab === "users" && (
                <div className="glass-light rounded-2xl border border-white/8 overflow-hidden animate-in fade-in duration-200">
                  <div className="p-6 border-b border-white/6 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-white">User Accounts &amp; RBAC Roles</h2>
                      <p className="text-xs text-slate-400">Assign administrative roles and manage platform accounts.</p>
                    </div>
                    <Badge className="label-mono bg-indigo-500/10 text-indigo-400 border-indigo-500/20">
                      {usersList.length} Total Users
                    </Badge>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                      <thead>
                        <tr className="border-b border-white/6">
                          {["User Name", "Email Address", "Current Role", "Uploads", "Change Role"].map((h, i) => (
                            <th key={h} className={`py-3.5 px-6 label-mono text-slate-500 ${i === 4 ? "text-right" : ""}`}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/4">
                        {usersList.map((u: any) => (
                          <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-4 px-6 text-sm font-bold text-white">{u.name}</td>
                            <td className="py-4 px-6 text-xs text-slate-400">{u.email}</td>
                            <td className="py-4 px-6">
                              <Badge className={`label-mono ${
                                u.role === "SUPER_ADMIN" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" :
                                u.role === "ADMIN" ? "bg-amber-500/15 text-amber-300 border-amber-500/30" :
                                u.role === "MODERATOR" ? "bg-cyan-500/15 text-cyan-300 border-cyan-500/30" :
                                "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                              }`}>
                                {u.role}
                              </Badge>
                            </td>
                            <td className="py-4 px-6 text-xs text-slate-300 font-mono">
                              {u._count?.resources || 0}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <select
                                value={u.role}
                                onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                                disabled={actionLoading || (u.role === "SUPER_ADMIN" && user?.role !== "SUPER_ADMIN")}
                                className="h-8 px-3 rounded-lg bg-[#131828] border border-white/10 text-xs text-white cursor-pointer disabled:opacity-50"
                              >
                                <option value="STUDENT">STUDENT</option>
                                <option value="MODERATOR">MODERATOR</option>
                                <option value="ADMIN">ADMIN</option>
                                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </Container>
      </main>

      <Footer />
    </div>
  );
}
