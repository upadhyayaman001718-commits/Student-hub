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
  getSemesters,
  createSemester,
  deleteSemester,
  getSubjects,
  createSubject,
  deleteSubject,
  previewCurriculumImport,
  confirmCurriculumImport,
  getAdminExams,
  createExam,
  publishExam,
  previewExamExcel,
  importExamExcel,
  getAdminAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  type CurriculumPreviewResult,
  type AnnouncementItem,
} from "@/lib/adminApi";
import {
  LayoutDashboard, GraduationCap, FolderKanban, Users, Shield,
  Settings, Loader2, AlertCircle, Plus, Trash2, CheckCircle2,
  FileText, ArrowUpRight, Lock, RotateCcw, FileSpreadsheet,
  Upload, Ticket, Megaphone, Check, X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"overview" | "academic" | "exams" | "announcements" | "resources" | "users">("overview");
  const [stats, setStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [programsList, setProgramsList] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [semestersList, setSemestersList] = useState<any[]>([]);
  const [subjectsList, setSubjectsList] = useState<any[]>([]);
  const [allResources, setAllResources] = useState<any[]>([]);

  // Each academic catalog section expands independently.
  const [expandedSections, setExpandedSections] = useState({
    programs: false,
    courses: false,
    semesters: false,
    subjects: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((previous) => ({
      ...previous,
      [section]: !previous[section],
    }));
  };

  // Exam Seating Admin States
  const [examsList, setExamsList] = useState<any[]>([]);
  const [newExamTitle, setNewExamTitle] = useState("");
  const [newExamDate, setNewExamDate] = useState("");
  const [newExamShift, setNewExamShift] = useState("Morning");
  const [newExamStartTime, setNewExamStartTime] = useState("10:00 AM");
  const [newExamEndTime, setNewExamEndTime] = useState("01:00 PM");
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const [examExcelFile, setExamExcelFile] = useState<File | null>(null);
  const [examExcelPreview, setExamExcelPreview] = useState<any | null>(null);
  const [examImportStatus, setExamImportStatus] = useState<string>("");

  // Announcements Admin States
  const [announcementsList, setAnnouncementsList] = useState<AnnouncementItem[]>([]);
  const [annTitle, setAnnTitle] = useState("");
  const [annDesc, setAnnDesc] = useState("");
  const [annCategory, setAnnCategory] = useState("Examinations");
  const [annPriority, setAnnPriority] = useState<"NORMAL" | "URGENT">("NORMAL");
  const [annPublished, setAnnPublished] = useState(true);
  const [annLink, setAnnLink] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form states for academic management
  const [newProgName, setNewProgName] = useState("");
  const [newProgSlug, setNewProgSlug] = useState("");
  const [newCourseName, setNewCourseName] = useState("");
  const [newCourseSlug, setNewCourseSlug] = useState("");
  const [newCourseProgId, setNewCourseProgId] = useState("");

  // Semester form states
  const [newSemNumber, setNewSemNumber] = useState("");
  const [newSemProgId, setNewSemProgId] = useState("");
  const [newSemCourseId, setNewSemCourseId] = useState("");

  // Subject form states
  const [newSubName, setNewSubName] = useState("");
  const [newSubCode, setNewSubCode] = useState("");
  const [newSubProgId, setNewSubProgId] = useState("");
  const [newSubCourseId, setNewSubCourseId] = useState("");
  const [newSubSemId, setNewSubSemId] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [curriculumFile, setCurriculumFile] = useState<File | null>(null);
  const [curriculumPreview, setCurriculumPreview] = useState<CurriculumPreviewResult | null>(null);

  const [importLoading, setImportLoading] = useState(false);
  const [importMessage, setImportMessage] = useState("");

  // Sort display data without changing the underlying API data or dropdown options.
  const sortedPrograms = [...programsList].sort((a, b) =>
    (a.name || "").localeCompare(b.name || "", undefined, {
      sensitivity: "base",
      numeric: true,
    })
  );

  const sortedCourses = [...coursesList].sort((a, b) => {
    const programComparison = (a.program?.name || "").localeCompare(
      b.program?.name || "",
      undefined,
      { sensitivity: "base", numeric: true }
    );

    return (
      programComparison ||
      (a.name || "").localeCompare(b.name || "", undefined, {
        sensitivity: "base",
        numeric: true,
      })
    );
  });

  const sortedSemesters = [...semestersList].sort((a, b) => {
    const courseComparison = (a.course?.name || "").localeCompare(
      b.course?.name || "",
      undefined,
      { sensitivity: "base", numeric: true }
    );

    return courseComparison || Number(a.number) - Number(b.number);
  });

  const getSubjectProgramName = (subject: any) => {
    const courseId = subject.semester?.courseId;
    const course = coursesList.find(
      (item: any) => Number(item.id) === Number(courseId)
    );
    return course?.program?.name || "";
  };

  const sortedSubjects = [...subjectsList].sort((a, b) => {
    const programComparison = getSubjectProgramName(a).localeCompare(
      getSubjectProgramName(b),
      undefined,
      { sensitivity: "base", numeric: true }
    );

    return (
      programComparison ||
      (a.name || "").localeCompare(b.name || "", undefined, {
        sensitivity: "base",
        numeric: true,
      })
    );
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, usersRes, progsRes, coursesRes, semsRes, subsRes, examsRes, annsRes] = await Promise.all([
        getAdminStats(),
        getAdminUsers().catch(() => ({ success: true, data: [] })),
        getPrograms(),
        getCourses(),
        getSemesters().catch(() => ({ success: true, data: [] })),
        getSubjects().catch(() => ({ success: true, data: [] })),
        getAdminExams().catch(() => ({ success: true, data: [] })),
        getAdminAnnouncements().catch(() => ({ success: true, data: [] })),
      ]);

      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data);
        setAllResources(statsRes.data.recentResources || []);
      }
      if (usersRes.success && usersRes.data) setUsersList(usersRes.data);
      if (progsRes.success && progsRes.data) setProgramsList(progsRes.data);
      if (coursesRes.success && coursesRes.data) setCoursesList(coursesRes.data);
      if (semsRes.success && semsRes.data) setSemestersList(semsRes.data);
      if (subsRes.success && subsRes.data) setSubjectsList(subsRes.data);
      if (examsRes.success && examsRes.data) setExamsList(examsRes.data);
      if (annsRes.success && annsRes.data) setAnnouncementsList(annsRes.data);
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

  // Exam actions
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamTitle || !newExamDate) return;
    try {
      setActionLoading(true);
      await createExam({
        title: newExamTitle,
        examDate: newExamDate,
        shift: newExamShift,
        startTime: newExamStartTime,
        endTime: newExamEndTime,
      });
      setNewExamTitle("");
      setNewExamDate("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create exam");
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePublishExam = async (examId: number, currentStatus: boolean) => {
    try {
      setActionLoading(true);
      await publishExam(examId, !currentStatus);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to update exam publication status");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePreviewExamExcel = async () => {
    if (!selectedExamId || !examExcelFile) return;
    try {
      setImportLoading(true);
      setExamImportStatus("");
      const res = await previewExamExcel(selectedExamId, examExcelFile);
      setExamExcelPreview(res.data);
    } catch (err: any) {
      setExamImportStatus(err?.message || "Failed to preview excel");
    } finally {
      setImportLoading(false);
    }
  };

  const handleImportExamExcel = async () => {
    if (!selectedExamId || !examExcelFile) return;
    if (!confirm("Confirm importing seat allocations into the database?")) return;
    try {
      setImportLoading(true);
      const res = await importExamExcel(selectedExamId, examExcelFile);
      setExamImportStatus(`Successfully imported ${res.data.importedCount} seating records! Skipped: ${res.data.skippedCount}, Failed: ${res.data.failedCount}`);
      setExamExcelPreview(null);
      setExamExcelFile(null);
      fetchData();
    } catch (err: any) {
      setExamImportStatus(err?.message || "Excel import failed");
    } finally {
      setImportLoading(false);
    }
  };

  // Announcement actions
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annDesc || !annCategory) return;
    try {
      setActionLoading(true);
      await createAnnouncement({
        title: annTitle,
        description: annDesc,
        category: annCategory,
        priority: annPriority,
        published: annPublished,
        link: annLink || undefined,
      });
      setAnnTitle("");
      setAnnDesc("");
      setAnnLink("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create announcement");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await deleteAnnouncement(id);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete announcement");
    }
  };

  const handleTogglePublishAnnouncement = async (id: number, published: boolean) => {
    try {
      await updateAnnouncement(id, { published: !published });
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to update announcement");
    }
  };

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

  const handleCreateSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSemNumber || !newSemCourseId) return;
    try {
      setActionLoading(true);
      await createSemester({ number: Number(newSemNumber), courseId: Number(newSemCourseId) });
      setNewSemNumber("");
      setNewSemCourseId("");
      setNewSemProgId("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create semester");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSemester = async (id: number) => {
    if (!confirm("Are you sure you want to delete this semester?")) return;
    try {
      setActionLoading(true);
      await deleteSemester(id);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete semester");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName || !newSubSemId) return;
    try {
      setActionLoading(true);
      await createSubject({ name: newSubName, code: newSubCode || undefined, semesterId: Number(newSubSemId) });
      setNewSubName("");
      setNewSubCode("");
      setNewSubSemId("");
      setNewSubCourseId("");
      setNewSubProgId("");
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to create subject");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSubject = async (id: number) => {
    if (!confirm("Are you sure you want to delete this subject?")) return;
    try {
      setActionLoading(true);
      await deleteSubject(id);
      fetchData();
    } catch (err: any) {
      alert(err?.message || "Failed to delete subject");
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
    if (!confirm(`Import ${curriculumPreview.summary.valid} valid subjects into Student Hub?`)) return;
    try {
      setImportLoading(true);
      setImportMessage("");
      const response = await confirmCurriculumImport(curriculumPreview.rows);
      setImportMessage(`Import successful! Created: ${response.data.created}, Skipped: ${response.data.skipped}.`);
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
                Administrative Control Panel (DB Connected)
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                System Administration
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Manage academic catalogs, exam seating, announcements, user roles, and moderation queues.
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
                  { id: "exams", label: "Exam Seating", icon: Ticket },
                  { id: "announcements", label: "Announcements", icon: Megaphone },
                  { id: "resources", label: "Moderation", icon: FileText },
                  { id: "users", label: "Users", icon: Users },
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
                      { label: "Exams", value: examsList.length, icon: Ticket, color: "text-emerald-400" },
                      { label: "Announcements", value: announcementsList.length, icon: Megaphone, color: "text-amber-400" },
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
                      {sortedPrograms.slice(0, expandedSections.programs ? sortedPrograms.length : 8).map((prog: any) => (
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
                    {sortedPrograms.length > 8 && (
                      <button
                        type="button"
                        onClick={() => toggleSection("programs")}
                        aria-expanded={expandedSections.programs}
                        className="flex items-center justify-center gap-2 mx-auto mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        {expandedSections.programs ? "Show less" : `Show all ${sortedPrograms.length}`}
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform ${
                            expandedSections.programs ? "-rotate-45" : "rotate-45"
                          }`}
                        />
                      </button>
                    )}
                  </div>


                  {/* Create / Manage Courses */}
                  <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Manage Courses / Branches</h2>
                    <form onSubmit={handleCreateCourse} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <select
                        value={newCourseProgId}
                        onChange={(e) => setNewCourseProgId(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Select Programme --</option>
                        {programsList.map((prog: any) => (
                          <option key={prog.id} value={prog.id}>{prog.name}</option>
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
                      {sortedCourses.slice(0, expandedSections.courses ? sortedCourses.length : 8).map((course: any) => (
                        <div key={course.id} className="rounded-xl border border-white/8 bg-[#131828] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">{course.name}</p>
                            <span className="label-mono text-slate-500">{course.slug}</span>
                            {course.program && (
                              <p className="text-[11px] text-indigo-400 mt-1">Programme: {course.program.name}</p>
                            )}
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
                    {sortedCourses.length > 8 && (
                      <button
                        type="button"
                        onClick={() => toggleSection("courses")}
                        aria-expanded={expandedSections.courses}
                        className="flex items-center justify-center gap-2 mx-auto mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        {expandedSections.courses ? "Show less" : `Show all ${sortedCourses.length}`}
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform ${
                            expandedSections.courses ? "-rotate-45" : "rotate-45"
                          }`}
                        />
                      </button>
                    )}
                  </div>


                  {/* Manage Semesters */}
                  <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Manage Semesters</h2>
                    <form onSubmit={handleCreateSemester} className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <select
                        value={newSemProgId}
                        onChange={(e) => {
                          setNewSemProgId(e.target.value);
                          setNewSemCourseId("");
                        }}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Select Programme --</option>
                        {programsList.map((prog: any) => (
                          <option key={prog.id} value={prog.id}>{prog.name}</option>
                        ))}
                      </select>
                      <select
                        value={newSemCourseId}
                        onChange={(e) => setNewSemCourseId(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Select Course --</option>
                        {coursesList
                          .filter((c: any) => !newSemProgId || c.programId === Number(newSemProgId))
                          .map((course: any) => (
                            <option key={course.id} value={course.id}>{course.name}</option>
                          ))}
                      </select>
                      <input
                        type="number"
                        placeholder="Semester Number (e.g. 3)"
                        value={newSemNumber}
                        onChange={(e) => setNewSemNumber(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="h-11 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                      >
                        <Plus className="h-4 w-4" />
                        Add Semester
                      </button>
                    </form>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/6">
                      {sortedSemesters.slice(0, expandedSections.semesters ? sortedSemesters.length : 8).map((sem: any) => (
                        <div key={sem.id} className="rounded-xl border border-white/8 bg-[#131828] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">Semester {sem.number}</p>
                            <p className="text-[11px] text-indigo-400 mt-1">Course: {sem.course?.name || "N/A"}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteSemester(sem.id)}
                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete semester"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    {sortedSemesters.length > 8 && (
                      <button
                        type="button"
                        onClick={() => toggleSection("semesters")}
                        aria-expanded={expandedSections.semesters}
                        className="flex items-center justify-center gap-2 mx-auto mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        {expandedSections.semesters ? "Show less" : `Show all ${sortedSemesters.length}`}
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform ${
                            expandedSections.semesters ? "-rotate-45" : "rotate-45"
                          }`}
                        />
                      </button>
                    )}
                  </div>


                  {/* Manage Subjects */}
                  <div className="glass-light rounded-2xl p-6 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Manage Subjects</h2>
                    <form onSubmit={handleCreateSubject} className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                      <select
                        value={newSubProgId}
                        onChange={(e) => {
                          setNewSubProgId(e.target.value);
                          setNewSubCourseId("");
                          setNewSubSemId("");
                        }}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Programme --</option>
                        {programsList.map((prog: any) => (
                          <option key={prog.id} value={prog.id}>{prog.name}</option>
                        ))}
                      </select>
                      <select
                        value={newSubCourseId}
                        onChange={(e) => {
                          setNewSubCourseId(e.target.value);
                          setNewSubSemId("");
                        }}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Course --</option>
                        {coursesList
                          .filter((c: any) => !newSubProgId || c.programId === Number(newSubProgId))
                          .map((course: any) => (
                            <option key={course.id} value={course.id}>{course.name}</option>
                          ))}
                      </select>
                      <select
                        value={newSubSemId}
                        onChange={(e) => setNewSubSemId(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      >
                        <option value="">-- Semester --</option>
                        {semestersList
                          .filter((s: any) => !newSubCourseId || s.courseId === Number(newSubCourseId))
                          .map((sem: any) => (
                            <option key={sem.id} value={sem.id}>Sem {sem.number} ({sem.course?.name})</option>
                          ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Subject Name (e.g. Data Structures)"
                        value={newSubName}
                        onChange={(e) => setNewSubName(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Code (optional, e.g. CS201)"
                        value={newSubCode}
                        onChange={(e) => setNewSubCode(e.target.value)}
                        className="h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                      />
                      <div className="sm:col-span-5 flex justify-end">
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="h-11 px-6 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                          <Plus className="h-4 w-4" />
                          Add Subject
                        </button>
                      </div>
                    </form>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-white/6">
                      {sortedSubjects.slice(0, expandedSections.subjects ? sortedSubjects.length : 8).map((sub: any) => (
                        <div key={sub.id} className="rounded-xl border border-white/8 bg-[#131828] p-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold text-white">{sub.name}</p>
                            {sub.code && <span className="label-mono text-indigo-400 font-bold">{sub.code}</span>}
                            <p className="text-[11px] text-slate-400 mt-1">Sem {sub.semester?.number} — {sub.semester?.course?.name}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteSubject(sub.id)}
                            className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete subject"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    {sortedSubjects.length > 8 && (
                      <button
                        type="button"
                        onClick={() => toggleSection("subjects")}
                        aria-expanded={expandedSections.subjects}
                        className="flex items-center justify-center gap-2 mx-auto mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        {expandedSections.subjects ? "Show less" : `Show all ${sortedSubjects.length}`}
                        <ArrowUpRight
                          className={`h-4 w-4 transition-transform ${
                            expandedSections.subjects ? "-rotate-45" : "rotate-45"
                          }`}
                        />
                      </button>
                    )}
                  </div>


                  {/* Bulk Upload Curriculum (PDF / Excel) */}
                  <div className="glass-light rounded-2xl p-6 sm:p-8 border border-white/8 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <FileSpreadsheet className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">Bulk Upload Curriculum (PDF / Excel / CSV)</h2>
                        <p className="text-xs text-slate-400">Upload official university curriculum files to automatically extract and preview semester-wise subject catalogs.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Select Programme (Optional Filter)</label>
                        <select
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        >
                          <option value="">-- All Programmes --</option>
                          {programsList.map((prog: any) => (
                            <option key={prog.id} value={prog.name}>{prog.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Curriculum File (.xlsx, .xls, .csv, .pdf)</label>
                        <input
                          type="file"
                          accept=".xlsx,.xls,.csv,.pdf"
                          onChange={(e) => setCurriculumFile(e.target.files?.[0] || null)}
                          className="block w-full text-xs text-slate-400 file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2.5 file:text-white file:font-bold file:cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleCurriculumPreview}
                        disabled={!curriculumFile || importLoading}
                        className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                      >
                        {importLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Preview Curriculum Import
                      </button>
                    </div>

                    {importMessage && (
                      <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
                        {importMessage}
                      </div>
                    )}

                    {curriculumPreview && (
                      <div className="space-y-4 pt-4 border-t border-white/6">
                        <div className="flex flex-wrap gap-4 text-xs font-mono">
                          <span>Total Rows: <strong>{curriculumPreview.summary.totalRows}</strong></span>
                          <span className="text-emerald-400">Valid: <strong>{curriculumPreview.summary.valid}</strong></span>
                          <span className="text-amber-400">Duplicates: <strong>{curriculumPreview.summary.duplicates}</strong></span>
                          <span className="text-rose-400">Invalid: <strong>{curriculumPreview.summary.invalid}</strong></span>
                        </div>

                        <div className="max-h-64 overflow-y-auto rounded-xl border border-white/8 bg-[#131828] p-4">
                          <table className="w-full text-left text-xs">
                            <thead className="text-slate-400 border-b border-white/10">
                              <tr>
                                <th className="pb-2">Row</th>
                                <th className="pb-2">Program</th>
                                <th className="pb-2">Course</th>
                                <th className="pb-2">Sem</th>
                                <th className="pb-2">Code</th>
                                <th className="pb-2">Subject Name</th>
                                <th className="pb-2">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {curriculumPreview.rows.map((r, idx) => (
                                <tr key={idx} className="hover:bg-white/[0.02]">
                                  <td className="py-2 font-mono text-slate-500">{r.rowNumber}</td>
                                  <td className="py-2 text-slate-300">{r.program}</td>
                                  <td className="py-2 text-slate-300">{r.course}</td>
                                  <td className="py-2 text-indigo-300">Sem {r.semester}</td>
                                  <td className="py-2 font-mono text-indigo-400">{r.code || "—"}</td>
                                  <td className="py-2 font-bold text-white">{r.name}</td>
                                  <td className="py-2">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                                      r.status === "VALID" ? "bg-emerald-500/15 text-emerald-300" :
                                      r.status === "DUPLICATE" ? "bg-amber-500/15 text-amber-300" :
                                      "bg-rose-500/15 text-rose-300"
                                    }`}>
                                      {r.status}
                                    </span>
                                    {r.message && <p className="text-[10px] text-slate-400 mt-0.5">{r.message}</p>}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <button
                          type="button"
                          onClick={handleCurriculumConfirm}
                          disabled={importLoading || curriculumPreview.summary.valid === 0}
                          className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirm &amp; Import Curriculum ({curriculumPreview.summary.valid} valid subjects)
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: EXAM SEATING MANAGEMENT */}
              {activeTab === "exams" && (
                <div className="space-y-10 animate-in fade-in duration-200">
                  <div className="glass-light rounded-2xl p-6 sm:p-8 border border-white/8 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                        <Ticket className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">Create Examination Session</h2>
                        <p className="text-xs text-slate-400">Schedule a new exam session to upload seating arrangements.</p>
                      </div>
                    </div>

                    <form onSubmit={handleCreateExam} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Exam Title</label>
                        <input
                          type="text"
                          placeholder="e.g. End-Term Theory Exam Dec 2026"
                          value={newExamTitle}
                          onChange={(e) => setNewExamTitle(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Exam Date</label>
                        <input
                          type="date"
                          value={newExamDate}
                          onChange={(e) => setNewExamDate(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Shift</label>
                        <input
                          type="text"
                          value={newExamShift}
                          onChange={(e) => setNewExamShift(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="h-11 px-6 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                          <Plus className="h-4 w-4" />
                          Create Exam Session
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Excel Upload & Import */}
                  <div className="glass-light rounded-2xl p-6 sm:p-8 border border-white/8 space-y-6">
                    <h2 className="text-base font-bold text-white">Upload Exam Seating Excel</h2>
                    <p className="text-xs text-slate-400">
                      Expected columns: S. No. | Admission No. | Enrollment No. | Name | Program | Sem | Sec | Sub Code | Room No. | Seat No.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Select Exam</label>
                        <select
                          value={selectedExamId || ""}
                          onChange={(e) => setSelectedExamId(Number(e.target.value))}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        >
                          <option value="">-- Choose Exam --</option>
                          {examsList.map((ex: any) => (
                            <option key={ex.id} value={ex.id}>{ex.title} ({new Date(ex.examDate).toLocaleDateString()})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Excel File (.xlsx)</label>
                        <input
                          type="file"
                          accept=".xlsx,.xls"
                          onChange={(e) => setExamExcelFile(e.target.files?.[0] || null)}
                          className="block w-full text-xs text-slate-400 file:mr-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2.5 file:text-white file:font-bold file:cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handlePreviewExamExcel}
                        disabled={!selectedExamId || !examExcelFile || importLoading}
                        className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                      >
                        {importLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Preview Seating Excel
                      </button>
                    </div>

                    {examImportStatus && (
                      <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
                        {examImportStatus}
                      </div>
                    )}

                    {examExcelPreview && (
                      <div className="space-y-4 pt-4 border-t border-white/6">
                        <div className="flex flex-wrap gap-4 text-xs font-mono">
                          <span>Total Rows: <strong>{examExcelPreview.totalRows}</strong></span>
                          <span className="text-emerald-400">Valid: <strong>{examExcelPreview.validRows}</strong></span>
                          <span className="text-amber-400">Duplicates: <strong>{examExcelPreview.duplicateRows || 0}</strong></span>
                          <span className="text-rose-400">Invalid: <strong>{examExcelPreview.invalidRows || 0}</strong></span>
                          <span className="text-rose-400">Errors/Conflicts: <strong>{(examExcelPreview.errors || []).length}</strong></span>
                        </div>
                        <button
                          type="button"
                          onClick={handleImportExamExcel}
                          disabled={importLoading || !examExcelPreview || examExcelPreview.validRows === 0}
                          className="h-11 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirm &amp; Import Seating Records ({examExcelPreview.validRows})
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Exam List table */}
                  <div className="glass-light rounded-2xl border border-white/8 overflow-hidden">
                    <div className="p-6 border-b border-white/6">
                      <h2 className="text-base font-bold text-white">Existing Exam Sessions</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[700px]">
                        <thead className="bg-[#131828] text-slate-400">
                          <tr>
                            <th className="p-4">Title</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Shift</th>
                            <th className="p-4">Seatings Count</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {examsList.map((ex: any) => (
                            <tr key={ex.id} className="hover:bg-white/[0.02]">
                              <td className="p-4 font-bold text-white">{ex.title}</td>
                              <td className="p-4 text-slate-300">{new Date(ex.examDate).toLocaleDateString()}</td>
                              <td className="p-4 text-slate-300">{ex.shift || "Morning"}</td>
                              <td className="p-4 font-mono text-indigo-400">{ex._count?.seatings || 0}</td>
                              <td className="p-4">
                                <Badge className={ex.isPublished ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-amber-500/15 text-amber-300 border-amber-500/30"}>
                                  {ex.isPublished ? "Published" : "Draft"}
                                </Badge>
                              </td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => handleTogglePublishExam(ex.id, ex.isPublished)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                    ex.isPublished
                                      ? "bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20"
                                      : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20"
                                  }`}
                                >
                                  {ex.isPublished ? "Unpublish" : "Publish to Students"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ANNOUNCEMENTS MANAGEMENT */}
              {activeTab === "announcements" && (
                <div className="space-y-10 animate-in fade-in duration-200">
                  <div className="glass-light rounded-2xl p-6 sm:p-8 border border-white/8 space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                        <Megaphone className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">Create University Announcement</h2>
                        <p className="text-xs text-slate-400">Post notices to the live student portal.</p>
                      </div>
                    </div>

                    <form onSubmit={handleCreateAnnouncement} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Announcement Title</label>
                        <input
                          type="text"
                          placeholder="e.g. End-Term Examination Seating Plan Released"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                          required
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Description / Content</label>
                        <textarea
                          rows={3}
                          placeholder="Detailed announcement description..."
                          value={annDesc}
                          onChange={(e) => setAnnDesc(e.target.value)}
                          className="w-full bg-[#131828] border border-white/10 rounded-xl p-4 text-xs text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Category</label>
                        <input
                          type="text"
                          value={annCategory}
                          onChange={(e) => setAnnCategory(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Priority</label>
                        <select
                          value={annPriority}
                          onChange={(e) => setAnnPriority(e.target.value as any)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        >
                          <option value="NORMAL">NORMAL</option>
                          <option value="URGENT">URGENT</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 mb-1">Optional Link</label>
                        <input
                          type="text"
                          placeholder="e.g. /exam-seating"
                          value={annLink}
                          onChange={(e) => setAnnLink(e.target.value)}
                          className="w-full h-11 bg-[#131828] border border-white/10 rounded-xl px-4 text-xs text-white"
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-6">
                        <label className="flex items-center gap-2 text-xs text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={annPublished}
                            onChange={(e) => setAnnPublished(e.target.checked)}
                            className="rounded bg-[#131828] border-white/20 h-4 w-4 text-indigo-600"
                          />
                          Publish immediately
                        </label>
                      </div>

                      <div className="sm:col-span-2 pt-2">
                        <button
                          type="submit"
                          disabled={actionLoading}
                          className="h-11 px-6 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                          <Plus className="h-4 w-4" />
                          Post Announcement
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Announcements table */}
                  <div className="glass-light rounded-2xl border border-white/8 overflow-hidden">
                    <div className="p-6 border-b border-white/6">
                      <h2 className="text-base font-bold text-white">All Announcements</h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[700px]">
                        <thead className="bg-[#131828] text-slate-400">
                          <tr>
                            <th className="p-4">Title</th>
                            <th className="p-4">Category</th>
                            <th className="p-4">Priority</th>
                            <th className="p-4">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {announcementsList.map((ann) => (
                            <tr key={ann.id} className="hover:bg-white/[0.02]">
                              <td className="p-4">
                                <p className="font-bold text-white">{ann.title}</p>
                                <p className="text-slate-400 truncate max-w-md">{ann.description}</p>
                              </td>
                              <td className="p-4 text-slate-300">{ann.category}</td>
                              <td className="p-4">
                                <Badge className={ann.priority === "URGENT" ? "bg-rose-500/15 text-rose-300 border-rose-500/30" : "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"}>
                                  {ann.priority}
                                </Badge>
                              </td>
                              <td className="p-4">
                                <Badge className={ann.published ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-amber-500/15 text-amber-300 border-amber-500/30"}>
                                  {ann.published ? "Published" : "Draft"}
                                </Badge>
                              </td>
                              <td className="p-4 text-right space-x-2">
                                <button
                                  onClick={() => handleTogglePublishAnnouncement(ann.id, ann.published)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-200 transition-colors cursor-pointer border border-white/10"
                                >
                                  {ann.published ? "Unpublish" : "Publish"}
                                </button>
                                <button
                                  onClick={() => handleDeleteAnnouncement(ann.id)}
                                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer border border-rose-500/20"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: RESOURCE MODERATION */}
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

              {/* TAB 6: USER MANAGEMENT */}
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
