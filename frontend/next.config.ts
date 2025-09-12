import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['placehold.co'],
  },
  // Keep experimental flags out to avoid type mismatches with this Next version.
};

export default nextConfig;
