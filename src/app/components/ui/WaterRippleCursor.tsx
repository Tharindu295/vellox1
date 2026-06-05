'use client'

import { useEffect, useRef } from 'react'

interface Ripple {
  x: number
  y: number
  radius: number
  maxRadius: number
  opacity: number
  speed: number
  lineWidth: number
}

export default function WaterRippleCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ripplesRef = useRef<Ripple[]>([])
  const lastMousePos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Fit canvas to screen
    const handleResize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio
      canvas.height = window.innerHeight * window.devicePixelRatio
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    // Spawn ripple on mouse move
    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - lastMousePos.current.x
      const dy = e.clientY - lastMousePos.current.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      // Only spawn a new ripple if the mouse moved a certain distance to prevent clutter
      if (dist > 15) {
        ripplesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          radius: 2,
          maxRadius: 40 + Math.random() * 35,
          opacity: 0.45,
          speed: 1.5 + Math.random() * 1.2,
          lineWidth: 2.2,
        })
        lastMousePos.current = { x: e.clientX, y: e.clientY }
      }
    }

    // Spawn bigger ripples on click
    const handleClick = (e: MouseEvent) => {
      for (let i = 0; i < 3; i++) {
        ripplesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          radius: 1,
          maxRadius: 100 + i * 35 + Math.random() * 20,
          opacity: 0.65 - i * 0.12,
          speed: 1.8 + i * 0.4,
          lineWidth: 2.8 - i * 0.5,
        })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('click', handleClick)

    // Animation loop
    let rafId = 0
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const ripples = ripplesRef.current
      ripplesRef.current = ripples.filter((r) => {
        // Update ripple
        r.radius += r.speed
        r.opacity = 1.0 - r.radius / r.maxRadius

        if (r.opacity <= 0) return false

        // Draw refractive ripple
        ctx.save()
        
        // Setup shadow/glow for soft light-refractive feel
        ctx.shadowColor = 'rgba(0, 180, 204, 0.35)'
        ctx.shadowBlur = 6

        // Primary outer ring (translucent cyan)
        ctx.strokeStyle = `rgba(0, 180, 204, ${r.opacity * 0.45})`
        ctx.lineWidth = r.lineWidth * r.opacity
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.stroke()

        // Inner secondary reflection ring
        if (r.radius > 8) {
          ctx.strokeStyle = `rgba(0, 229, 255, ${r.opacity * 0.2})`
          ctx.lineWidth = (r.lineWidth * 0.5) * r.opacity
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius - 6, 0, Math.PI * 2)
          ctx.stroke()
        }

        // Draw a light refraction crescent highlight
        ctx.shadowBlur = 2
        ctx.strokeStyle = `rgba(255, 255, 255, ${r.opacity * 0.6})`
        ctx.lineWidth = (r.lineWidth * 0.8) * r.opacity
        ctx.beginPath()
        // Top-left arc for sunlight reflection angle
        ctx.arc(r.x, r.y, r.radius, Math.PI * 1.0, Math.PI * 1.5)
        ctx.stroke()

        ctx.restore()
        return true
      })

      rafId = requestAnimationFrame(animate)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('click', handleClick)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 99990 }}
    />
  )
}
