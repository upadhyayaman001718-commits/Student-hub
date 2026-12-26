import { getResources } from "@/lib/api";
import type { Resource } from "@/shared/data/resources";
import CourseResourcesClient from "@/shared/components/programs/CourseResourcesClient";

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
interface CoursePageProps { params: Promise<{ slug: string }> }

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  let resources: Resource[] = [];
  let programs: Program[] = [];

  try {
    const [resourceResponse, programResponse] = await Promise.all([
      getResources(),
      fetch(`${API_URL}/api/academic/programs`, { cache: "no-store" }),
    ]);
    resources = resourceResponse?.data ?? [];
    if (programResponse.ok) {
      const result = await programResponse.json();
      programs = result?.data ?? [];
    }
  } catch (error) {
    console.error("Failed to load course resources:", error);
  }

  const course = programs.flatMap((program) =>
    (program.courses ?? []).map((item) => ({ ...item, programName: program.name }))
  ).find((item) => item.slug === slug);

  const courseName = course?.name ?? slug.replace(/-/g, " ");
  const programName = course?.programName ?? "Programme";

  return <CourseResourcesClient slug={slug} courseName={courseName} programName={programName} resources={resources} />;
}
