import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The PDF renderer reads these fonts from disk at runtime.
  outputFileTracingIncludes: {
    "/api/**": ["./public/fonts/**"],
    "/opengraph-image": ["./src/fonts/**"],
  },
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
