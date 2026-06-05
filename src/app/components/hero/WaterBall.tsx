'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshTransmissionMaterial, Sphere } from '@react-three/drei'
import * as THREE from 'three'

export default function WaterBall() {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef  = useRef<any>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const m = meshRef.current
    if (!m) return

    // Gentle floating bob
    m.position.y = 1.8 + Math.sin(t * 0.55) * 0.18

    // Subtle "liquid breathe" oscillation — not perfectly spherical
    const sx = 1 + Math.sin(t * 0.7)  * 0.015 + Math.sin(t * 1.3) * 0.008
    const sy = 1 + Math.cos(t * 0.55) * 0.018 + Math.cos(t * 0.9) * 0.006
    const sz = 1 + Math.sin(t * 0.8)  * 0.012 + Math.sin(t * 1.1) * 0.007
    m.scale.set(sx, sy, sz)

    // Very slow rotation so reflections shift
    m.rotation.y = t * 0.08
    m.rotation.x = Math.sin(t * 0.3) * 0.04

    // Animate temporal distortion for rippling water surface feel
    if (matRef.current) {
      matRef.current.temporalDistortion = 0.12 + Math.sin(t * 0.4) * 0.04
      matRef.current.distortion         = 0.18 + Math.sin(t * 0.6) * 0.06
    }
  })

  return (
    <mesh ref={meshRef} position={[0, 1.8, 0]} castShadow>
      {/* 128 segments gives smooth silhouette for the glass-like material */}
      <sphereGeometry args={[1.6, 128, 128]} />
      <MeshTransmissionMaterial
        ref={matRef}
        // Refraction quality
        samples={10}
        resolution={512}
        // Physical water properties
        transmission={1}
        roughness={0.04}
        thickness={2.2}
        ior={1.33}           // water IOR
        // Visual effects
        chromaticAberration={0.07}
        anisotropy={0.15}
        distortion={0.18}
        distortionScale={0.6}
        temporalDistortion={0.12}
        // Surface
        color="#c8f5ff"
        attenuationColor="#004488"
        attenuationDistance={1.5}
        envMapIntensity={1.2}
        // Backside for more realistic refraction depth
        backside={false}
      />
    </mesh>
  )
}
