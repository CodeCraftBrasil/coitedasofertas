import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "http2.mlstatic.com" },
      { protocol: "https", hostname: "http2-ssl.mlstatic.com" },
      { protocol: "https", hostname: "mlb-s.mlstatic.com" },
      { protocol: "https", hostname: "mla-s.mlstatic.com" },
      { protocol: "https", hostname: "www.mercadolivre.com" },
    ],
  },
};

export default nextConfig;
