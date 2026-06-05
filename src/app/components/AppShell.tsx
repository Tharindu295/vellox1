'use client'

import { useState } from 'react'
import SplashScreen from './SplashScreen'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      {/* Splash screen — sits above everything, removed after Open is clicked */}
      {showSplash && (
        <SplashScreen onOpen={() => setShowSplash(false)} />
      )}

      {/* Main homepage content — always rendered underneath */}
      <div
        style={{
          opacity: showSplash ? 0 : 1,
          transition: 'opacity 0.6s ease 0.3s',
          pointerEvents: showSplash ? 'none' : 'all',
        }}
      >
        {children}
      </div>
    </>
  )
}
