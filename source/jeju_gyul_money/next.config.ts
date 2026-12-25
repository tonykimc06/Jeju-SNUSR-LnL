import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(process.cwd()),
  allowedDevOrigins: ["*.trycloudflare.com"],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
