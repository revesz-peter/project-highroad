import type { Metadata } from "next"
import "@fontsource-variable/oswald"
import "@fontsource-variable/source-sans-3"
import "./globals.css"

export const metadata: Metadata = {
  title: "Highroad · Skill Tree",
  description: "A personal weekly planner for strength, yoga and books.",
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
