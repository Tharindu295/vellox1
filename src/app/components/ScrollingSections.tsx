'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'

// ─── Data ──────────────────────────────────────────────────────────────────
const SERVICES = [
  {
    num: '01', icon: '◈', color: '#00e5ff',
    title: 'Web Design',
    tagline: 'Interfaces that move people',
    desc:
      'We craft pixel-perfect, emotionally resonant digital experiences that push the boundaries of what the web can feel like. Every interaction is intentional, every animation purposeful.',
    features: [
      'Bespoke UI/UX & Design Systems',
      'WebGL & Three.js 3D Interfaces',
      'Motion Design & Micro-animations',
      'Responsive, Accessible Layouts',
      'Figma → Production Handoff',
    ],
  },
  {
    num: '02', icon: '⬡', color: '#0066ff',
    title: 'Software Development',
    tagline: 'Engineering without compromise',
    desc:
      'From architecting scalable back-ends to building real-time collaborative tools, we write code that is clean, tested, and built to last. Performance and maintainability are non-negotiable.',
    features: [
      'Full-Stack Next.js / Node.js',
      'REST & GraphQL API Architecture',
      'PostgreSQL, Redis, Supabase',
      'CI/CD, Docker, AWS / Vercel',
      'Code Reviews & Tech Strategy',
    ],
  },
  {
    num: '03', icon: '◉', color: '#00ffa3',
    title: 'App Design',
    tagline: 'Mobile UX that earns loyalty',
    desc:
      'We design iOS and Android experiences that users return to. Deep UX research, fluid gesture systems, and careful attention to platform conventions combine into apps that feel native and inevitable.',
    features: [
      'iOS & Android UI Guidelines',
      'Prototype & User Testing',
      'Gesture & Haptic Interaction',
      'Design Token Systems',
      'App Store Asset Production',
    ],
  },
  {
    num: '04', icon: '◆', color: '#a855f7',
    title: 'App Development',
    tagline: 'Ship fast, scale further',
    desc:
      'We turn your app design into a living product using React Native and Expo. Shared codebases mean both platforms get first-class treatment, and our DevOps practices keep releases smooth.',
    features: [
      'React Native & Expo',
      'Offline-first Architecture',
      'Push Notifications & Auth',
      'App Store & Play Store Submission',
      'Performance Profiling & Optimisation',
    ],
  },
]

const STATS = [
  { value: 60,  suffix: '+', label: 'Projects Shipped' },
  { value: 5,   suffix: 'yr', label: 'In the Industry' },
  { value: 100, suffix: '%', label: 'Client Retention' },
  { value: 24,  suffix: 'h', label: 'Support Response' },
]

const STACK = [
  { name: 'Next.js',   symbol: '▲' },
  { name: 'React',     symbol: '⚛' },
  { name: 'Three.js',  symbol: '⬡' },
  { name: 'TypeScript',symbol: 'TS' },
  { name: 'Node.js',   symbol: '⬢' },
  { name: 'AWS',       symbol: '☁' },
  { name: 'Figma',     symbol: '◈' },
  { name: 'Framer',    symbol: '◉' },
]

const TESTIMONIALS = [
  {
    quote:
      '"Vellox didn\'t just build our platform — they redefined what we thought was possible. The WebGL interface they shipped stopped investors mid-demo. Genuinely world-class work."',
    stars: 5,
    name: 'Sarah Chen',
    role: 'CTO',
    company: 'Nexus AI',
    initials: 'SC',
    color: '#00e5ff',
  },
  {
    quote:
      '"We had a tight 8-week deadline and a complex product. Vellox delivered on time with zero corners cut. The codebase they handed over is the cleanest I\'ve ever inherited."',
    stars: 5,
    name: 'Marcus Weber',
    role: 'Founder',
    company: 'VertiFlow',
    initials: 'MW',
    color: '#00ffa3',
  },
  {
    quote:
      '"Our app went from concept to App Store in 11 weeks. The attention to micro-interactions and performance detail was something I\'ve only seen at companies 10× their size."',
    stars: 5,
    name: 'Priya Sharma',
    role: 'Head of Product',
    company: 'Luminos',
    initials: 'PS',
    color: '#a855f7',
  },
]

const FOOTER_COLS = [
  {
    heading: 'Services',
    links: ['Web Design', 'Software Development', 'App Design', 'App Development', 'Strategy & Consulting'],
  },
  {
    heading: 'Company',
    links: ['About Us', 'Our Work', 'Process', 'Careers', 'Blog'],
  },
  {
    heading: 'Connect',
    links: ['hello@vellox.studio', 'Twitter / X', 'LinkedIn', 'GitHub', 'Dribbble'],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 10,
      fontFamily: 'var(--font-display)',
      fontSize: '0.55rem', letterSpacing: '0.3em', textTransform: 'uppercase',
      color: '#0066ff', marginBottom: 24,
    }}>
      <span style={{ width: 24, height: 1, background: '#0066ff', display: 'inline-block' }} />
      {children}
    </div>
  )
}

function SectionHeading({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div style={{ marginBottom: sub ? 16 : 64 }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(2.2rem, 5vw, 4rem)',
        fontWeight: 900, lineHeight: 1.05, color: '#0f172a',
        letterSpacing: '-0.01em', margin: 0,
      }}>
        {children}
      </h2>
      {sub && (
        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: 'clamp(1rem, 2vw, 1.2rem)',
          color: '#475569',
          fontWeight: 300, marginTop: 16, marginBottom: 60,
        }}>
          {sub}
        </p>
      )}
    </div>
  )
}

/** Counting stat number — animates when in view */
function StatCounter({ value, suffix }: { value: number; suffix: string }) {
  const ref      = useRef<HTMLSpanElement>(null)
  const inView   = useInView(ref, { once: true, margin: '-60px' })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start   = 0
    const dur   = 1800
    const step  = 16
    const inc   = value / (dur / step)
    const t = setInterval(() => {
      start += inc
      if (start >= value) { setCount(value); clearInterval(t) }
      else setCount(Math.floor(start))
    }, step)
    return () => clearInterval(t)
  }, [inView, value])

  return (
    <span ref={ref}>
      {count}{suffix}
    </span>
  )
}

const fadeUp = {
  hidden:  { opacity: 0, y: 36 },
  visible: { opacity: 1, y: 0 },
}

// ─── Services ─────────────────────────────────────────────────────────────
function ServicesSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      id="services"
      ref={ref}
      style={{
        background: 'linear-gradient(180deg, #ffffff 0%, #fafafa 100%)',
        padding: 'clamp(80px, 10vw, 140px) clamp(24px, 7vw, 96px)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.04,
        backgroundImage:
          'linear-gradient(rgba(0,229,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,1) 1px, transparent 1px)',
        backgroundSize: '72px 72px',
        pointerEvents: 'none',
      }} />

      {/* Top separator */}
      <div style={{
        position: 'absolute', top: 0, left: '8%', right: '8%', height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(0,229,255,0.3), transparent)',
      }} />

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        transition={{ duration: 0.7 }}
      >
        <SectionLabel>What We Do</SectionLabel>
        <SectionHeading sub="Every project starts with a deep question: what does this need to feel like?">
          Our Services
        </SectionHeading>
      </motion.div>

      {/* Services grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 20,
      }}>
        {SERVICES.map((svc, i) => (
          <motion.div
            key={svc.num}
            variants={fadeUp}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }}
            style={{
              background: 'rgba(15,23,42,0.02)',
              border: '1px solid rgba(15,23,42,0.06)',
              borderRadius: 16,
              padding: '36px 32px',
              position: 'relative',
              overflow: 'hidden',
              transition: 'border-color 0.3s, background 0.3s, transform 0.3s, box-shadow 0.3s',
              cursor: 'default',
            }}
            whileHover={{
              borderColor: `${svc.color}44`,
              background: 'rgba(0, 180, 204, 0.02)',
              y: -6,
              boxShadow: `0 30px 60px rgba(15,23,42,0.06), 0 0 30px ${svc.color}0a`,
            }}
          >
            {/* Number watermark */}
            <div style={{
              position: 'absolute', top: 24, right: 28,
              fontFamily: 'var(--font-display)',
              fontSize: '5rem', fontWeight: 900,
              color: svc.color, opacity: 0.08, lineHeight: 1,
              userSelect: 'none',
            }}>
              {svc.num}
            </div>

            {/* Icon */}
            <div style={{
              fontSize: '2rem', color: svc.color,
              textShadow: `0 0 20px ${svc.color}66`,
              marginBottom: 20, lineHeight: 1,
            }}>
              {svc.icon}
            </div>

            {/* Title */}
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.1rem', fontWeight: 700,
              color: '#0f172a', letterSpacing: '0.04em',
              marginBottom: 6,
            }}>
              {svc.title}
            </div>

            {/* Tagline */}
            <div style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.8rem', color: svc.color, opacity: 0.85,
              marginBottom: 18, fontStyle: 'italic', fontWeight: 300,
            }}>
              {svc.tagline}
            </div>

            {/* Description */}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.9rem',
              color: '#475569',
              lineHeight: 1.7, fontWeight: 300,
              marginBottom: 24,
            }}>
              {svc.desc}
            </p>

            {/* Features */}
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 9 }}>
              {svc.features.map((f) => (
                <li key={f} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.82rem', color: '#334155',
                }}>
                  <span style={{ color: svc.color, fontSize: '0.6rem', flexShrink: 0 }}>◆</span>
                  {f}
                </li>
              ))}
            </ul>

            {/* Bottom accent */}
            <div style={{
              marginTop: 28, height: 1,
              background: `linear-gradient(90deg, ${svc.color}, transparent)`,
              opacity: 0.3,
            }} />

            {/* CTA */}
            <a
              href="#contact"
              data-hover
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                marginTop: 20,
                fontFamily: 'var(--font-display)',
                fontSize: '0.58rem', fontWeight: 700,
                letterSpacing: '0.2em', textTransform: 'uppercase',
                color: svc.color, textDecoration: 'none',
                opacity: 0.8, transition: 'opacity 0.2s',
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = '1')}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = '0.8')}
            >
              Start this project →
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ─── About ────────────────────────────────────────────────────────────────
function AboutSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      id="about"
      ref={ref}
      style={{
        background: 'linear-gradient(180deg, #fafafa 0%, #f3f4f6 100%)',
        padding: 'clamp(80px, 10vw, 140px) clamp(24px, 7vw, 96px)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow orb */}
      <div style={{
        position: 'absolute', right: '-5%', top: '10%',
        width: 600, height: 600,
        background: 'radial-gradient(circle, rgba(0,102,255,0.03) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: 80, alignItems: 'start',
      }}>
        {/* Left — text */}
        <motion.div
          variants={fadeUp} initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          transition={{ duration: 0.7 }}
        >
          <SectionLabel>Our Story</SectionLabel>
          <SectionHeading>
            Built by obsessives,<br />
            <span style={{ background: 'linear-gradient(135deg, #0055ff, #0099ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              for the ambitious.
            </span>
          </SectionHeading>

          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
            color: '#334155',
            lineHeight: 1.85, fontWeight: 300,
            marginBottom: 24,
          }}>
            Vellox was founded on a single belief: that digital products should feel as extraordinary as the ideas they represent. We are a small team of engineers, designers, and storytellers who refuse to ship anything ordinary.
          </p>

          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(1rem, 1.5vw, 1.15rem)',
            color: '#334155',
            lineHeight: 1.85, fontWeight: 300,
            marginBottom: 48,
          }}>
            Every pixel, every line of code, and every micro-interaction is scrutinised to ensure your product doesn't just work — it moves people. That's what we mean by fluid digital experiences.
          </p>

          <a
            href="#contact"
            data-hover
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 12,
              fontFamily: 'var(--font-display)',
              fontSize: '0.65rem', fontWeight: 700,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              color: '#0055ff', textDecoration: 'none',
              padding: '14px 36px',
              border: '1px solid rgba(0, 85, 255, 0.4)',
              borderRadius: 4,
              transition: 'border-color 0.2s, box-shadow 0.2s, color 0.2s, background-color 0.2s',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement
              el.style.borderColor = '#0055ff'
              el.style.backgroundColor = 'rgba(0, 85, 255, 0.05)'
              el.style.boxShadow = '0 0 30px rgba(0,85,255,0.1)'
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement
              el.style.borderColor = 'rgba(0, 85, 255, 0.4)'
              el.style.backgroundColor = 'transparent'
              el.style.boxShadow = 'none'
            }}
          >
            Work with us →
          </a>
        </motion.div>

        {/* Right — stats + stack */}
        <motion.div
          variants={fadeUp} initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          {/* Stats grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: 16, marginBottom: 48,
          }}>
            {STATS.map((stat) => (
              <div
                key={stat.label}
                style={{
                  background: 'rgba(15,23,42,0.02)',
                  border: '1px solid rgba(15,23,42,0.06)',
                  borderRadius: 12, padding: '28px 24px',
                  transition: 'border-color 0.3s',
                }}
                onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,102,255,0.25)')}
                onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = 'rgba(15,23,42,0.06)')}
              >
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 4vw, 2.8rem)',
                  fontWeight: 900, lineHeight: 1,
                  background: 'linear-gradient(135deg, #0055ff, #0099ff)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  marginBottom: 8,
                }}>
                  <StatCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.85rem', color: '#475569', fontWeight: 300,
                }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Tech stack */}
          <div style={{ marginBottom: 12 }}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.55rem', letterSpacing: '0.3em', textTransform: 'uppercase',
              color: '#64748b', marginBottom: 20,
            }}>
              Technology Stack
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {STACK.map((s) => (
                <div
                  key={s.name}
                  data-hover
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 16px',
                    background: 'rgba(15,23,42,0.02)',
                    border: '1px solid rgba(15,23,42,0.06)',
                    borderRadius: 6,
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.6rem', letterSpacing: '0.1em',
                    color: '#475569',
                    transition: 'border-color 0.2s, color 0.2s, background-color 0.2s',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.borderColor = 'rgba(0,102,255,0.3)'
                    el.style.backgroundColor = 'rgba(0,102,255,0.04)'
                    el.style.color = '#0055ff'
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLElement
                    el.style.borderColor = 'rgba(15,23,42,0.06)'
                    el.style.backgroundColor = 'rgba(15,23,42,0.02)'
                    el.style.color = '#475569'
                  }}
                >
                  <span style={{ fontSize: '0.8rem' }}>{s.symbol}</span>
                  {s.name}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ─── Testimonials ─────────────────────────────────────────────────────────
function TestimonialsSection() {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section
      id="testimonials"
      ref={ref}
      style={{
        background: 'linear-gradient(180deg, #f3f4f6 0%, #ffffff 100%)',
        padding: 'clamp(80px, 10vw, 140px) clamp(24px, 7vw, 96px)',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Left glow */}
      <div style={{
        position: 'absolute', left: '-8%', bottom: '10%',
        width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(0,255,163,0.02) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      <div style={{ textAlign: 'center', marginBottom: 64 }}>
        <motion.div
          variants={fadeUp} initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          transition={{ duration: 0.7 }}
        >
          <SectionLabel>Client Words</SectionLabel>
          <SectionHeading sub="We measure success by the success of the companies we work with.">
            What People Say
          </SectionHeading>
        </motion.div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 24,
      }}>
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            variants={fadeUp} initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.12 }}
            style={{
              background: 'rgba(15,23,42,0.02)',
              border: '1px solid rgba(15,23,42,0.06)',
              borderRadius: 16, padding: '36px 32px',
              display: 'flex', flexDirection: 'column',
              transition: 'border-color 0.3s, box-shadow 0.3s, transform 0.3s',
              cursor: 'default',
            }}
            whileHover={{
              borderColor: `${t.color}44`,
              y: -6,
              boxShadow: `0 30px 60px rgba(15,23,42,0.06), 0 0 30px ${t.color}0a`,
            }}
          >
            {/* Stars */}
            <div style={{ color: '#fbbf24', fontSize: '0.9rem', marginBottom: 20, letterSpacing: 3 }}>
              {'★'.repeat(t.stars)}
            </div>

            {/* Quote */}
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(0.9rem, 1.3vw, 1rem)',
              color: '#334155',
              lineHeight: 1.8, fontWeight: 300,
              flex: 1, marginBottom: 32,
              fontStyle: 'italic',
            }}>
              {t.quote}
            </p>

            {/* Separator */}
            <div style={{
              height: 1, marginBottom: 24,
              background: `linear-gradient(90deg, ${t.color}40, transparent)`,
            }} />

            {/* Author */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {/* Avatar */}
              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: `linear-gradient(135deg, ${t.color}22, ${t.color}08)`,
                border: `1px solid ${t.color}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: '0.65rem', fontWeight: 700, color: t.color,
                flexShrink: 0,
              }}>
                {t.initials}
              </div>
              <div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.75rem', fontWeight: 700,
                  color: '#0f172a', letterSpacing: '0.05em',
                }}>
                  {t.name}
                </div>
                <div style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.75rem', color: '#64748b',
                  fontWeight: 300,
                }}>
                  {t.role} · {t.company}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA below testimonials */}
      <motion.div
        variants={fadeUp} initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        transition={{ duration: 0.7, delay: 0.5 }}
        style={{ textAlign: 'center', marginTop: 72 }}
      >
        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '1.1rem', color: '#475569',
          marginBottom: 32, fontWeight: 300,
        }}>
          Ready to become our next success story?
        </p>
        <a
          href="#contact"
          data-hover
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 10,
            fontFamily: 'var(--font-display)',
            fontSize: '0.7rem', fontWeight: 700,
            letterSpacing: '0.2em', textTransform: 'uppercase',
            color: '#fff',
            background: 'linear-gradient(135deg, #0055ff, #0099ff)',
            padding: '16px 48px', borderRadius: 4,
            textDecoration: 'none',
            boxShadow: '0 10px 30px rgba(0,85,255,0.25)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = 'translateY(-3px)'
            el.style.boxShadow = '0 15px 40px rgba(0,85,255,0.35)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = 'translateY(0)'
            el.style.boxShadow = '0 10px 30px rgba(0,85,255,0.25)'
          }}
        >
          Start Your Project →
        </a>
      </motion.div>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────
function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer
      id="contact"
      style={{
        background: '#ffffff',
        padding: 'clamp(60px, 8vw, 100px) clamp(24px, 7vw, 96px) 0',
        position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Top separator */}
      <div style={{
        position: 'absolute', top: 0, left: '5%', right: '5%', height: 1,
        background: 'linear-gradient(90deg, transparent, rgba(0, 102, 255, 0.15), rgba(0, 180, 204, 0.15), transparent)',
      }} />

      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr repeat(3, 1fr)',
        gap: 48,
        paddingBottom: 60,
      }}>
        {/* Brand column */}
        <div>
          {/* Logo */}
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.3rem', fontWeight: 900,
            letterSpacing: '0.25em',
            background: 'linear-gradient(135deg, #0f172a, #0055ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: 6,
          }}>
            VELLOX
          </div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.5rem', letterSpacing: '0.25em',
            color: 'rgba(15,23,42,0.45)', textTransform: 'uppercase',
            marginBottom: 24,
          }}>
            Digital Studio
          </div>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.9rem', color: '#475569',
            lineHeight: 1.7, fontWeight: 300, maxWidth: 280,
            marginBottom: 32,
          }}>
            We engineer fluid digital experiences for ambitious companies. Based globally, working everywhere.
          </p>

          {/* Contact email */}
          <a
            href="mailto:hello@vellox.studio"
            data-hover
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.7rem', fontWeight: 600,
              letterSpacing: '0.1em',
              color: '#0055ff', textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 8,
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = '0.75')}
            onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = '1')}
          >
            ✉ hello@vellox.studio
          </a>
        </div>

        {/* Link columns */}
        {FOOTER_COLS.map((col) => (
          <div key={col.heading}>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.6rem', fontWeight: 700,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              color: '#0f172a', marginBottom: 24,
            }}>
              {col.heading}
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {col.links.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    data-hover
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: '0.9rem', fontWeight: 300,
                      color: '#475569',
                      textDecoration: 'none',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#0055ff')}
                    onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = '#475569')}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div style={{
        borderTop: '1px solid rgba(15,23,42,0.06)',
        padding: '24px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}>
        <div style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.8rem', color: '#64748b', fontWeight: 300,
        }}>
          © {year} Vellox Studio. All rights reserved.
        </div>

        <div style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.8rem', color: '#64748b', fontWeight: 300,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          Crafted with{' '}
          <span style={{ color: '#0066ff' }}>♥</span>
          {' '}and Three.js
        </div>

        <div style={{ display: 'flex', gap: 20 }}>
          {['Privacy', 'Terms', 'Cookies'].map((item) => (
            <a
              key={item}
              href="#"
              data-hover
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.75rem', color: '#64748b',
                textDecoration: 'none', fontWeight: 300,
                transition: 'color 0.2s',
              }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = '#0f172a')}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = '#64748b')}
            >
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────
export default function ScrollingSections() {
  return (
    <div style={{ position: 'relative', zIndex: 5 }}>
      <ServicesSection />
      <AboutSection />
      <TestimonialsSection />
      <Footer />
    </div>
  )
}
