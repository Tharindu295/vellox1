'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function HeroCanvas() {
  const mountRef = useRef<HTMLDivElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const frameRef = useRef<number>(0)
  const timeRef = useRef(0)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // ── Renderer ──────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    mount.appendChild(renderer.domElement)

    // ── Scene & Camera ────────────────────────────────────────────────────
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 1000)
    camera.position.set(0, 2, 10)
    camera.lookAt(0, 0, 0)

    // ── Fog ───────────────────────────────────────────────────────────────
    scene.fog = new THREE.FogExp2(0x010810, 0.06)

    // ── Shaders ───────────────────────────────────────────────────────────

    // Pearlescent resin shader for central ellipsoid
    const pearlVertexShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      uniform float uTime;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `

    const pearlFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      varying vec3 vWorldPosition;
      uniform float uTime;

      vec3 palette(float t) {
        vec3 a = vec3(0.5, 0.5, 0.5);
        vec3 b = vec3(0.5, 0.5, 0.5);
        vec3 c = vec3(1.0, 1.0, 1.0);
        vec3 d = vec3(0.00, 0.25, 0.50);
        return a + b * cos(6.28318 * (c * t + d));
      }

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);

        // Fresnel
        float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 3.0);

        // Animated swirl
        float swirl = sin(vUv.x * 12.0 + uTime * 0.8) * cos(vUv.y * 8.0 + uTime * 0.6) * 0.5 + 0.5;
        float swirl2 = sin(vUv.x * 6.0 - uTime * 0.5 + vUv.y * 10.0) * 0.5 + 0.5;

        // Base colors — green/cyan resin with white highlights
        vec3 baseColor = mix(
          vec3(0.0, 0.12, 0.08),
          vec3(0.0, 0.55, 0.35),
          swirl
        );
        baseColor = mix(baseColor, vec3(0.0, 0.85, 0.6), swirl2 * 0.4);

        // Iridescent rim
        vec3 iridescent = palette(fresnel * 0.7 + swirl * 0.3 + uTime * 0.1);
        iridescent *= vec3(0.3, 1.2, 0.8); // tint toward green/cyan

        // White specular highlights
        vec3 reflectDir = reflect(-viewDir, normal);
        float spec = pow(max(dot(reflectDir, vec3(0.5, 1.0, 0.5)), 0.0), 64.0);
        vec3 specColor = vec3(0.8, 1.0, 0.9) * spec;

        // Combine
        vec3 color = mix(baseColor, iridescent, fresnel * 0.7);
        color += specColor * 0.6;
        color += vec3(0.0, 0.8, 0.5) * fresnel * 0.4;

        // Inner glow
        float innerGlow = (1.0 - fresnel) * 0.3;
        color += vec3(0.0, 0.3, 0.2) * innerGlow;

        float alpha = 0.82 + fresnel * 0.18;
        gl_FragColor = vec4(color, alpha);
      }
    `

    // Orbital ring metallic shader
    const ringVertexShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOffset;

      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `

    const ringFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOffset;
      uniform vec3 uColor1;
      uniform vec3 uColor2;

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.0);

        // Moving iridescent bands
        float band = sin(vUv.x * 20.0 + uTime * 1.5 + uOffset) * 0.5 + 0.5;
        float band2 = cos(vUv.y * 15.0 - uTime * 1.0 + uOffset * 0.7) * 0.5 + 0.5;

        vec3 color = mix(uColor1, uColor2, band);
        color = mix(color, vec3(1.0, 0.9, 0.6), band2 * fresnel * 0.5);
        color += vec3(1.0, 0.8, 0.4) * fresnel * 0.6; // gold rim

        float alpha = 0.7 + fresnel * 0.25 + band * 0.05;
        gl_FragColor = vec4(color, alpha);
      }
    `

    // Wave / ripple shader
    const waveVertexShader = `
      varying vec2 vUv;
      varying float vElevation;
      uniform float uTime;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float r = sqrt(pos.x * pos.x + pos.z * pos.z);
        float wave = sin(r * 2.5 - uTime * 2.0) * 0.15 * exp(-r * 0.15);
        pos.y += wave;
        vElevation = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `

    const waveFragmentShader = `
      varying vec2 vUv;
      varying float vElevation;
      uniform float uTime;

      void main() {
        vec2 center = vUv - 0.5;
        float dist = length(center);
        float ring = sin(dist * 25.0 - uTime * 3.0) * 0.5 + 0.5;
        ring *= exp(-dist * 4.0);

        vec3 baseColor = vec3(0.0, 0.04, 0.08);
        vec3 ringColor = mix(
          vec3(0.0, 0.2, 0.15),
          vec3(0.0, 0.6, 0.4),
          ring
        );
        vec3 color = mix(baseColor, ringColor, ring * 0.8);
        color += vec3(0.5, 0.4, 0.0) * ring * 0.3; // gold tint

        float alpha = 0.6 + ring * 0.35 + vElevation * 0.5;
        gl_FragColor = vec4(color, alpha);
      }
    `

    // Droplet / fresnel glass shader
    const dropletVertexShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `

    const dropletFragmentShader = `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      uniform float uTime;
      uniform vec3 uTint;

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 3.0);
        vec3 color = mix(uTint * 0.3, vec3(0.8, 1.0, 0.9), fresnel);
        float alpha = 0.15 + fresnel * 0.6;
        gl_FragColor = vec4(color, alpha);
      }
    `

    // ── Time uniform ──────────────────────────────────────────────────────
    const timeUniform = { value: 0 }

    // ── Central Ellipsoid ─────────────────────────────────────────────────
    const ellipsoidGeo = new THREE.SphereGeometry(1.5, 80, 80)
    const ellipsoidMat = new THREE.ShaderMaterial({
      vertexShader: pearlVertexShader,
      fragmentShader: pearlFragmentShader,
      uniforms: { uTime: timeUniform },
      transparent: true,
      side: THREE.FrontSide,
    })
    const ellipsoid = new THREE.Mesh(ellipsoidGeo, ellipsoidMat)
    ellipsoid.scale.set(1, 1.3, 1)
    ellipsoid.position.y = 0.5
    scene.add(ellipsoid)

    // ── Inner Liquid Coil (3 overlapping tori) ────────────────────────────
    const coilGroup = new THREE.Group()
    coilGroup.position.y = 0.5
    scene.add(coilGroup)

    for (let i = 0; i < 3; i++) {
      const torusGeo = new THREE.TorusGeometry(1.0, 0.08, 32, 128)
      const torusMat = new THREE.ShaderMaterial({
        vertexShader: ringVertexShader,
        fragmentShader: ringFragmentShader,
        uniforms: {
          uTime: timeUniform,
          uOffset: { value: i * 2.094 },
          uColor1: { value: new THREE.Color(0x00ff9d) },
          uColor2: { value: new THREE.Color(0x00e5ff) },
        },
        transparent: true,
        side: THREE.DoubleSide,
      })
      const coil = new THREE.Mesh(torusGeo, torusMat)
      coil.rotation.x = (i * Math.PI) / 3
      coil.rotation.y = (i * Math.PI) / 4
      coilGroup.add(coil)
    }

    // ── Orbital Rings ─────────────────────────────────────────────────────
    const ringGroup = new THREE.Group()
    ringGroup.position.y = 0.5
    scene.add(ringGroup)

    const outerRingGeo = new THREE.TorusGeometry(3.2, 0.06, 24, 256)
    const outerRingMat = new THREE.ShaderMaterial({
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      uniforms: {
        uTime: timeUniform,
        uOffset: { value: 0 },
        uColor1: { value: new THREE.Color(0xc9a84c) },
        uColor2: { value: new THREE.Color(0x00e5ff) },
      },
      transparent: true,
      side: THREE.DoubleSide,
    })
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat)
    outerRing.rotation.x = Math.PI * 0.15
    outerRing.rotation.z = Math.PI * 0.05
    ringGroup.add(outerRing)

    const innerRingGeo = new THREE.TorusGeometry(2.2, 0.04, 24, 200)
    const innerRingMat = new THREE.ShaderMaterial({
      vertexShader: ringVertexShader,
      fragmentShader: ringFragmentShader,
      uniforms: {
        uTime: timeUniform,
        uOffset: { value: 1.5 },
        uColor1: { value: new THREE.Color(0xf0d080) },
        uColor2: { value: new THREE.Color(0x00ff9d) },
      },
      transparent: true,
      side: THREE.DoubleSide,
    })
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat)
    innerRing.rotation.x = -Math.PI * 0.3
    innerRing.rotation.y = Math.PI * 0.2
    ringGroup.add(innerRing)

    // ── Support pillars from wave ─────────────────────────────────────────
    const pillarGroup = new THREE.Group()
    pillarGroup.position.y = -2.5
    scene.add(pillarGroup)

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      const r = 1.8
      const pillarGeo = new THREE.CylinderGeometry(0.015, 0.025, 2.5, 8)
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0xc9a84c,
        metalness: 0.9,
        roughness: 0.2,
        emissive: new THREE.Color(0x4a3010),
      })
      const pillar = new THREE.Mesh(pillarGeo, pillarMat)
      pillar.position.set(Math.cos(angle) * r, 1.25, Math.sin(angle) * r)
      pillarGroup.add(pillar)
    }

    // ── Wave surface ──────────────────────────────────────────────────────
    const waveGeo = new THREE.PlaneGeometry(20, 20, 120, 120)
    const waveMat = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms: { uTime: timeUniform },
      transparent: true,
      side: THREE.DoubleSide,
    })
    const waveMesh = new THREE.Mesh(waveGeo, waveMat)
    waveMesh.rotation.x = -Math.PI / 2
    waveMesh.position.y = -2.5
    scene.add(waveMesh)

    // ── Floating droplets (instanced) ─────────────────────────────────────
    const DROP_COUNT = 40
    const dropGeo = new THREE.SphereGeometry(1, 16, 16)
    const dropMat = new THREE.ShaderMaterial({
      vertexShader: dropletVertexShader,
      fragmentShader: dropletFragmentShader,
      uniforms: {
        uTime: timeUniform,
        uTint: { value: new THREE.Color(0x00e5ff) },
      },
      transparent: true,
      side: THREE.FrontSide,
    })

    const droplets: { mesh: THREE.Mesh; offset: number; speed: number; radius: number; startY: number; angle: number } [] = []
    for (let i = 0; i < DROP_COUNT; i++) {
      const mesh = new THREE.Mesh(dropGeo, dropMat)
      const s = 0.04 + Math.random() * 0.1
      mesh.scale.set(s, s * (0.8 + Math.random() * 0.6), s)
      const radius = 2.5 + Math.random() * 5
      const angle = Math.random() * Math.PI * 2
      const startY = -1.5 + Math.random() * 4
      mesh.position.set(Math.cos(angle) * radius, startY, Math.sin(angle) * radius)
      scene.add(mesh)
      droplets.push({
        mesh,
        offset: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.5,
        radius,
        startY,
        angle,
      })
    }

    // ── Particle field ────────────────────────────────────────────────────
    const PARTICLE_COUNT = 600
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3)
    const particleSpeeds = new Float32Array(PARTICLE_COUNT)
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particlePositions[i * 3 + 0] = (Math.random() - 0.5) * 20
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 20
      particleSpeeds[i] = 0.002 + Math.random() * 0.005
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.03,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // ── Lights ────────────────────────────────────────────────────────────
    const ambientLight = new THREE.AmbientLight(0x0a1a20, 2)
    scene.add(ambientLight)

    const pointLight1 = new THREE.PointLight(0x00e5ff, 8, 12)
    pointLight1.position.set(4, 3, 4)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0xc9a84c, 6, 12)
    pointLight2.position.set(-4, 2, -3)
    scene.add(pointLight2)

    const pointLight3 = new THREE.PointLight(0x00ff9d, 4, 10)
    pointLight3.position.set(0, -1, 5)
    scene.add(pointLight3)

    const orbitLight1 = new THREE.PointLight(0x00e5ff, 5, 8)
    const orbitLight2 = new THREE.PointLight(0xc9a84c, 5, 8)
    scene.add(orbitLight1, orbitLight2)

    // ── Scale-in reveal ───────────────────────────────────────────────────
    const sceneGroup = new THREE.Group()
    // Move everything into sceneGroup for scale animation
    sceneGroup.scale.set(0.01, 0.01, 0.01)
    let revealProgress = 0

    // ── Resize ────────────────────────────────────────────────────────────
    const handleResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', handleResize)

    // ── Mouse ─────────────────────────────────────────────────────────────
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouse)

    // ── Animate ───────────────────────────────────────────────────────────
    let startTime = Date.now()

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate)
      const elapsed = (Date.now() - startTime) / 1000
      timeRef.current = elapsed
      timeUniform.value = elapsed

      // Reveal scale in
      if (revealProgress < 1) {
        revealProgress = Math.min(1, elapsed / 2.5)
        const eased = 1 - Math.pow(1 - revealProgress, 3)
        ellipsoid.scale.set(eased, eased * 1.3, eased)
        ringGroup.scale.setScalar(eased)
        coilGroup.scale.setScalar(eased)
        pillarGroup.scale.setScalar(eased)
      }

      // Smooth mouse parallax on camera
      const targetX = mouseRef.current.x * 1.5
      const targetY = -mouseRef.current.y * 1.0
      camera.position.x += (targetX - camera.position.x) * 0.04
      camera.position.y += (2 + targetY - camera.position.y) * 0.04
      camera.lookAt(0, 0.5, 0)

      // Ellipsoid slow rotation
      ellipsoid.rotation.y = elapsed * 0.12
      ellipsoid.rotation.x = Math.sin(elapsed * 0.08) * 0.1

      // Coil rings rotation
      coilGroup.children.forEach((child, i) => {
        child.rotation.z = elapsed * (0.3 + i * 0.1)
      })

      // Orbital rings rotation
      outerRing.rotation.z = elapsed * 0.15
      innerRing.rotation.z = -elapsed * 0.22
      innerRing.rotation.x = -Math.PI * 0.3 + Math.sin(elapsed * 0.5) * 0.05

      // Orbiting lights
      orbitLight1.position.set(
        Math.cos(elapsed * 0.8) * 5,
        Math.sin(elapsed * 0.4) * 2 + 1,
        Math.sin(elapsed * 0.8) * 5
      )
      orbitLight2.position.set(
        Math.cos(elapsed * 0.6 + Math.PI) * 4,
        Math.cos(elapsed * 0.3) * 2 + 1,
        Math.sin(elapsed * 0.6 + Math.PI) * 4
      )

      // Floating droplets
      droplets.forEach((d) => {
        d.mesh.position.y = d.startY + Math.sin(elapsed * d.speed + d.offset) * 0.8
        d.mesh.rotation.x = elapsed * 0.3
        d.mesh.rotation.y = elapsed * 0.2
      })

      // Particle drift
      const positions = particleGeo.attributes.position.array as Float32Array
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        positions[i * 3 + 1] += particleSpeeds[i]
        if (positions[i * 3 + 1] > 6) positions[i * 3 + 1] = -6
      }
      particleGeo.attributes.position.needsUpdate = true
      particles.rotation.y = elapsed * 0.02

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouse)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: 'transparent' }}
    />
  )
}
