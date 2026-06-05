'use client'

import { motion } from 'framer-motion'
import Navbar from './Navbar'

const services = [
  {
    icon: '◈',
    title: 'Web Design',
    desc: 'Immersive interfaces that captivate',
    color: '#00e5ff',
  },
  {
    icon: '⬡',
    title: 'Software Dev',
    desc: 'Scalable, precision-engineered systems',
    color: '#0066ff',
  },
  {
    icon: '◉',
    title: 'App Design',
    desc: 'Fluid mobile experiences users love',
    color: '#00ffa3',
  },
  {
    icon: '◆',
    title: 'App Development',
    desc: 'Cross-platform apps, shipped fast',
    color: '#a855f7',
  },
]

const LETTER_STAGGER = 0.06
const velloxLetters  = 'VELLOX'.split('')

interface Props {
  visible: boolean
}

export default function UIOverlay({ visible }: Props) {
  return (
    <div className="fixed inset-0 pointer-events-none select-none" style={{ zIndex: 10 }}>

      {/* ── Next-level Navbar ──────────────────────────────────────── */}
      <Navbar visible={visible} />

      {/* ── Hero copy ───────────────────────────────────────────────── */}
      <div
        className="absolute"
        style={{ top: '50%', transform: 'translateY(-50%)', left: 48, right: 48 }}
      >
        {/* VELLOX letter-by-letter */}
        <div
          className="font-display flex gap-1 mb-4"
          style={{ fontSize: 'clamp(4rem, 11vw, 9rem)', fontWeight: 900, lineHeight: 1 }}
        >
          {velloxLetters.map((char, i) => (
            <motion.span
              key={i}
              className="text-water-gradient inline-block"
              initial={{ opacity: 0, y: 50, rotateX: -90 }}
              animate={visible ? { opacity: 1, y: 0, rotateX: 0 } : {}}
              transition={{
                duration: 0.7,
                delay: 0.15 + i * LETTER_STAGGER,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.65, ease: 'easeOut' }}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)',
            color: 'rgba(255,255,255,0.55)',
            fontWeight: 300,
            letterSpacing: '0.05em',
            marginBottom: 40,
          }}
        >
          Fluid Digital Experiences
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="flex gap-4 flex-wrap"
          style={{ pointerEvents: 'all' }}
        >
          <a
            href="#"
            data-hover
            className="glow-cyan"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#000',
              background: '#00e5ff',
              padding: '14px 40px',
              borderRadius: '2px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              transition: 'transform 0.2s',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)')}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.transform = 'translateY(0)')}
          >
            Dive In  →
          </a>
          <a
            href="#"
            data-hover
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem',
              fontWeight: 600,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#00e5ff',
              background: 'transparent',
              border: '1px solid rgba(0,229,255,0.3)',
              padding: '14px 40px',
              borderRadius: '2px',
              textDecoration: 'none',
              transition: 'border-color 0.2s, transform 0.2s',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.borderColor = '#00e5ff'
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,229,255,0.3)'
              ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
            }}
          >
            Our Work
          </a>
        </motion.div>
      </div>

      {/* ── Service cards (bottom) ───────────────────────────────────── */}
      <div
        className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 px-8 pb-10"
        style={{ pointerEvents: 'all' }}
      >
        {services.map((svc, i) => (
          <motion.a
            key={svc.title}
            href="#"
            data-hover
            className="glass-card flex-1"
            style={{
              maxWidth: 220,
              padding: '20px 20px',
              textDecoration: 'none',
              display: 'block',
              cursor: 'none',
            }}
            initial={{ opacity: 0, y: 40 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.95 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Icon */}
            <div
              style={{
                fontSize: '1.5rem',
                color: svc.color,
                textShadow: `0 0 16px ${svc.color}`,
                marginBottom: 10,
                lineHeight: 1,
              }}
            >
              {svc.icon}
            </div>

            <div
              className="font-display"
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#fff',
                letterSpacing: '0.08em',
                marginBottom: 6,
              }}
            >
              {svc.title}
            </div>

            <div
              className="font-body"
              style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5, fontWeight: 300 }}
            >
              {svc.desc}
            </div>

            {/* Hover accent line */}
            <div
              style={{
                marginTop: 12,
                height: 1,
                background: `linear-gradient(90deg, ${svc.color}, transparent)`,
                opacity: 0.4,
              }}
            />
          </motion.a>
        ))}
      </div>

      {/* Gradient vignette — bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{
          height: '45%',
          background: 'linear-gradient(0deg, rgba(0,5,15,0.9) 0%, transparent 100%)',
        }}
      />

      {/* Gradient vignette — top */}
      <div
        className="absolute top-0 left-0 right-0 pointer-events-none"
        style={{
          height: '30%',
          background: 'linear-gradient(180deg, rgba(0,5,15,0.7) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}
