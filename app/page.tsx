import dynamic from "next/dynamic"
import { Suspense } from "react"
import Stats from "@/components/Stats"
import InfoPanel from "@/components/InfoPanel"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import Navigation from "@/components/Navigation"

const Globe = dynamic(() => import("@/components/Globe"), { ssr: false })

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Suspense fallback={<div>Loading...</div>}>
        <Globe />
      </Suspense>
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <Stats className="absolute top-4 left-4" />
        <InfoPanel className="absolute top-4 right-4" />
        <Navigation className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto" />
      </div>
    </main>
  )
}

