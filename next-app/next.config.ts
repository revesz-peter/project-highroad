import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  devIndicators: false,
  // Lets a phone on the same Wi-Fi load the dev server. Private ranges only.
  allowedDevOrigins: [
    "127.0.0.1",
    "*.local",
    "192.168.*.*",
    "10.*.*.*",
    ...Array.from({ length: 16 }, (_, i) => `172.${16 + i}.*.*`),
  ],
}

export default nextConfig
