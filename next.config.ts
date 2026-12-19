import type { NextConfig } from "next";

const vendorOrigin = "https://cravio-marketplace-opal.vercel.app";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      { source: "/vendor/assets/:path*", destination: `${vendorOrigin}/assets/:path*` },
      { source: "/vendor/brand/:path*", destination: `${vendorOrigin}/brand/:path*` },
      { source: "/vendor/:path*", destination: `${vendorOrigin}/index.html` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
