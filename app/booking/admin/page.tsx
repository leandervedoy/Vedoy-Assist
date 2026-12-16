import type { Metadata } from "next";
import { BookingAdmin } from "@/components/BookingAdmin";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Bestillinger | Vedøy Admin", robots: { index: false, follow: false } };
export default function BookingAdminPage() { return <SiteChrome><BookingAdmin /></SiteChrome>; }
