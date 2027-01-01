import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Highroad",
    short_name: "Highroad",
    description:
      "A personal log for strength, yoga and books. Any skill, any day.",
    start_url: "/",
    display: "standalone",
    background_color: "#05080e",
    theme_color: "#05080e",
    icons: [
      { src: "/icons/petals-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/petals-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/petals-maskable.png",
        sizes: "640x640",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
