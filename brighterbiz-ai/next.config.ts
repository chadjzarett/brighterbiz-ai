import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Parent directory also has a lockfile, so Turbopack otherwise picks the
  // wrong workspace root and next/font/google fails to resolve.
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/icon.svg",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
