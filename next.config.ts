import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/stories/silent-night-in-the-backyard",
        destination: "/stories/a-very-kiwi-christmas-murder",
        permanent: true,
      },
      {
        source: "/stories/silent-night-in-the-backyard/:path*",
        destination: "/stories/a-very-kiwi-christmas-murder/:path*",
        permanent: true,
      },
      {
        source: "/images/stories/silent-night-in-the-backyard.jpg",
        destination: "/images/stories/a-very-kiwi-christmas-murder.jpg",
        permanent: true,
      },
    ];
  },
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
