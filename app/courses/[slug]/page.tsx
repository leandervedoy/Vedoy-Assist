import { notFound } from "next/navigation";
import { CoursePlayer } from "@/components/CoursePlayer";
import { SiteChrome } from "@/components/SiteChrome";
import { getReadyCourse, readyCourses } from "@/lib/readyCourses";

export function generateStaticParams() {
  return readyCourses.map(course => ({ slug: course.slug }));
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = getReadyCourse(slug);
  if (!course) notFound();
  return <SiteChrome><CoursePlayer course={course} /></SiteChrome>;
}
