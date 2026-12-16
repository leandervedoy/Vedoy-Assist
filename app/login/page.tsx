import type { Metadata } from "next";
import { VedoyLogin } from "@/components/VedoyLogin";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Vedøy Login" };
export default function LoginPage() { return <SiteChrome><VedoyLogin /></SiteChrome>; }
