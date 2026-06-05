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
      {/* Bright studio ambient light */}
      <ambientLight color="#ffffff" intensity={2.2} />

      {/* Primary key light (studio spot) */}
      <directionalLight
        color="#ffffff"
        intensity={1.5}
        position={[8, 14, 8]}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Colored point lights to add iridescent reflections on color-changing water */}
      <pointLight
        ref={cyanRef}
        color="#00e5ff"
        intensity={95}
        distance={22}
        decay={1.8}
      />

      {/* Blue point */}
      <pointLight
        ref={blueRef}
        color="#0055ff"
        intensity={85}
        distance={20}
        decay={1.8}
      />

      {/* Green/teal point */}
      <pointLight
        ref={greenRef}
        color="#00ffa3"
        intensity={70}
        distance={16}
        decay={1.8}
      />

      {/* Subtle fill lights */}
      <pointLight color="#00d8ff" intensity={20} distance={10} decay={2} position={[0, -0.5, 0]} />
      <pointLight color="#0055ff" intensity={15} distance={8} decay={2} position={[3, -1, -2]} />

      {/* Preset for reflection reflections */}
      <Environment preset="city" />
    </>
  )
}
