import ProgramCard from "@/shared/components/programs/ProgramCard";
import Navbar from "@/shared/components/layout/Navbar";
import Footer from "@/shared/components/layout/Footer";
import Container from "@/shared/components/layout/Container";
import { BookOpen, GraduationCap } from "lucide-react";
import { getResources } from "@/lib/api";
import type { Resource } from "@/shared/data/resources";

interface Course {
  id: number;
  name: string;
  slug: string;
  program?: { name: string } | null;
}
interface Program {
  id: number;
  name: string;
  slug: string;
  courses: Course[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getPrograms(): Promise<Program[]> {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not configured");
  const response = await fetch(`${API_URL}/api/academic/programs`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load academic programmes");
  const result = await response.json();
  return result?.data ?? [];
}

export default async function ProgramsPage() {
  let programs: Program[] = [];
  let resources: Resource[] = [];
  let loadError = false;

  try {
    const [programData, resourceResponse] = await Promise.all([
      getPrograms(),
      getResources(),
    ]);
    programs = programData;
    resources = resourceResponse?.data ?? [];
  } catch (error) {
    console.error("Failed to load Browse catalogue:", error);
    loadError = true;
  }

  const allCourses = programs.flatMap((program) =>
    (program.courses ?? []).map((course) => ({ ...course, programName: program.name }))
  );

  const getResourceCount = (course: Course) => {
    const matches = resources.filter((resource) => {
      const value = (resource.course ?? "").trim().toLowerCase();
      return value === course.name.trim().toLowerCase() || value === course.slug.trim().toLowerCase();
    }).length;
    return `${matches} ${matches === 1 ? "resource" : "resources"}`;
  };

  return (
    <div className="flex flex-col bg-[#080A12] text-slate-100 selection:bg-indigo-500/25 selection:text-indigo-200">
      <div aria-hidden="true" className="fixed inset-0 bg-grid pointer-events-none -z-10" />
      <div aria-hidden="true" className="fixed top-0 inset-x-0 h-[400px] glow-mesh pointer-events-none -z-10" />
      <Navbar />
      <main className="flex-1">
        <section className="py-20 md:py-28">
          <Container>
            <div className="mb-14">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/8 border border-indigo-500/15 px-3.5 py-1 label-mono text-indigo-400 mb-5">
                <BookOpen className="h-3 w-3" /> Academic Catalog
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">Browse Programmes &amp; Courses</h1>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl">Explore programmes and course branches to find notes, question banks, and lab manuals.</p>
            </div>

            {loadError ? (
              <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 text-sm text-rose-300">The academic catalogue could not be loaded. Please check that the backend is running and the academic API route is registered.</div>
            ) : allCourses.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 text-center text-slate-400">No programmes or courses have been added yet.</div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {allCourses.map((course) => (
                  <ProgramCard key={course.id} course={course.name} program={course.programName} slug={course.slug} resourceCount={getResourceCount(course)} />
                ))}
              </div>
            )}

            <section id="all-programmes" className="mt-20 scroll-mt-24">
              <div className="mb-8 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400"><GraduationCap className="h-5 w-5" /></div>
                <div>
                  <h2 className="text-2xl font-bold text-white">All Programmes A–Z</h2>
                  <p className="text-sm text-slate-500">Select a programme to explore its courses.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[...programs].sort((a, b) => a.name.localeCompare(b.name)).map((program) => (
                  <a key={program.id} href={`#programme-${program.id}`} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition hover:border-indigo-500/30 hover:bg-white/[0.04]">
                    <p className="font-semibold text-white">{program.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{program.courses?.length ?? 0} courses</p>
                  </a>
                ))}
              </div>
              <div className="mt-10 space-y-8">
                {[...programs].sort((a, b) => a.name.localeCompare(b.name)).map((program) => (
                  <div id={`programme-${program.id}`} key={program.id} className="scroll-mt-24">
                    <h3 className="mb-4 border-b border-white/[0.07] pb-3 text-lg font-bold text-white">{program.name}</h3>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {(program.courses ?? []).map((course) => (
                        <a key={course.id} href={`/programs/${course.slug}`} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm text-slate-300 transition hover:border-indigo-500/30 hover:text-white">{course.name}<span className="float-right text-indigo-400">→</span></a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Container>
        </section>
      </main>
      <Footer />
    </div>
  );
}
