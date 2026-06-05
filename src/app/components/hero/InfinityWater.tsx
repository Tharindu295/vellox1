'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Shaders for color-changing refractive water ball
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uRippleCenters[6];
  uniform float uRippleAges[6];
  uniform float uRippleStrengths[6];

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;
  varying float vRippleDisplace;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;

    // Apply interactive ripple displacement along the normal
    float displace = 0.0;
    for (int i = 0; i < 6; i++) {
      float age = uRippleAges[i];
      if (age >= 0.0 && age < 2.5) {
        float dist = distance(vWorldPos, uRippleCenters[i]);
        // Wave equation propagating outward
        float wave = sin(dist * 12.0 - age * 10.0) * 0.08 * exp(-dist * 1.5) * exp(-age * 1.5) * uRippleStrengths[i];
        displace += wave;
      }
    }

    // Small organic high-frequency water ripples
    float noiseWave = sin(position.x * 10.0 + uTime * 3.0) * cos(position.y * 8.0 - uTime * 2.0) * 0.015;
    displace += noiseWave;

    vRippleDisplace = displace;

    vec3 displacedPos = position + normal * displace;
    vec4 mvPosition = modelViewMatrix * vec4(displacedPos, 1.0);
    vViewPosition = -mvPosition.xyz;

    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPos;
  varying float vRippleDisplace;

  // Cosine palette for water color morphing
  vec3 palette(float t) {
    vec3 a = vec3(0.6, 0.75, 0.85);
    vec3 b = vec3(0.4, 0.25, 0.15);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.0, 0.2, 0.45); // Color cycling shifts between blues, cyans, teals, and purples
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPosition);

    // Fresnel refraction reflection ratio
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    fresnel = mix(0.1, 1.0, fresnel);

    // Slow color shift cycle over time
    float colorCycle = uTime * 0.1 + vUv.x * 1.2;
    vec3 waterColor = palette(colorCycle);

    // Dark/light contrast highlight based on wave displacement
    waterColor += vec3(0.12, 0.28, 0.3) * vRippleDisplace * 8.0;

    // Glowing rim iridescent highlight
    vec3 rimGlow = vec3(0.8, 1.0, 0.95) * fresnel * 0.8;

    // Specular highlight
    vec3 lightDir = normalize(vec3(3.0, 5.0, 2.0));
    vec3 H = normalize(lightDir + V);
    float spec = pow(max(dot(N, H), 0.0), 128.0);
    vec3 specular = vec3(1.0, 1.0, 1.0) * spec * 0.6;

    // Compose final refractive-looking color
    vec3 finalColor = mix(waterColor * 0.7, rimGlow, fresnel) + specular;

    // Translucent glass water alpha
    float alpha = 0.58 + fresnel * 0.38 + vRippleDisplace * 0.5;

    gl_FragColor = vec4(finalColor, clamp(alpha, 0.0, 1.0));
  }
`

interface ActiveRipple {
  center: THREE.Vector3
  age: number
  strength: number
}

export default function InfinityWater() {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.ShaderMaterial>(null)
  
  // Sphere geometry for water ball
  const geom = useMemo(() => new THREE.SphereGeometry(1.6, 128, 128), [])

  // Ripple state buffer (max 6 active ripples)
  const ripplesRef = useRef<ActiveRipple[]>([
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
  ])
  const rippleIndexRef = useRef(0)

  const uniforms = useMemo(() => {
    return {
      uTime: { value: 0 },
      uRippleCenters: { value: ripplesRef.current.map((r) => r.center) },
      uRippleAges: { value: ripplesRef.current.map((r) => r.age) },
      uRippleStrengths: { value: ripplesRef.current.map((r) => r.strength) },
    }
  }, [])

  const triggerRipple = (point: THREE.Vector3, strength = 1.0) => {
    const idx = rippleIndexRef.current
    ripplesRef.current[idx].center.copy(point)
    ripplesRef.current[idx].age = 0
    ripplesRef.current[idx].strength = strength
    
    // Increment circular buffer
    rippleIndexRef.current = (idx + 1) % 6
  }

  useFrame((state, delta) => {
    const m = meshRef.current
    if (!m) return

    const elapsed = state.clock.elapsedTime

    // Floating bob and wobble
    m.position.y = 1.6 + Math.sin(elapsed * 0.65) * 0.16
    m.rotation.y = elapsed * 0.15
    m.rotation.x = Math.sin(elapsed * 0.4) * 0.08

    // Scale as a premium oval ball (ellipsoid)
    m.scale.set(1.15, 1.65, 1.15)

    // Update ripples age
    const ripples = ripplesRef.current
    ripples.forEach((r) => {
      if (r.age >= 0) {
        r.age += delta
      }
    })

    // Sync uniforms
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = elapsed
      matRef.current.uniforms.uRippleAges.value = ripples.map((r) => r.age)
      matRef.current.uniforms.uRippleCenters.value = ripples.map((r) => r.center)
      matRef.current.uniforms.uRippleStrengths.value = ripples.map((r) => r.strength)
    }
  })

  // Spawn ripples when pointer moves over the mesh
  const handlePointerMove = (e: any) => {
    e.stopPropagation()
    if (Math.random() < 0.22) {
      triggerRipple(e.point, 0.85)
    }
  }

  const handlePointerDown = (e: any) => {
    e.stopPropagation()
    triggerRipple(e.point, 2.0)
  }

  return (
    <mesh
      ref={meshRef}
      geometry={geom}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      castShadow
      receiveShadow
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
