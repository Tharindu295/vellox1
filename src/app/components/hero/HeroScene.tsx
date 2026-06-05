'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import SceneLights from './SceneLights'
import OceanSurface from './OceanSurface'
import InfinityWater from './InfinityWater'

export default function HeroScene() {
  return (
    <div className="w-full h-full" style={{ background: '#ffffff' }}>
      <Canvas
        camera={{
          position: [0, 4.0, 9.5],
          fov: 55,
          near: 0.1,
          far: 200,
        }}
        dpr={[1, 1.5]}
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        {/* Adaptive performance optimisation */}
        <AdaptiveDpr pixelated />
        <AdaptiveEvents />
        <PerformanceMonitor>
          <Suspense fallback={null}>
            <SceneLights />
            <OceanSurface />
            <InfinityWater />

            {/* White horizon fog for seamless infinity effect */}
            <fog attach="fog" args={['#ffffff', 20, 85]} />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  )
}
