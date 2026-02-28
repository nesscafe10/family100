import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // For Netlify deployment - the plugin handles the output
  // For other platforms, you can add: output: "standalone"
};

export default nextConfig;
