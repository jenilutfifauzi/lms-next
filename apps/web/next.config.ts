import type { NextConfig } from "next"

const nextConfig = {
  transpilePackages: ["@workspace/ui"],
  // Allow Cloudflare tunnel (trycloudflare.com) to access the dev server
  allowedDevOrigins: [
    "*.trycloudflare.com",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "**.unsplash.com",
      },
    ],
  },
} satisfies NextConfig

export default nextConfig
