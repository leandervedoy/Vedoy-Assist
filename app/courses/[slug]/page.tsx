import { notFound, redirect } from "next/navigation";
import { CoursePlayer } from "@/components/CoursePlayer";
import { SiteChrome } from "@/components/SiteChrome";
import { getReadyCourse } from "@/lib/readyCourses";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await supabaseServer();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  if (!user) redirect(`/login?mode=register&next=${encodeURIComponent(`/courses/${slug}`)}`);
  const course = getReadyCourse(slug);
  if (!course) notFound();
  return <SiteChrome><CoursePlayer course={course} /></SiteChrome>;
}
