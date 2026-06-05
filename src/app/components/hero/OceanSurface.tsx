'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ── Gerstner wave vertex shader ─────────────────────────────────────────────
const vertexShader = /* glsl */ `
  precision highp float;

  uniform float uTime;

  varying vec2  vUv;
  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vElevation;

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

    // 4 overlapping Gerstner waves — different directions/scales for complexity
    pos += gerstner(vec2(1.0,  0.7), 0.42, 7.0,  1.4, pos, tangent, binormal);
    pos += gerstner(vec2(-0.6, 1.0), 0.30, 4.5,  1.1, pos, tangent, binormal);
    pos += gerstner(vec2(0.4, -0.5), 0.22, 3.0,  0.9, pos, tangent, binormal);
    pos += gerstner(vec2(-0.9,-0.4), 0.14, 1.8,  0.7, pos, tangent, binormal);

    // Extra small chop for surface detail
    float chop = sin(pos.x * 3.1 + uTime * 2.0) * 0.04
               + cos(pos.z * 2.7 - uTime * 1.6) * 0.03;
    pos.y += chop;

    vElevation = pos.y;
    vNormal    = normalize(cross(binormal, tangent));
    vWorldPos  = (modelMatrix * vec4(pos, 1.0)).xyz;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

// ── Fragment shader: deep ocean with lights and fresnel ─────────────────────
const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3  uCamPos;

  // Three scene lights (positions passed from R3F)
  uniform vec3 uLight0Pos;   // cyan
  uniform vec3 uLight1Pos;   // blue
  uniform vec3 uLight2Pos;   // green

  varying vec2  vUv;
  varying vec3  vNormal;
  varying vec3  vWorldPos;
  varying float vElevation;

  float random(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5);
  }

  void main() {
    vec3  N       = normalize(vNormal);
    vec3  viewDir = normalize(uCamPos - vWorldPos);

    // ── Fresnel ──────────────────────────────────────────────────────────
    float fresnel = pow(1.0 - max(dot(N, viewDir), 0.0), 4.0);
    fresnel = mix(0.04, 1.0, fresnel);

    // ── Base water color (depth-keyed) ──────────────────────────────────
    float elevNorm = (vElevation + 1.0) * 0.5; // 0=trough, 1=crest
    vec3 deepColor    = vec3(0.000, 0.015, 0.060);
    vec3 midColor     = vec3(0.000, 0.050, 0.140);
    vec3 crestColor   = vec3(0.000, 0.130, 0.280);
    vec3 waterColor   = mix(deepColor, midColor,   elevNorm);
    waterColor        = mix(waterColor, crestColor, smoothstep(0.45, 0.75, elevNorm));

    // ── Specular from 3 colored lights ──────────────────────────────────
    vec3 lightCols[3];
    lightCols[0] = vec3(0.0, 1.0, 1.0) * 3.0;   // cyan
    lightCols[1] = vec3(0.1, 0.3, 1.0) * 2.5;   // blue
    lightCols[2] = vec3(0.0, 1.0, 0.55) * 1.8;  // green

    vec3 lightPos[3];
    lightPos[0] = uLight0Pos;
    lightPos[1] = uLight1Pos;
    lightPos[2] = uLight2Pos;

    vec3 specular = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      vec3  L    = normalize(lightPos[i] - vWorldPos);
      vec3  H    = normalize(L + viewDir);
      float spec = pow(max(dot(N, H), 0.0), 320.0); // sharp water specular
      specular  += lightCols[i] * spec;

      // Diffuse glow from underwater lights
      float diff  = max(dot(N, L), 0.0);
      waterColor += lightCols[i] * diff * 0.04;
    }

    // ── Subsurface / underwater glow ──────────────────────────────────
    float depth = 1.0 - elevNorm;
    waterColor += vec3(0.0, 0.2, 0.4) * depth * 0.15;

    // ── Foam at wave crests ───────────────────────────────────────────
    float foam = smoothstep(0.55, 0.85, elevNorm);
    // Noisy foam pattern
    float foamNoise = random(vUv * 20.0 + uTime * 0.1) * random(vUv * 15.0 - uTime * 0.07);
    foam *= foamNoise;
    waterColor = mix(waterColor, vec3(0.75, 0.90, 1.0), foam * 0.55);

    // ── Horizon fog color (deep ocean blue) ───────────────────────────
    vec3 horizonColor = vec3(0.0, 0.04, 0.12);
    waterColor = mix(waterColor, horizonColor, fresnel * 0.6);

    // ── Final compose ─────────────────────────────────────────────────
    vec3 finalColor = waterColor + specular * (1.0 - fresnel * 0.4);

    // Subtle chromatic aberration on specular
    finalColor.r += specular.r * 0.05;
    finalColor.b += specular.b * 0.08;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`

// ── Component ────────────────────────────────────────────────────────────────
export default function OceanSurface() {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const { camera } = useThree()

  const uniforms = useMemo(() => ({
    uTime:      { value: 0 },
    uCamPos:    { value: new THREE.Vector3() },
    uLight0Pos: { value: new THREE.Vector3(-5,  6,  3) },
    uLight1Pos: { value: new THREE.Vector3( 5,  4, -2) },
    uLight2Pos: { value: new THREE.Vector3( 0,  2,  6) },
  }), [])

  useFrame(({ clock }) => {
    const mat = matRef.current
    if (!mat) return
    mat.uniforms.uTime.value = clock.elapsedTime
    camera.getWorldPosition(mat.uniforms.uCamPos.value)
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
      {/* 200×200 segments for smooth wave detail. PlaneGeometry is X-Z. */}
      <planeGeometry args={[60, 60, 200, 200]} />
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
