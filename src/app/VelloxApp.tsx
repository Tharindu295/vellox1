'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import OpenScreen from './components/preloader/OpenScreen'
import DropletAnimation from './components/preloader/DropletAnimation'
import UIOverlay from './components/ui/UIOverlay'

// Dynamically load heavy components (no SSR)
const InkRevealCanvas = dynamic(() => import('./components/preloader/InkRevealCanvas'), { ssr: false })
const HeroScene = dynamic(() => import('./components/hero/HeroScene'), { ssr: false })

// App state flow: idle → droplet → ink → hero
type AppState = 'idle' | 'droplet' | 'ink' | 'hero'

export default function VelloxApp() {
  const [state, setState] = useState<AppState>('idle')
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  // Custom cursor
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
      {/* Custom cursor */}
      <div ref={dotRef}  className="cursor-dot"  />
      <div ref={ringRef} className="cursor-ring" />

      {/* ── Hero (always rendered underneath — loads while preloader shows) ── */}
      <div
        className="fixed inset-0"
        style={{
          zIndex: 0,
          opacity: state === 'hero' ? 1 : 0,
          transition: 'opacity 0.6s ease 0.2s',
          pointerEvents: state === 'hero' ? 'all' : 'none',
        }}
      >
        <HeroScene />
      </div>

      {/* ── UI Overlay (Framer Motion branding) ── */}
      <div className="fixed inset-0" style={{ zIndex: state === 'hero' ? 10 : -1, pointerEvents: 'none' }}>
        <UIOverlay visible={state === 'hero'} />
      </div>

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
