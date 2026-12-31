import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Give a changed picture a new file name. Phones keep these for a month.
  async headers() {
    return [
      "/guides/:file*",
      "/icons/:file*",
      "/journal/:file*",
      "/:file(ember|frost).:type",
    ].map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
    }))
  },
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
