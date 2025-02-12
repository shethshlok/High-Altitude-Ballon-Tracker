import "./globals.css"
import type { Metadata } from "next"
import { Space_Grotesk } from "next/font/google"
import type React from "react" // Import React

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "High-Altitude Balloon Tracker",
  description: "Real-time 3D visualization of balloon positions",
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.className} bg-gradient-to-br from-gray-900 to-blue-900`}>{children}</body>
    </html>
  )
}



import './globals.css'