import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    serverActions: {
      allowedOrigins: ["*.run.app", "localhost:3000", "127.0.0.1:3000"],
    },
  },
  outputFileTracingIncludes: {
    "/[locale]/opengraph-image-*": ["./src/assets/fonts/**/*"],
  },
};

export default withNextIntl(nextConfig);
