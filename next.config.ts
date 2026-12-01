
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.VERCEL ? undefined : "standalone",

  allowedDevOrigins: [
    "**.run.app",
    "**.aistudio.google.com",
    "127.0.0.1",
  ],

  logging: {
    browserToTerminal: true,
  },
};

export default nextConfig;
