'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useTransform,
} from 'framer-motion'

// ─────────────────────────────────────────────────────────────────────────────
// Data
// ─────────────────────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: 'Work',     href: '#work' },
  { label: 'Services', href: '#services', hasDropdown: true },
  { label: 'Studio',   href: '#studio' },
  { label: 'Contact',  href: '#contact' },
]

const SERVICES_MENU = [
  {
    icon: '◈', label: 'Web Design',
    desc: 'Award-level UI/UX for the modern web',
    color: '#00e5ff', sub: ['Landing Pages', 'Design Systems', 'Motion UI'],
  },
  {
    icon: '⬡', label: 'Software Dev',
    desc: 'Full-stack precision engineering',
    color: '#0066ff', sub: ['SaaS Platforms', 'API Architecture', 'DevOps'],
  },
  {
    icon: '◉', label: 'App Design',
    desc: 'Mobile experiences users love',
    color: '#00ffa3', sub: ['iOS & Android', 'Prototyping', 'UX Research'],
  },
  {
    icon: '◆', label: 'App Development',
    desc: 'Cross-platform — shipped fast',
    color: '#a855f7', sub: ['React Native', 'Flutter', 'Expo'],
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

/** Animated water-drop SVG logo mark */
function WaterDropLogo() {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'none' }}
      data-hover
    >
      {/* SVG droplet */}
      <motion.svg
        width="22" height="30" viewBox="0 0 22 30"
        animate={hovered ? { scale: [1, 1.15, 1], rotate: [0, -6, 6, 0] } : { scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <defs>
          <radialGradient id="lgLogo" cx="38%" cy="32%" r="65%">
            <stop offset="0%"   stopColor="#a0f0ff" />
            <stop offset="55%"  stopColor="#00c8ee" />
            <stop offset="100%" stopColor="#0044aa" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path
          d="M11,1 C11,1 1,13 1,19.5 C1,25.3 5.5,29 11,29 C16.5,29 21,25.3 21,19.5 C21,13 11,1 11,1 Z"
          fill="url(#lgLogo)"
          filter="url(#glow)"
        />
        <ellipse cx="8" cy="13" rx="2.2" ry="4.5" fill="rgba(255,255,255,0.38)" transform="rotate(-18 8 13)" />
        {/* animated inner ripple */}
        {hovered && (
          <motion.circle
            cx="11" cy="20" r="0" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" fill="none"
            animate={{ r: [0, 7], opacity: [0.6, 0] }}
            transition={{ duration: 0.5, repeat: 1 }}
          />
        )}
      </motion.svg>

      {/* Wordmark */}
      <div style={{ lineHeight: 1 }}>
        <div
          className="font-display text-water-gradient"
          style={{ fontSize: '0.9rem', fontWeight: 900, letterSpacing: '0.28em' }}
        >
          VELLOX
        </div>
        <div
          style={{
            fontSize: '0.42rem',
            color: 'rgba(255,255,255,0.35)',
            letterSpacing: '0.35em',
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            marginTop: 2,
          }}
        >
          Digital Studio
        </div>
      </div>
    </div>
  )
}

/** Individual nav link with sliding pill background */
function NavLink({
  item,
  isHovered,
  onEnter,
  onLeave,
  onDropdownToggle,
}: {
  item: typeof NAV_LINKS[number]
  isHovered: boolean
  onEnter: () => void
  onLeave: () => void
  onDropdownToggle?: () => void
}) {
  return (
    <div style={{ position: 'relative' }}>
      <motion.a
        href={item.href}
        data-hover
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onClick={item.hasDropdown ? (e) => { e.preventDefault(); onDropdownToggle?.() } : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '8px 14px',
          textDecoration: 'none',
          position: 'relative',
          borderRadius: 6,
          zIndex: 1,
          fontFamily: 'var(--font-display)',
          fontSize: '0.6rem',
          fontWeight: 600,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: isHovered ? '#fff' : 'rgba(255,255,255,0.45)',
          transition: 'color 0.2s',
        }}
      >
        {/* Liquid pill background */}
        {isHovered && (
          <motion.span
            layoutId="nav-pill"
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 6,
              background: 'rgba(0,229,255,0.08)',
              border: '1px solid rgba(0,229,255,0.18)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
          />
        )}

        <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>

        {/* Dropdown chevron */}
        {item.hasDropdown && (
          <motion.span
            style={{ position: 'relative', zIndex: 1, fontSize: '0.55rem', opacity: 0.6 }}
            animate={{ rotate: isHovered ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            ▾
          </motion.span>
        )}
      </motion.a>
    </div>
  )
}

/** Services mega dropdown */
function ServicesDropdown({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.97 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onMouseLeave={onClose}
      style={{
        position: 'absolute',
        top: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginTop: 8,
        width: 720,
        background: 'rgba(2,8,20,0.94)',
        backdropFilter: 'blur(32px)',
        WebkitBackdropFilter: 'blur(32px)',
        border: '1px solid rgba(0,229,255,0.12)',
        borderRadius: 14,
        padding: '28px',
        zIndex: 200,
        boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,255,0.06)',
        display: 'grid',
        gridTemplateColumns: 'repeat(4,1fr)',
        gap: 12,
      }}
    >
      {/* Top accent line */}
      <div style={{
        position: 'absolute', top: 0, left: '10%', right: '10%', height: 1,
        background: 'linear-gradient(90deg, transparent, #00e5ff, #0066ff, transparent)',
        opacity: 0.5,
      }} />

      {SERVICES_MENU.map((svc, i) => (
        <motion.a
          key={svc.label}
          href="#"
          data-hover
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.3, ease: 'easeOut' }}
          style={{
            padding: '18px 16px',
            borderRadius: 10,
            border: '1px solid rgba(255,255,255,0.05)',
            background: 'rgba(255,255,255,0.02)',
            textDecoration: 'none',
            display: 'block',
            transition: 'background 0.2s, border-color 0.2s, transform 0.2s',
            cursor: 'none',
          }}
          whileHover={{
            background: 'rgba(255,255,255,0.04)',
            borderColor: `${svc.color}33`,
            y: -3,
          }}
        >
          {/* Icon */}
          <div style={{
            fontSize: '1.4rem',
            color: svc.color,
            textShadow: `0 0 16px ${svc.color}`,
            marginBottom: 10,
            lineHeight: 1,
          }}>
            {svc.icon}
          </div>

          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.68rem',
            fontWeight: 700,
            color: '#fff',
            letterSpacing: '0.06em',
            marginBottom: 6,
          }}>
            {svc.label}
          </div>

          <div style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.75rem',
            color: 'rgba(255,255,255,0.38)',
            lineHeight: 1.5,
            marginBottom: 12,
            fontWeight: 300,
          }}>
            {svc.desc}
          </div>

          {/* Sub-links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {svc.sub.map((s) => (
              <div key={s} style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.5rem',
                color: svc.color,
                opacity: 0.6,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}>
                · {s}
              </div>
            ))}
          </div>

          {/* Bottom accent */}
          <div style={{
            marginTop: 14, height: 1,
            background: `linear-gradient(90deg, ${svc.color}, transparent)`,
            opacity: 0.3,
          }} />
        </motion.a>
      ))}

      {/* Footer row */}
      <div style={{
        gridColumn: '1 / -1',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        paddingTop: 16,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.55rem',
          color: 'rgba(255,255,255,0.25)',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
        }}>
          All services available Q3 2026
        </span>
        <a href="#contact" style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.55rem',
          color: '#00e5ff',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }} data-hover>
          View all services →
        </a>
      </div>
    </motion.div>
  )
}

/** Magnetic CTA button — follows cursor within bounds */
function MagneticCTA() {
  const ref       = useRef<HTMLAnchorElement>(null)
  const x         = useMotionValue(0)
  const y         = useMotionValue(0)
  const rotateX   = useTransform(y, [-20, 20], [6, -6])
  const rotateY   = useTransform(x, [-20, 20], [-6, 6])

  const handleMouse = useCallback((e: React.MouseEvent) => {
    const rect   = ref.current?.getBoundingClientRect()
    if (!rect) return
    const cx = rect.left + rect.width  / 2
    const cy = rect.top  + rect.height / 2
    x.set((e.clientX - cx) * 0.45)
    y.set((e.clientY - cy) * 0.45)
  }, [x, y])

  const handleLeave = useCallback(() => {
    x.set(0); y.set(0)
  }, [x, y])

  return (
    <motion.a
      ref={ref}
      href="#contact"
      data-hover
      onMouseMove={handleMouse}
      onMouseLeave={handleLeave}
      style={{
        x, y,
        rotateX, rotateY,
        perspective: 600,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '10px 26px',
        borderRadius: 4,
        textDecoration: 'none',
        fontFamily: 'var(--font-display)',
        fontSize: '0.6rem',
        fontWeight: 700,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        position: 'relative',
        overflow: 'hidden',
        color: '#000',
        transformStyle: 'preserve-3d',
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
    >
      {/* Gradient background */}
      <motion.span
        style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, #00e5ff 0%, #0099cc 60%, #00ffa3 100%)',
          backgroundSize: '200% 200%',
        }}
        animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />
      {/* Shimmer sweep */}
      <motion.span
        style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 50%, transparent 100%)',
          translateX: '-100%',
        }}
        whileHover={{ translateX: '100%' }}
        transition={{ duration: 0.55 }}
      />
      <span style={{ position: 'relative', zIndex: 1 }}>Start Project</span>
      <span style={{ position: 'relative', zIndex: 1, fontSize: '0.8rem' }}>→</span>
    </motion.a>
  )
}

/** Pulsing availability status badge */
function StatusBadge() {
  return (
    <motion.div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 7,
        padding: '6px 14px',
        borderRadius: 20,
        background: 'rgba(0,255,163,0.06)',
        border: '1px solid rgba(0,255,163,0.18)',
        cursor: 'default',
      }}
    >
      {/* Pulsing dot */}
      <div style={{ position: 'relative', width: 7, height: 7 }}>
        <motion.div
          style={{
            position: 'absolute', inset: 0,
            background: '#00ffa3',
            borderRadius: '50%',
          }}
          animate={{ scale: [1, 1.8, 1], opacity: [1, 0, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div style={{
          position: 'absolute', inset: '1px',
          background: '#00ffa3',
          borderRadius: '50%',
        }} />
      </div>
      <span style={{
        fontFamily: 'var(--font-display)',
        fontSize: '0.5rem',
        color: '#00ffa3',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        fontWeight: 600,
        whiteSpace: 'nowrap',
      }}>
        Available
      </span>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Navbar
// ─────────────────────────────────────────────────────────────────────────────
interface NavbarProps {
  visible: boolean
}

export default function Navbar({ visible }: NavbarProps) {
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  // Scroll progress bar
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={visible ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 100,
        pointerEvents: visible ? 'all' : 'none',
      }}
    >
      {/* ── Scroll progress bar (1 px gradient line) ── */}
      <motion.div
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: 2,
          background: 'linear-gradient(90deg, #00e5ff, #0066ff, #00ffa3, #a855f7)',
          scaleX,
          transformOrigin: '0%',
          zIndex: 110,
        }}
      />

      {/* ── Nav background (glass morphism on scroll) ── */}
      <motion.div
        animate={{
          backgroundColor: scrolled ? 'rgba(1,5,18,0.88)' : 'rgba(0,0,0,0)',
          borderBottomColor: scrolled ? 'rgba(0,229,255,0.08)' : 'rgba(0,0,0,0)',
          backdropFilter: scrolled ? 'blur(24px)' : 'blur(0px)',
        }}
        transition={{ duration: 0.4 }}
        style={{
          borderBottom: '1px solid transparent',
          padding: '16px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        {/* ── Logo ── */}
        <WaterDropLogo />

        {/* ── Center links ── */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            position: 'relative',
          }}
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              item={item}
              isHovered={hoveredLink === item.label}
              onEnter={() => setHoveredLink(item.label)}
              onLeave={() => setHoveredLink(null)}
              onDropdownToggle={() => setDropdownOpen((p) => !p)}
            />
          ))}

          {/* Services dropdown */}
          <AnimatePresence>
            {dropdownOpen && (
              <ServicesDropdown onClose={() => setDropdownOpen(false)} />
            )}
          </AnimatePresence>
        </nav>

        {/* ── Right side ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Stagger entrance for right items */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={visible ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.4, duration: 0.6 }}
            style={{ display: 'flex', alignItems: 'center', gap: 16 }}
          >
            <StatusBadge />
            <MagneticCTA />
          </motion.div>

          {/* Mobile hamburger */}
          <motion.button
            data-hover
            onClick={() => setMenuOpen((p) => !p)}
            style={{
              display: 'none', // TODO: show with media query
              background: 'none',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 6,
              padding: '8px 10px',
              cursor: 'none',
              flexDirection: 'column',
              gap: 5,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                animate={menuOpen ? {
                  rotate: i === 0 ? 45 : i === 2 ? -45 : 0,
                  y: i === 0 ? 7 : i === 2 ? -7 : 0,
                  opacity: i === 1 ? 0 : 1,
                } : { rotate: 0, y: 0, opacity: 1 }}
                style={{
                  display: 'block',
                  width: 20, height: 1.5,
                  background: 'rgba(255,255,255,0.6)',
                  borderRadius: 2,
                  transformOrigin: 'center',
                }}
              />
            ))}
          </motion.button>
        </div>
      </motion.div>

      {/* ── Staggered entrance underline accent ── */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={visible ? { scaleX: 1 } : {}}
        transition={{ delay: 0.6, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{
          height: 1,
          background: 'linear-gradient(90deg, transparent 0%, rgba(0,229,255,0.25) 30%, rgba(0,102,255,0.2) 70%, transparent 100%)',
          transformOrigin: 'left',
          opacity: scrolled ? 0 : 1,
          transition: 'opacity 0.4s',
        }}
      />
    </motion.header>
  )
}
