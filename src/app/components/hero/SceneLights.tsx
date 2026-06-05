'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

export default function SceneLights() {
  const cyanRef  = useRef<THREE.PointLight>(null)
  const blueRef  = useRef<THREE.PointLight>(null)
  const greenRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime

    // Slowly orbit lights around the scene for dynamic reflections
    if (cyanRef.current) {
      cyanRef.current.position.set(
        Math.cos(t * 0.3) * 6,
        5 + Math.sin(t * 0.2) * 1,
        Math.sin(t * 0.3) * 4
      )
    }
    if (blueRef.current) {
      blueRef.current.position.set(
        Math.cos(t * 0.25 + Math.PI) * 5,
        4 + Math.cos(t * 0.3) * 1.5,
        Math.sin(t * 0.25 + Math.PI) * 5
      )
    }
    if (greenRef.current) {
      greenRef.current.position.set(
        Math.sin(t * 0.2 + 1) * 4,
        2 + Math.sin(t * 0.4) * 0.5,
        Math.cos(t * 0.2 + 1) * 6
      )
    }
  })

  return (
    <>
      {/* Ambient — very dim, deep ocean blue */}
      <ambientLight color="#020d1a" intensity={3} />

      {/* Directional (moon-like) */}
      <directionalLight
        color="#b0d8ff"
        intensity={0.5}
        position={[5, 12, 5]}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Cyan point — main hero light */}
      <pointLight
        ref={cyanRef}
        color="#00e5ff"
        intensity={80}
        distance={20}
        decay={2}
      />

      {/* Blue point */}
      <pointLight
        ref={blueRef}
        color="#0055ff"
        intensity={60}
        distance={18}
        decay={2}
      />

      {/* Green/teal — underwater glow feel */}
      <pointLight
        ref={greenRef}
        color="#00ffa3"
        intensity={40}
        distance={14}
        decay={2}
      />

      {/* Underwater fill lights — static, near ocean surface */}
      <pointLight color="#00aaff" intensity={15} distance={8} decay={2} position={[0, -1, 0]} />
      <pointLight color="#005588" intensity={10} distance={6} decay={2} position={[3, -1.5, -2]} />

      {/* City HDRI gives the water ball beautiful urban reflections */}
      <Environment preset="city" />
    </>
  )
}
