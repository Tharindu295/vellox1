'use client'

import { useState, useEffect } from 'react'

export default function SplashScreen({ onOpen }: { onOpen: () => void }) {
  const [exiting, setExiting] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Small delay so the logo entrance animation plays
    const t = setTimeout(() => setMounted(true), 100)
    return () => clearTimeout(t)
  }, [])

  const handleOpen = () => {
    setExiting(true)
    setTimeout(onOpen, 900)
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        transition: exiting ? 'opacity 0.7s ease, transform 0.9s cubic-bezier(0.76,0,0.24,1)' : 'none',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translateY(-100%)' : 'translateY(0)',
      }}
    >
      {/* ── Center content ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '48px',
          position: 'relative',
          zIndex: 2,
          // Entrance animation
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center' }}>
          {/* Thin line above */}
          <div
            style={{
              width: mounted ? '120px' : '0px',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, #000, transparent)',
              margin: '0 auto 24px',
              transition: 'width 1s ease 0.5s',
            }}
          />

          <div
            style={{
              fontFamily: "'Orbitron', monospace",
              fontWeight: 900,
              fontSize: 'clamp(3rem, 8vw, 6rem)',
              letterSpacing: '0.3em',
              color: '#000000',
              lineHeight: 1,
              userSelect: 'none',
              // Subtle shadow for depth
              textShadow: '0 2px 40px rgba(0,0,0,0.08)',
            }}
          >
            VELLOX
          </div>

          {/* Tagline */}
          <div
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: '0.55rem',
              color: '#999999',
              letterSpacing: '0.45em',
              textTransform: 'uppercase',
              marginTop: '14px',
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.8s ease 0.9s',
            }}
          >
            Precision Digital Engineering
          </div>

          {/* Thin line below */}
          <div
            style={{
              width: mounted ? '120px' : '0px',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, #000, transparent)',
              margin: '24px auto 0',
              transition: 'width 1s ease 0.5s',
            }}
          />
        </div>

        {/* Open button */}
        <button
          id="splash-open-btn"
          onClick={handleOpen}
          style={{
            fontFamily: "'Orbitron', monospace",
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: '#ffffff',
            background: '#000000',
            border: 'none',
            padding: '16px 56px',
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
            transition: 'transform 0.2s, box-shadow 0.2s',
            opacity: mounted ? 1 : 0,
            // Delayed entrance
            transitionDelay: mounted ? '0s' : '1.2s',
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget
            btn.style.transform = 'translateY(-3px)'
            btn.style.boxShadow = '0 12px 40px rgba(0,0,0,0.25)'
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget
            btn.style.transform = 'translateY(0)'
            btn.style.boxShadow = 'none'
          }}
        >
          {/* Shimmer sweep on hover */}
          <span
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
              transform: 'translateX(-100%)',
              transition: 'transform 0.5s',
            }}
            className="btn-sweep"
          />
          <span style={{ position: 'relative', zIndex: 1 }}>Open</span>
        </button>
      </div>

      {/* ── Water wave (bottom, black) ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '240px',
          overflow: 'hidden',
          zIndex: 1,
        }}
      >
        {/* Wave layers — multiple SVGs at different speeds and opacities */}
        <WaveLayer speed={12} opacity={1.0} yOffset={30} color="#000000" />
        <WaveLayer speed={9} opacity={0.4} yOffset={50} color="#111111" />
        <WaveLayer speed={15} opacity={0.2} yOffset={70} color="#222222" reverse />
      </div>

      {/* Subtle top wave (inverted, very faint) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '60px',
          overflow: 'hidden',
          zIndex: 1,
          transform: 'rotate(180deg)',
          opacity: 0.06,
        }}
      >
        <WaveLayer speed={14} opacity={1} yOffset={0} color="#000000" />
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');

        @keyframes wave-move {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes wave-move-reverse {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }

        #splash-open-btn:hover .btn-sweep {
          transform: translateX(100%) !important;
        }
      `}</style>
    </div>
  )
}

// Individual animated wave layer using SVG path
function WaveLayer({
  speed,
  opacity,
  yOffset,
  color,
  reverse = false,
}: {
  speed: number
  opacity: number
  yOffset: number
  color: string
  reverse?: boolean
}) {
  // A natural wave path that tiles seamlessly
  const path = `M0,${80 - yOffset} 
    C120,${50 - yOffset} 200,${110 - yOffset} 360,${75 - yOffset} 
    C520,${40 - yOffset} 620,${110 - yOffset} 720,${70 - yOffset}
    C840,${30 - yOffset} 920,${100 - yOffset} 1080,${65 - yOffset}
    C1220,${30 - yOffset} 1320,${95 - yOffset} 1440,${60 - yOffset}
    L1440,200 L0,200 Z`

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '200%',
        height: '200px',
        opacity,
        animation: `${reverse ? 'wave-move-reverse' : 'wave-move'} ${speed}s linear infinite`,
      }}
    >
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        style={{ width: '50%', height: '100%', display: 'inline-block' }}
      >
        <path d={path} fill={color} />
      </svg>
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        style={{ width: '50%', height: '100%', display: 'inline-block' }}
      >
        <path d={path} fill={color} />
      </svg>
    </div>
  )
}
