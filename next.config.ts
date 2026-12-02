import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg", "@prisma/adapter-pg", "@react-pdf/renderer"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
