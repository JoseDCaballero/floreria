import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // genera un servidor autónomo para Docker / Railway / Fly
  output: "standalone",
};

export default nextConfig;
