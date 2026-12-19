import type { NextConfig } from "next";

const vendorOrigin = "https://cravio-marketplace-opal.vercel.app";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [
      // The vendor Vite app keeps root-relative static assets. Proxy those
      // assets from the vendor deployment while exposing its routes at /vendor.
      { source: "/assets/:path*", destination: `${vendorOrigin}/assets/:path*` },
      { source: "/vendor", destination: `${vendorOrigin}/index.html` },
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
