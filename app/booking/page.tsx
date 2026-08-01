import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { SiteChrome } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Bestill teknologihjelp | Vedøy Assist",
  description: "Bestill hjelp via nett, telefon, hjemmebesøk eller møte i Haugesund.",
};

export default function BookingPage() {
  return <SiteChrome><BookingForm /></SiteChrome>;
}
