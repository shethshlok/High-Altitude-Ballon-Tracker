"use client"

import dynamic from "next/dynamic"
import { Suspense, useState } from "react"
import Stats from "@/components/Stats"
import InfoPanel from "@/components/InfoPanel"
import Navigation from "@/components/Navigation"
import { useCoolifyState } from "@/hooks/useCoolifyState"

const Globe = dynamic(() => import("@/components/Globe"), { ssr: false })

export default function Home() {
  const [isTimelineActive, setIsTimelineActive] = useState(false)
  const { enabled: coolifyEnabled, toggle: toggleCoolify } = useCoolifyState()

  const handleTimelineToggle = (forcedState?: boolean) => {
    setIsTimelineActive(prev => forcedState !== undefined ? forcedState : !prev)
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Suspense fallback={<div>Loading...</div>}>
        <Globe isTimelineActive={isTimelineActive} coolifyEnabled={coolifyEnabled} />
      </Suspense>
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <Stats className="absolute top-4 left-4" />
        <InfoPanel className="absolute top-4 right-4" />
        <Navigation 
          className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto" 
          onTimelineToggle={handleTimelineToggle}
          coolifyEnabled={coolifyEnabled}
          toggleCoolify={toggleCoolify}
        />
      </div>
    </main>
  )
}

