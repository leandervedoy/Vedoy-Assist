import { CourseBuilder } from "@/components/CourseBuilder";
import { SiteChrome } from "@/components/SiteChrome";
import { currentAdmin } from "@/lib/adminAuth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export default async function CourseSetupPage() {
  if (!await currentAdmin()) redirect("/login?next=/courses/setup");
  return <SiteChrome><CourseBuilder preauthorized /></SiteChrome>;
}
