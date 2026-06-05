'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import OpenScreen from './components/preloader/OpenScreen'
import DropletAnimation from './components/preloader/DropletAnimation'
import UIOverlay from './components/ui/UIOverlay'
import Navbar from './components/ui/Navbar'
import WaterRippleCursor from './components/ui/WaterRippleCursor'
import ScrollingSections from './components/ScrollingSections'

// Dynamically load heavy components (no SSR)
const InkRevealCanvas = dynamic(() => import('./components/preloader/InkRevealCanvas'), { ssr: false })
const HeroScene = dynamic(() => import('./components/hero/HeroScene'), { ssr: false })

// App state flow: idle → droplet → ink → hero
type AppState = 'idle' | 'droplet' | 'ink' | 'hero'

export default function VelloxApp() {
  const [state, setState] = useState<AppState>('idle')
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  // Custom cursor follow tick
  useEffect(() => {
    let rafId: number
    let rx = 0, ry = 0, tx = 0, ty = 0

    const onMove = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY }
    const onOver  = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest('a,button,[data-hover]')
      ringRef.current?.classList.toggle('expand', !!el)
    }
    const tick = () => {
      if (dotRef.current) {
        dotRef.current.style.left = tx + 'px'
        dotRef.current.style.top  = ty + 'px'
      }
      rx += (tx - rx) * 0.1
      ry += (ty - ry) * 0.1
      if (ringRef.current) {
        ringRef.current.style.left = rx + 'px'
        ringRef.current.style.top  = ry + 'px'
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseover', onOver)
    rafId = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseover', onOver)
      cancelAnimationFrame(rafId)
    }
  }, [])

  const handleOpen         = useCallback(() => setState('droplet'), [])
  const handleDropletLand  = useCallback(() => setState('ink'), [])
  const handleInkComplete  = useCallback(() => setState('hero'), [])

  return (
    <>
      {/* 2D Moving Water Ripple Cursor */}
      <WaterRippleCursor />

      {/* Standard custom cursor overlay pointers */}
      <div ref={dotRef}  className="cursor-dot"  />
      <div ref={ringRef} className="cursor-ring" />

      {/* ── Fixed 3D Scene Background ── */}
      <div
        className="fixed inset-0"
        style={{
          zIndex: 0,
          opacity: state === 'hero' ? 1 : 0,
          transition: 'opacity 0.8s ease 0.1s',
          pointerEvents: state === 'hero' ? 'all' : 'none',
        }}
      >
        <HeroScene />
      </div>

      {/* ── Fixed Navbar ── */}
      <Navbar visible={state === 'hero'} />

      {/* ── Scrollable Layout Flow ── */}
      {state === 'hero' && (
        <div
          className="fixed inset-0 overflow-y-auto"
          style={{ zIndex: 10, scrollBehavior: 'smooth' }}
        >
          {/* Hero spacer section to hold title and top-level overlay copy */}
          <UIOverlay visible={true} />

          {/* Core scrolling sections (Services, About, Testimonials, Footer) */}
          <ScrollingSections />
        </div>
      )}

      {/* ── Ink canvas transition ── */}
      {state === 'ink' && (
        <div className="fixed inset-0" style={{ zIndex: 90 }}>
          <InkRevealCanvas onComplete={handleInkComplete} />
        </div>
      )}

      {/* ── Preloader & Droplet ── */}
      {(state === 'idle' || state === 'droplet') && (
        <div className="fixed inset-0" style={{ zIndex: 80 }}>
          <OpenScreen visible={state === 'idle'} onOpen={handleOpen} />
          {state === 'droplet' && (
            <DropletAnimation onLand={handleDropletLand} />
          )}
        </div>
      )}
    </>
  )
}
