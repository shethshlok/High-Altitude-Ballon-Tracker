"use client"

import { useState, useRef, ReactNode, useEffect } from "react"
import { Canvas, useLoader, useFrame } from "@react-three/fiber"
import { OrbitControls, Stars } from "@react-three/drei"
import { TextureLoader, Mesh } from "three"
import { Balloon } from "./Balloon"
import { useBalloonData } from "@/hooks/useBalloonData"
import { useBalloonTimeline } from "@/hooks/useBalloonTimeline"
import { BalloonInfo } from "./BalloonInfo"
import { useCoolifyState } from "@/hooks/useCoolifyState"

interface EarthProps {
  children: ReactNode
}

const Earth = ({ children }: EarthProps) => {
  const earthRef = useRef<Mesh>(null)
  const texture = useLoader(
    TextureLoader,
    "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_day_4096.jpg",
  )

  useFrame(() => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.0003 // Slowed down rotation
    }
  })

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial map={texture} metalness={0.1} roughness={0.5} />
      {children}
    </mesh>
  )
}

export default function Globe({ isTimelineActive }: { isTimelineActive: boolean }) {
  const { balloons: realtimeBalloons, isLoadingElevation } = useBalloonData()
  const { 
    balloons: timelineBalloons, 
    currentHourIndex,
    goToHour,
    totalHours,
    isLoading: isLoadingTimeline,
    errors
  } = useBalloonTimeline(isTimelineActive)
  
  const [selectedBalloon, setSelectedBalloon] = useState<any | null>(null)
  const { enabled: coolifyEnabled } = useCoolifyState()

  const balloons = isTimelineActive ? timelineBalloons : realtimeBalloons

  return (
    <div className="w-full h-full relative">
      <Canvas camera={{ position: [0, 0, 2.5] }}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <pointLight position={[-10, -10, -10]} intensity={0.8} />
        <Stars radius={300} depth={60} count={20000} factor={7} saturation={0} fade speed={1} />
        <Earth>
          {balloons.map((balloon, index) => (
            <Balloon
              key={index}
              position={balloon.position}
              altitude={balloon.altitude}
              elevation={balloon.elevation}
              status={balloon.status}
              onClick={() => setSelectedBalloon(balloon)}
              isSelected={selectedBalloon === balloon}
              coolifyEnabled={coolifyEnabled}
            />
          ))}
        </Earth>
        <OrbitControls enablePan={false} enableZoom={true} maxDistance={10} minDistance={1.5} />
      </Canvas>
      
      {(isLoadingElevation || isLoadingTimeline) && (
        <div className="absolute top-4 right-4 bg-black/50 text-white px-4 py-2 rounded-md">
          {isLoadingTimeline ? 'Loading timeline data...' : 'Loading elevation data...'}
        </div>
      )}

      {isTimelineActive && errors.length > 0 && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-500/50 text-white px-4 py-2 rounded-md">
          {errors[0].hour === -1 ? 
        'Error: Failed to load timeline data' :
        `Data error from server for hour${errors.length > 1 ? 's' : ''}: ${errors.map(e => e.hour).join(', ')}`
          }
        </div>
      )}

      {isTimelineActive && (
        <div className="absolute bottom-28 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-6 py-4 rounded-md w-96">
          <input
            type="range"
            min={0}
            max={23}
            step={1}
            value={currentHourIndex}
            onChange={(e) => goToHour(parseInt(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="text-center mt-2 font-medium flex items-center justify-center gap-2">
            {currentHourIndex === 0 ? (
              <>
                <span>Live</span>
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
              </>
            ) : (
              <>
                {`${currentHourIndex} ${currentHourIndex === 1 ? 'hour' : 'hours'} ago`}
                {errors.some(e => e.hour === currentHourIndex) && (
                  <span className="text-red-400 text-sm">(No data available)</span>
                )}
              </>
            )}
          </div>
          <div className="flex justify-between text-xs text-gray-300 mt-1">
            <span>Live</span>
            <span>12h ago</span>
            <span>24h ago</span>
          </div>
        </div>
      )}

      {selectedBalloon && (
        <BalloonInfo 
          balloon={selectedBalloon} 
          onClose={() => setSelectedBalloon(null)} 
          isTimelineMode={isTimelineActive}
          timeAgo={isTimelineActive ? (currentHourIndex === 0 ? null : currentHourIndex) : 0}
        />
      )}
    </div>
  )
}

