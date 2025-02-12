"use client"

import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

export function Balloon({ position, altitude, onClick }) {
  const meshRef = useRef()

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01
    }
  })

  const color = new THREE.Color(Math.min(1, altitude / 10000), 0, Math.max(0, 1 - altitude / 10000))

  return (
    <mesh position={position} ref={meshRef} onClick={onClick} scale={0.02}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color={color} />
    </mesh>
  )
}

