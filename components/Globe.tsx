"use client"

import { useState, useRef } from "react"
import { Canvas, useLoader, useFrame } from "@react-three/fiber"
import { OrbitControls, Stars } from "@react-three/drei"
import { TextureLoader } from "three"
import { Balloon } from "./Balloon"
import { useBalloonData } from "@/hooks/useBalloonData"
import { BalloonInfo } from "./BalloonInfo"

const Earth = ({ children }) => {
  const earthRef = useRef()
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
  const { balloons } = useBalloonData()
  const [selectedBalloon, setSelectedBalloon] = useState(null)

  return (
    <div className="w-full h-full">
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
              onClick={() => setSelectedBalloon(balloon)}
            />
          ))}
        </Earth>
        <OrbitControls enablePan={false} enableZoom={true} maxDistance={10} minDistance={1.5} />
      </Canvas>
      {selectedBalloon && <BalloonInfo balloon={selectedBalloon} onClose={() => setSelectedBalloon(null)} />}
    </div>
  )
}

