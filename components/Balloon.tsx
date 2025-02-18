"use client"

import { useState, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import * as THREE from "three"
import { Mesh } from "three"
import { Html } from "@react-three/drei"
import { ThreeEvent } from "@react-three/fiber"

interface BalloonProps {
  position: [number, number, number]
  altitude: number
  elevation?: number
  onClick: () => void
  isSelected?: boolean
  coolifyEnabled?: boolean
}

export function Balloon({ position, altitude, elevation, onClick, isSelected, coolifyEnabled = false }: BalloonProps) {
  const meshRef = useRef<Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const { camera } = useThree()

  useFrame(() => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += 0.01
  })

  // Calculate the difference between altitude and elevation
  const heightDifference = elevation !== undefined ? altitude - elevation : altitude;

  // Compute balloon position based on coolify mode
  const basePos = new THREE.Vector3(position[0], position[1], position[2]);
  const adjustedPos = coolifyEnabled && elevation !== undefined
    ? basePos.clone().normalize().multiplyScalar(1 + heightDifference * 0.05)
    : basePos;

  let color: THREE.Color;
  
  if (heightDifference < 7) {
    // Too Low: use red
    color = new THREE.Color(1, 0, 0);
  } else if (heightDifference > 17) {
    // Too High: use orange
    color = new THREE.Color(1, 0.5, 0);
  } else {
    // Ideal Range: use green
    color = new THREE.Color(0, 1, 0);
  }

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();

    if (event.face && meshRef.current) {
      // Convert the face normal to world space
      const normalMatrix = new THREE.Matrix3().getNormalMatrix(meshRef.current.matrixWorld);
      const worldNormal = event.face.normal.clone().applyMatrix3(normalMatrix).normalize();
      
      // Get the direction from the intersection point to the camera
      const cameraDirection = camera.position.clone().sub(event.point).normalize();
      
      // Only trigger onClick if the face is front-facing (i.e., visible to the camera)
      if (worldNormal.dot(cameraDirection) <= 0) {
        return; // Click came from the back side; ignore
      }
    }

    onClick();
  }

  return (
    <group position={adjustedPos}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 0.03 : 0.02}
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {isSelected && (
        <>
          <Html>
            <div className="bg-white/10 backdrop-blur-sm px-2 py-1 rounded text-white text-xs whitespace-nowrap">
              {altitude.toFixed(1)} km
            </div>
          </Html>
          <mesh position={[0, 0, 0]} scale={0.04}>
            <ringGeometry args={[1, 1.2, 32]} />
            <meshBasicMaterial color="white" transparent opacity={0.8} />
          </mesh>
        </>
      )}
    </group>
  )
}