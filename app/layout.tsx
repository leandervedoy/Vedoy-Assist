import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vedøy Assist – enkel teknologihjelp",
  description: "Trygg teknologihjelp for mobil, PC, TV, internett og mer.",
  icons: { icon: "/vedoy-robot-cutout.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="nb" suppressHydrationWarning><body>{children}</body></html>;
}
