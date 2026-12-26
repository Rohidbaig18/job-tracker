import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build plain HTML, CSS and JS files, so any free static host can serve them.
  output: "export",
  trailingSlash: true,
  // On GitHub Pages the site lives at /job-tracker, not at the domain root.
  basePath: process.env.NODE_ENV === "production" ? "/job-tracker" : "",
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
