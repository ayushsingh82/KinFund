import type { NextConfig } from "next";

// The browser talks to /api on this app, which forwards to the backend, so no CORS setup is needed.
const backend = process.env.BACKEND ?? "http://127.0.0.1:3000";

const config: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/:path*` }];
  },
};

export default config;
