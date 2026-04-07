import { useState, useEffect } from 'react'
import WindoorsLogo from './WindoorsLogo'
import { playStartupSound } from '../utils/sounds'

const POST_LINES = [
  'WINDOORS BIOS v2.0  Copyright (C) 1995, Spartera Systems Inc.',
  'CPU: Intel 486DX2-66  Speed: 66 MHz',
  '',
  'Memory Test: ',
  'Extended Memory: ',
  'Shadow RAM: Enabled',
  '',
  'Detecting IDE drives...',
  'Primary Master:   Quantum Fireball 1280A  (1.2 GB)',
  'Primary Slave:    None',
  '',
  'CD-ROM: ATAPI 2x',
  '',
  'Plug and Play BIOS Extension v1.0A',
  'PnP Init Completed.',
  '',
  'Starting Windoors 95...',
]

export default function BootScreen({ onComplete }) {
  const [phase, setPhase] = useState('post')   // post | loading | fadeout
  const [postLines, setPostLines] = useState([])
  const [memCount, setMemCount] = useState(0)
  const [extMem, setExtMem] = useState(0)
  const [barSegments, setBarSegments] = useState(0)
  const BAR_TOTAL = 28

  // Phase 1: simulate POST text scrolling in
  useEffect(() => {
    let lineIdx = 0
    let memTimer = null

    const nextLine = () => {
      if (lineIdx >= POST_LINES.length) {
        // All POST lines done — switch to loading bar phase
        setTimeout(() => setPhase('loading'), 400)
        return
      }
      setPostLines(prev => [...prev, POST_LINES[lineIdx]])
      lineIdx++
      setTimeout(nextLine, lineIdx < 8 ? 60 : 120)
    }

    // Animate memory count
    const animateMemory = (target, setter, delay) => {
      let current = 0
      const step = Math.ceil(target / 30)
      const tick = () => {
        current = Math.min(current + step, target)
        setter(current)
        if (current < target) setTimeout(tick, 30)
      }
      setTimeout(tick, delay)
    }

    setTimeout(() => {
      nextLine()
      animateMemory(640, setMemCount, 200)
      animateMemory(7168, setExtMem, 400)
    }, 300)

    return () => clearTimeout(memTimer)
  }, [])

  // Phase 2: loading bar
  useEffect(() => {
    if (phase !== 'loading') return
    let seg = 0
    const tick = setInterval(() => {
      seg++
      setBarSegments(seg)
      if (seg >= BAR_TOTAL) {
        clearInterval(tick)
        // Play startup sound and transition to fadeout
        playStartupSound()
        setTimeout(() => setPhase('fadeout'), 600)
        setTimeout(() => onComplete(), 2400)
      }
    }, 80)
    return () => clearInterval(tick)
  }, [phase, onComplete])

  if (phase === 'post') {
    return (
      <div style={{
        width: '100%', height: '100%',
        background: '#000', color: '#C0C0C0',
        fontFamily: '"Courier New", monospace',
        fontSize: 13, padding: 24,
        userSelect: 'none',
      }}>
        
        {postLines.map((line, i) => {
          if (line === 'Memory Test: ') {
            return <div key={i}>{line}<span style={{ color: '#fff' }}>{memCount}K</span></div>
          }
          if (line === 'Extended Memory: ') {
            return <div key={i}>{line}<span style={{ color: '#fff' }}>{extMem}K</span></div>
          }
          // Guard: empty string or undefined → render a blank line
          if (!line) return <div key={i}>&nbsp;</div>
          return (
            <div key={i} style={{ color: line.startsWith('Primary') || line.startsWith('CD') ? '#fff' : '#C0C0C0' }}>
              {line}
            </div>
          )
        })}


      </div>
    )
  }

  // Loading bar phase (and fadeout)
  return (
    <div style={{
      width: '100%', height: '100%',
      background: '#000',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 32,
      opacity: phase === 'fadeout' ? 0 : 1,
      transition: phase === 'fadeout' ? 'opacity 1.2s ease-in' : 'none',
      userSelect: 'none',
    }}>
      {/* Logo + wordmark */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <WindoorsLogo size={80} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <span style={{
            fontFamily: '"Times New Roman", serif',
            fontSize: 42, color: '#fff',
            fontWeight: 'normal', letterSpacing: 1,
          }}>
            Windoors
          </span>
          <span style={{
            fontFamily: '"Times New Roman", serif',
            fontSize: 20, color: '#C0C0C0',
            letterSpacing: 6, fontStyle: 'italic',
          }}>
            95
          </span>
        </div>
      </div>

      {/* Segmented loading bar */}
      <div style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: BAR_TOTAL }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 12, height: 10,
              background: i < barSegments ? '#000080' : '#333',
              transition: 'background 0.05s',
            }}
          />
        ))}
      </div>

      <div style={{
        fontFamily: '"Times New Roman", serif',
        fontSize: 11, color: '#808080', letterSpacing: 1,
      }}>
        Copyright © 1995 Spartera Systems. All rights reserved.
      </div>
    </div>
  )
}
