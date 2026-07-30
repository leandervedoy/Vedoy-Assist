import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Vedøy Assist – Vedi",
    short_name: "Vedi",
    description: "Enkel og trygg teknologihjelp med Vedi.",
    start_url: "/?source=android",
    scope: "/",
    display: "standalone",
    background_color: "#f7faf5",
    theme_color: "#4f8557",
    orientation: "portrait-primary",
    categories: ["education", "productivity", "utilities"],
    icons: [
      {
        src: "/vedoy-robot-cutout.png",
        sizes: "1254x1254",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/vedoy-robot-cutout.png",
        sizes: "1254x1254",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
