'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import SceneLights from './SceneLights'
import OceanSurface from './OceanSurface'
import WaterBall from './WaterBall'

export default function HeroScene() {
  return (
    <div className="w-full h-full" style={{ background: '#00050f' }}>
      <Canvas
        camera={{
          position: [0, 3.5, 9],
          fov: 55,
          near: 0.1,
          far: 200,
        }}
        dpr={[1, 1.5]}
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{
          antialias: true,
          alpha: false,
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
            <WaterBall />

            {/* Deep ocean fog */}
            <fog attach="fog" args={['#000d1a', 25, 90]} />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  )
}
