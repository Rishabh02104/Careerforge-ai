import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Keep the Node worker adjacent to PDF.js, including in traced deployments.
  serverExternalPackages: ["pdfjs-dist"],
  outputFileTracingIncludes: {
    "/api/analyze-resume": ["./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"],
  },
  webpack: (config) => {
    // Fix for mammoth and pdfjs-dist in Next.js
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    };
    return config;
  },
};

export default nextConfig;
