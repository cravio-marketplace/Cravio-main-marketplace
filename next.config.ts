import type { NextConfig } from "next";

const vendorOrigin = "https://cravio-marketplace-opal.vercel.app";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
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
