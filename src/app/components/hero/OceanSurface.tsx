'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ── Gerstner wave vertex shader with interactive ripples ─────────────────────
const vertexShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uRippleCenters[6];
  uniform float uRippleAges[6];
  uniform float uRippleStrengths[6];

  varying vec2  vUv;
  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vElevation;
  varying float vRippleOffset;

  #define PI 3.14159265358979

  // Single Gerstner wave contribution
  vec3 gerstner(vec2 dir, float steepness, float wavelength, float speed, vec3 p, inout vec3 tangent, inout vec3 binormal) {
    dir = normalize(dir);
    float k  = 2.0 * PI / wavelength;
    float c  = sqrt(9.81 / k);
    float f  = k * (dot(dir, p.xz) - speed * uTime);
    float a  = steepness / k;

    tangent += vec3(
      1.0 - dir.x * dir.x * steepness * sin(f),
      dir.x * steepness * cos(f),
      -dir.x * dir.y * steepness * sin(f)
    );
    binormal += vec3(
      -dir.x * dir.y * steepness * sin(f),
      dir.y  * steepness * cos(f),
      1.0 - dir.y * dir.y * steepness * sin(f)
    );

    return vec3(
      a * dir.x * cos(f),
      a * sin(f),
      a * dir.y * cos(f)
    );
  }

  void main() {
    vUv = uv;

    vec3 pos     = position;
    vec3 tangent  = vec3(1.0, 0.0, 0.0);
    vec3 binormal = vec3(0.0, 0.0, 1.0);

    // 4 overlapping Gerstner waves
    pos += gerstner(vec2(1.0,  0.7), 0.35, 8.0,  1.3, pos, tangent, binormal);
    pos += gerstner(vec2(-0.6, 1.0), 0.25, 5.0,  1.0, pos, tangent, binormal);
    pos += gerstner(vec2(0.4, -0.5), 0.18, 3.2,  0.8, pos, tangent, binormal);
    pos += gerstner(vec2(-0.9,-0.4), 0.12, 2.0,  0.6, pos, tangent, binormal);

    // Add interactive ripple displacement
    float displace = 0.0;
    for (int i = 0; i < 6; i++) {
      float age = uRippleAges[i];
      if (age >= 0.0 && age < 2.5) {
        float dist = distance(pos.xz, uRippleCenters[i].xz);
        // Ripple ripple wave formula
        float wave = sin(dist * 5.0 - age * 8.0) * 0.18 * exp(-dist * 0.4) * exp(-age * 1.3) * uRippleStrengths[i];
        displace += wave;
      }
    }

    pos.y += displace;
    vRippleOffset = displace;

    // Extra small surface chop
    float chop = sin(pos.x * 3.5 + uTime * 2.2) * 0.03
               + cos(pos.z * 3.0 - uTime * 1.8) * 0.02;
    pos.y += chop;

    vElevation = pos.y;
    vNormal    = normalize(cross(binormal, tangent));
    vWorldPos  = (modelMatrix * vec4(pos, 1.0)).xyz;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

// ── Fragment shader: Translucent real-looking sea surface ─────────────────────
const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3  uCamPos;

  // Lights
  uniform vec3 uLight0Pos;   // cyan
  uniform vec3 uLight1Pos;   // blue
  uniform vec3 uLight2Pos;   // green

  varying vec2  vUv;
  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vElevation;
  varying float vRippleOffset;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 viewDir = normalize(uCamPos - vWorldPos);

    // ── High-frequency procedural normal mapping for realistic sea texture ──
    vec3 fineNormal = N;
    float time = uTime * 1.5;
    vec2 waveCoords = vWorldPos.xz * 12.0;
    
    // Sum octaves of moving waves
    float w0 = sin(waveCoords.x + time) * cos(waveCoords.y + time * 0.9);
    float w1 = sin(waveCoords.x * 2.2 - time * 1.5) * cos(waveCoords.y * 2.5 + time * 1.2);
    float w2 = sin(waveCoords.x * 4.8 + time * 2.5) * cos(waveCoords.y * 4.0 - time * 2.0);
    float w3 = sin(waveCoords.x * 10.0 - time * 4.0) * cos(waveCoords.y * 8.5 + time * 3.2);
    
    float totalWave = w0 * 0.15 + w1 * 0.08 + w2 * 0.04 + w3 * 0.015;
    
    // Approximated derivative gradients to perturb normal
    float eps = 0.02;
    float w0_x = sin(waveCoords.x + eps + time) * cos(waveCoords.y + time * 0.9);
    float w0_y = sin(waveCoords.x + time) * cos(waveCoords.y + eps + time * 0.9);
    
    float dx = (w0_x - w0) / eps * 0.15;
    float dy = (w0_y - w0) / eps * 0.15;
    
    fineNormal.x -= dx * 0.07;
    fineNormal.z -= dy * 0.07;
    fineNormal = normalize(fineNormal);

    // ── Fresnel based on perturbed normals ──
    float fresnel = pow(1.0 - max(dot(fineNormal, viewDir), 0.0), 3.0);
    fresnel = mix(0.12, 1.0, fresnel);

    // Real sea color gradients (deep indigo-green ocean color)
    float elevNorm = (vElevation + 0.8) * 0.6;
    vec3 deepColor    = vec3(0.005, 0.10, 0.22); // Deep indigo ocean
    vec3 midColor     = vec3(0.015, 0.28, 0.40); // Rich sea teal
    vec3 crestColor   = vec3(0.035, 0.52, 0.66); // Vibrant sky turquoise
    
    vec3 waterColor   = mix(deepColor, midColor,   elevNorm);
    waterColor        = mix(waterColor, crestColor, smoothstep(0.4, 0.8, elevNorm));

    // Specular highlights (reflecting lights off the micro-facet ocean waves)
    vec3 lightCols[3];
    lightCols[0] = vec3(0.0, 0.9, 1.0) * 2.5;   // cyan spot specular
    lightCols[1] = vec3(0.1, 0.4, 1.0) * 2.0;   // blue spot specular
    lightCols[2] = vec3(0.0, 1.0, 0.6) * 1.5;   // green spot specular

    vec3 lightPos[3];
    lightPos[0] = uLight0Pos;
    lightPos[1] = uLight1Pos;
    lightPos[2] = uLight2Pos;

    vec3 specular = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      vec3  L    = normalize(lightPos[i] - vWorldPos);
      vec3  H    = normalize(L + viewDir);
      float spec = pow(max(dot(fineNormal, H), 0.0), 160.0); // sharp realistic sun specular
      specular  += lightCols[i] * spec;

      // Soft diffuse contribution
      float diff  = max(dot(fineNormal, L), 0.0);
      waterColor += lightCols[i] * diff * 0.08;
    }

    // Ripple shadow/highlight contrast
    waterColor += vec3(0.1, 0.38, 0.45) * vRippleOffset * 2.5;

    // Subsurface scattering glow
    float depth = 1.0 - elevNorm;
    waterColor += vec3(0.02, 0.48, 0.60) * depth * 0.16;

    // Real-sea foam details on crests
    float foam = smoothstep(0.58, 0.88, elevNorm);
    float foamNoise = random(vUv * 35.0 + uTime * 0.08) * random(vUv * 28.0 - uTime * 0.05);
    foam *= foamNoise;
    waterColor = mix(waterColor, vec3(0.95, 1.0, 1.0), foam * 0.38);

    // Horizon fog color (pure white) to blend seamlessly with the infinite white space
    vec3 horizonColor = vec3(1.0, 1.0, 1.0);
    waterColor = mix(waterColor, horizonColor, fresnel * 0.88);

    // Final color mix
    vec3 finalColor = waterColor + specular * (1.0 - fresnel * 0.35);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`

interface ActiveRipple {
  center: THREE.Vector3
  age: number
  strength: number
}

// ── Component ────────────────────────────────────────────────────────────────
export default function OceanSurface() {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const { camera } = useThree()

  // Ring buffer for ripples
  const ripplesRef = useRef<ActiveRipple[]>([
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
    { center: new THREE.Vector3(), age: -999, strength: 0 },
  ])
  const rippleIndexRef = useRef(0)

  const uniforms = useMemo(() => ({
    uTime:      { value: 0 },
    uCamPos:    { value: new THREE.Vector3() },
    uLight0Pos: { value: new THREE.Vector3(-5,  6,  3) },
    uLight1Pos: { value: new THREE.Vector3( 5,  4, -2) },
    uLight2Pos: { value: new THREE.Vector3( 0,  2,  6) },
    uRippleCenters: { value: ripplesRef.current.map(r => r.center) },
    uRippleAges:    { value: ripplesRef.current.map(r => r.age) },
    uRippleStrengths:{ value: ripplesRef.current.map(r => r.strength) },
  }), [])

  const triggerRipple = (point: THREE.Vector3, strength = 1.0) => {
    const idx = rippleIndexRef.current
    ripplesRef.current[idx].center.copy(point)
    ripplesRef.current[idx].age = 0
    ripplesRef.current[idx].strength = strength
    rippleIndexRef.current = (idx + 1) % 6
  }

  useFrame(({ clock }, delta) => {
    const mat = matRef.current
    if (!mat) return
    
    const elapsed = clock.elapsedTime
    mat.uniforms.uTime.value = elapsed
    camera.getWorldPosition(mat.uniforms.uCamPos.value)

    // Update ripples age
    ripplesRef.current.forEach((r) => {
      if (r.age >= 0) {
        r.age += delta
      }
    })

    // Sync uniforms
    mat.uniforms.uRippleAges.value = ripplesRef.current.map((r) => r.age)
    mat.uniforms.uRippleCenters.value = ripplesRef.current.map((r) => r.center)
    mat.uniforms.uRippleStrengths.value = ripplesRef.current.map((r) => r.strength)
  })

  const handlePointerMove = (e: any) => {
    e.stopPropagation()
    if (Math.random() < 0.28) {
      triggerRipple(e.point, 0.75)
    }
  }

  const handlePointerDown = (e: any) => {
    e.stopPropagation()
    triggerRipple(e.point, 1.8)
  }

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.5, 0]}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      receiveShadow
    >
      <planeGeometry args={[70, 70, 200, 200]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.FrontSide}
      />
    </mesh>
  )
}
