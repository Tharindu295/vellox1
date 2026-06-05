'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface Props {
  onComplete: () => void
}

// ── GLSL: value noise + fbm ────────────────────────────────────────────────
const noiseGLSL = /* glsl */ `
  float random(vec2 st) {
    return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float valueNoise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 st) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 6; i++) {
      v += a * valueNoise(st);
      st  = rot * st * 2.1;
      a  *= 0.5;
    }
    return v;
  }
`

// ── Fragment shader: ink watercolor reveal ────────────────────────────────
const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uProgress;  // 0 → 1 drives the reveal
  uniform float uTime;
  uniform vec2  uResolution;

  ${noiseGLSL}

  // Watercolor ink palette
  vec3 inkColor(float t, float n) {
    vec3 cyan    = vec3(0.0, 0.85, 1.0);
    vec3 indigo  = vec3(0.25, 0.0,  0.95);
    vec3 teal    = vec3(0.0, 0.80, 0.55);
    vec3 violet  = vec3(0.6,  0.0, 0.9);
    vec3 c = mix(cyan,   indigo, smoothstep(0.0, 0.5, t));
         c = mix(c,     teal,   smoothstep(0.4, 0.8, n));
         c = mix(c,     violet, smoothstep(0.6, 1.0, t * n));
    return c;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    float aspect = uResolution.x / uResolution.y;

    // Aspect-corrected distance from center
    vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);
    float dist = length(centered);

    // Organic noise displacement — makes edges look like real ink
    float n1 = fbm(centered * 2.8 + uTime * 0.08);
    float n2 = fbm(centered * 5.0 - uTime * 0.05 + vec2(3.7, 1.2));
    float organicDisplace = n1 * 0.25 + n2 * 0.1;

    // Organic distance: push ink edge outward at noisy points
    float organicDist = dist - organicDisplace;

    // Max radius that covers screen corners (with a bit of margin)
    float maxR = 0.72 * sqrt(1.0 + aspect * aspect) * 0.5;

    // Each pixel's "ink arrival time" (0 = center, 1 = far edge)
    float arrivalNorm = clamp(organicDist / maxR, 0.0, 1.0);

    // Phase 1: spreading (progress 0 → 0.65) — ink front passes each pixel
    float inkArrival   = arrivalNorm * 0.65;
    float inkPresent   = smoothstep(inkArrival - 0.04, inkArrival + 0.04, uProgress);

    // Phase 2: dissipation (progress 0.45 → 1.0) — ink clears from center out
    float dissipArrival = arrivalNorm * 0.45 + 0.45;
    float inkDissipated = smoothstep(dissipArrival - 0.04, dissipArrival + 0.04, uProgress);

    // Dark initial background color
    vec3 darkBg = vec3(0.005, 0.010, 0.025);

    // Ink color with watercolor variation
    float colorT = fbm(centered * 4.0 + uTime * 0.12);
    vec3  ink    = inkColor(colorT, n1);

    // Slight brightness burst at the spreading front edge
    float frontEdge = smoothstep(inkArrival + 0.06, inkArrival - 0.02, uProgress);
    ink += vec3(0.3, 0.5, 0.5) * frontEdge * 0.4;

    // Blend dark → ink → transparent
    vec3  color  = mix(darkBg, ink, inkPresent);
    // Alpha: opaque in dark zone + opaque in ink zone, transparent after dissipation
    float alpha  = mix(1.0, 0.0, inkDissipated * inkPresent);
    // Dark zone (ink not yet arrived) stays opaque
    alpha        = max(alpha, 1.0 - inkPresent);

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
  }
`

const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`

// ── Component ─────────────────────────────────────────────────────────────
export default function InkRevealCanvas({ onComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // ── Three.js setup (raw, not R3F) ──
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(window.innerWidth, window.innerHeight)

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const scene  = new THREE.Scene()

    const uniforms = {
      uProgress:   { value: 0 },
      uTime:       { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    }

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite:  false,
    })

    // Fullscreen quad
    const geo  = new THREE.PlaneGeometry(2, 2)
    const mesh = new THREE.Mesh(geo, material)
    scene.add(mesh)

    // ── Animation ──
    const DURATION   = 2800 // ms — total ink reveal time
    let   startTime  = -1
    let   rafId      = 0
    let   completed  = false

    const tick = (timestamp: number) => {
      if (startTime < 0) startTime = timestamp
      const elapsed = timestamp - startTime
      const rawT    = Math.min(elapsed / DURATION, 1)

      // Ease in-out for smoother feel
      const t = rawT < 0.5 ? 2 * rawT * rawT : -1 + (4 - 2 * rawT) * rawT

      uniforms.uProgress.value   = t
      uniforms.uTime.value       = elapsed * 0.001
      uniforms.uResolution.value.set(canvas.width, canvas.height)

      renderer.render(scene, camera)

      if (rawT >= 1) {
        if (!completed) {
          completed = true
          onComplete()
        }
        return
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)
      uniforms.uResolution.value.set(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      material.dispose()
      geo.dispose()
    }
  }, [onComplete])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 90 }}
    />
  )
}
