import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    optimizePackageImports: [
      "@base-ui/react",
      "lucide-react",
      "firebase/auth",
      "firebase/firestore",
    ],
  },
};

export default nextConfig;
