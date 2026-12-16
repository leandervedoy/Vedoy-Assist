import type { NextConfig } from "next";
const nextConfig: NextConfig = { output: "standalone", outputFileTracingRoot: process.cwd(), poweredByHeader: false, images: { formats: ["image/avif", "image/webp"] } };
export default nextConfig;
