import type { Metadata, Viewport } from "next"
import "@fontsource-variable/oswald"
import "@fontsource-variable/source-sans-3"
import "@fontsource/modern-antiqua/latin-400.css"
import "./globals.css"

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#05080e",
  interactiveWidget: "resizes-content",
}

export const metadata: Metadata = {
  title: "Highroad · Skill Tree",
  applicationName: "Highroad",
  appleWebApp: {
    capable: true,
    title: "Highroad",
    statusBarStyle: "black-translucent",
  },
  description:
    "A personal log for strength, yoga and books. Any skill, any day.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
