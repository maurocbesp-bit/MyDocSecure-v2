import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build standalone para deploy (evita tela em branco — docs/01-CODING_RULES)
  output: "standalone",
  // Alguns mounts (FUSE/overlay) falham no check de escrita do Next — permite override via env
  distDir: process.env.NEXT_DIST_DIR || ".next",
  outputFileTracingRoot: __dirname + "/../../",
  transpilePackages: ["@mydocsecure/shared", "@mydocsecure/database"],
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
  experimental: {
    serverActions: {
      bodySizeLimit: "55mb",
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
