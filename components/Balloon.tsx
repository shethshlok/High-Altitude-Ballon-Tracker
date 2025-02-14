"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { Mesh } from "three"

interface BalloonProps {
  position: [number, number, number]
  altitude: number
  elevation?: number
  onClick: () => void
}

export function Balloon({ position, altitude, elevation, onClick }: BalloonProps) {
  const meshRef = useRef<Mesh>(null)

  useFrame(() => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += 0.01
  })

  // Prevent division by zero
  const heightRatio = elevation 
    ? (altitude - elevation) / (10000 + 1e-5) 
    : altitude / (10000 + 1e-5)

  // Clamp values for color calculation
  const clampedRatio = Math.max(0, Math.min(1, heightRatio))
  let color: THREE.Color;
  
  if (clampedRatio < 0.0005) {
    // Too Low: use red
    color = new THREE.Color(1, 0, 0);
  } else if (clampedRatio > 0.0020) {
    // Too High: use orange
    color = new THREE.Color(1, 0.5, 0);
  } else {
    // Ideal Range: use green
    color = new THREE.Color(0, 1, 0);
  }

  return (
    <mesh position={position} ref={meshRef} onClick={onClick} scale={0.02}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}