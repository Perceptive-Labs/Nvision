import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Dev only: let phones reach the dev server through an ngrok tunnel or the
  // local Wi-Fi IP. Without this, Next blocks its dev scripts for those hosts,
  // so the page renders but nothing is clickable (menu, scroll-hide header).
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "*.ngrok.dev",
    "*.ngrok.io",
    "192.168.*.*",
    "10.*.*.*",
  ],
  images: {
    // Stock photography for the marketing homepage.
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    // 90 is used for the full-width hero photo only.
    qualities: [75, 90],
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
};

export default nextConfig;
