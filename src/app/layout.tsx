import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vellox — Fluid Digital Experiences',
  description:
    'Vellox is a precision digital agency crafting immersive web experiences, AI-powered systems, and cutting-edge software.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
