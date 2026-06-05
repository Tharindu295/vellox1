'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'

interface Props {
  onLand: () => void
}

export default function DropletAnimation({ onLand }: Props) {
  // Fire onLand after the fall animation completes
  useEffect(() => {
    const t = setTimeout(onLand, 1400) // fall=0.9s + squash=0.3s + buffer
    return () => clearTimeout(t)
  }, [onLand])

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 85 }}>
      {/* ── Water droplet falling ── */}
      <motion.div
        style={{
          position: 'absolute',
          left: '50%',
          translateX: '-50%',
          top: -60,
          width: 18,
          height: 28,
          filter: 'drop-shadow(0 0 12px rgba(0,229,255,0.8))',
        }}
        animate={{
          top: ['calc(50vh - 14px)'],
          scaleY: [1.4, 1.4, 0.4, 1.0],
          scaleX: [0.8, 0.8, 1.5, 1.0],
          opacity: [1, 1, 1, 0],
        }}
        transition={{
          duration: 1.3,
          ease: ['easeIn', 'easeIn', 'easeOut', 'easeOut'],
          times: [0, 0.7, 0.8, 1.0],
        }}
      >
        {/* SVG teardrop */}
        <svg viewBox="0 0 18 28" width="18" height="28" style={{ display: 'block' }}>
          <defs>
            <radialGradient id="dropGrad" cx="40%" cy="35%" r="60%">
              <stop offset="0%"   stopColor="#a0f0ff" stopOpacity="0.95" />
              <stop offset="60%"  stopColor="#00d4f5" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#0077aa" stopOpacity="0.7"  />
            </radialGradient>
          </defs>
          {/* Teardrop path */}
          <path
            d="M9 1 C9 1 1 12 1 18 C1 23.5 4.5 27 9 27 C13.5 27 17 23.5 17 18 C17 12 9 1 9 1 Z"
            fill="url(#dropGrad)"
            stroke="rgba(0,229,255,0.5)"
            strokeWidth="0.5"
          />
          {/* Inner specular highlight */}
          <ellipse cx="6.5" cy="12" rx="2" ry="4" fill="rgba(255,255,255,0.4)" transform="rotate(-15 6.5 12)" />
        </svg>
      </motion.div>

      {/* ── Impact ripples ── */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          style={{
            position: 'absolute',
            left: '50%',
            top:  '50%',
            translateX: '-50%',
            translateY: '-50%',
            border: '1.5px solid rgba(0,229,255,0.6)',
            borderRadius: '50%',
          }}
          initial={{ width: 0, height: 0, opacity: 0.8 }}
          animate={{ width: 200 + i * 80, height: 60 + i * 20, opacity: 0 }}
          transition={{
            duration: 0.8,
            delay: 0.85 + i * 0.1,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Splash particles */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2
        return (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: 'var(--cyan)',
              boxShadow: '0 0 8px var(--cyan)',
            }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * (40 + Math.random() * 30),
              y: Math.sin(angle) * (20 + Math.random() * 15) - 15,
              opacity: 0,
              scale: 0,
            }}
            transition={{ duration: 0.6, delay: 0.88, ease: 'easeOut' }}
          />
        )
      })}
    </div>
  )
}
