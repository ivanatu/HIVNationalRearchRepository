import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/partners", destination: "/community", permanent: true },
      { source: "/partners/:path*", destination: "/community/:path*", permanent: true },
      { source: "/contributors", destination: "/community", permanent: true },
      { source: "/contributors/:path*", destination: "/community/:path*", permanent: true },
    ];
  },
  // Allow images from external URLs for partner logos, project images
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // Required for Node.js server deployment (not static export)
  // This enables fs-based JSON data storage for Phase 1
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

export default nextConfig;
