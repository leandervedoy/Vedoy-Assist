import type { Metadata } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "Vedøy Assist – enkel teknologihjelp",
  description: "Trygg teknologihjelp for mobil, PC, TV, internett og mer.",
  icons: { icon: "/vedoy-robot-cutout.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="nb" suppressHydrationWarning><body><PwaRegister />{children}</body></html>;
}
