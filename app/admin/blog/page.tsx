import { BlogAdmin } from "@/components/BlogAdmin";
import { SiteChrome } from "@/components/SiteChrome";
import { currentAdmin } from "@/lib/adminAuth";
import { redirect } from "next/navigation";
export const dynamic="force-dynamic";
export default async function AdminBlogPage(){if(!await currentAdmin())redirect("/login?next=/admin/blog");return <SiteChrome><BlogAdmin/></SiteChrome>}
