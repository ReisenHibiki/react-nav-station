import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
  minimumCacheTTL:2678400,
  remotePatterns: [
    {
      protocol: "https",
      hostname: "*.supabase.co",
    },
    {
      protocol: 'https',
      hostname: 'api.rms.net.cn',
      port: '',
      pathname: '/**',
    },
    {
      protocol: 'https',
      hostname: 'nekoshark.cc.cd',
      port: '',
      pathname: '/**',
    },
  ],
  }
};

export default nextConfig;
