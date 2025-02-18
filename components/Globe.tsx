"use client"

import { useState, useRef, ReactNode } from "react"
import { Canvas, useLoader, useFrame } from "@react-three/fiber"
import { OrbitControls, Stars } from "@react-three/drei"
import { TextureLoader, Mesh } from "three"
import { Balloon } from "./Balloon"
import { useBalloonData } from "@/hooks/useBalloonData"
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

export default function Globe() {
  const { balloons, isLoadingElevation } = useBalloonData()
  const [selectedBalloon, setSelectedBalloon] = useState<typeof balloons[0] | null>(null)
  const { enabled: coolifyEnabled } = useCoolifyState()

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
              onClick={() => setSelectedBalloon(balloon)}
              isSelected={selectedBalloon === balloon}
              coolifyEnabled={coolifyEnabled}
            />
          ))}
        </Earth>
        <OrbitControls enablePan={false} enableZoom={true} maxDistance={10} minDistance={1.5} />
      </Canvas>
      {isLoadingElevation && (
        <div className="absolute top-4 right-4 bg-black/50 text-white px-4 py-2 rounded-md">
          Loading elevation data...
        </div>
      )}
      {selectedBalloon && <BalloonInfo balloon={selectedBalloon} onClose={() => setSelectedBalloon(null)} />}
    </div>
  )
}

