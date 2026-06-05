'use client'

import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  visible: boolean
  onOpen: () => void
}

export default function OpenScreen({ visible, onOpen }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="open-screen"
          className="fixed inset-0 flex flex-col items-center justify-center"
          style={{ background: '#ffffff', zIndex: 80 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          {/* Background grid */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              backgroundImage: `
                linear-gradient(rgba(0, 180, 204, 0.06) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 180, 204, 0.06) 1px, transparent 1px)
              `,
              backgroundSize: '60px 60px',
            }}
          />

          {/* Glow orbs in background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div
              className="absolute rounded-full"
              style={{
                width: 400, height: 400,
                left: '50%', top: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle, rgba(0,229,255,0.1) 0%, transparent 70%)',
                animation: 'pulse-glow 4s ease-in-out infinite',
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: 200, height: 200,
                left: '30%', top: '30%',
                background: 'radial-gradient(circle, rgba(68,0,255,0.06) 0%, transparent 70%)',
                animation: 'pulse-glow 5s ease-in-out infinite 1s',
              }}
            />
            <div
              className="absolute rounded-full"
              style={{
                width: 250, height: 250,
                right: '25%', bottom: '30%',
                background: 'radial-gradient(circle, rgba(0,255,163,0.08) 0%, transparent 70%)',
                animation: 'pulse-glow 6s ease-in-out infinite 2s',
              }}
            />
          </div>

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="font-display text-water-gradient mb-2 select-none"
            style={{ fontSize: 'clamp(1rem, 3vw, 1.4rem)', letterSpacing: '0.5em', fontWeight: 700 }}
          >
            VELLOX
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.7rem',
              color: 'rgba(15,23,42,0.5)',
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              marginBottom: 72,
            }}
          >
            Fluid Digital Experiences
          </motion.div>

          {/* Open button */}
          <motion.button
            id="open-btn"
            data-hover
            className="open-btn"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.9, ease: 'easeOut' }}
            onClick={onOpen}
          >
            Open
          </motion.button>

          {/* Scroll hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            transition={{ duration: 1, delay: 2 }}
            className="absolute bottom-10 font-display"
            style={{ fontSize: '0.5rem', letterSpacing: '0.3em', color: 'rgba(15,23,42,0.45)', textTransform: 'uppercase' }}
          >
            Click to enter
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
