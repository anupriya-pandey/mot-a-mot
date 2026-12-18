import type { NextConfig } from "next";

/**
 * Static export so vercel.json can set outputDirectory to `out` and
 * override the legacy Vite project setting (`dist`) on this Vercel project.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
