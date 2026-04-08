'use client'

import { useState, useEffect } from 'react'

export default function ScrollHint() {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setVisible(false)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) return null

  return (
    <div
      style={{
        textAlign: 'center',
        color: 'var(--face-shadow-2)',
        fontSize: '0.85rem',
        opacity: 0.6,
      }}
      aria-hidden="true"
    >
      ↓ scroll for more
    </div>
  )
}
