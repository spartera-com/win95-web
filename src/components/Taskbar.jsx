import { useState, useEffect, useRef } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import Button from './ui/Button'
import StartMenu from './StartMenu'
import WindoorsLogo from './WindoorsLogo'
import { useWindows } from '../context/WindowContext'

function Clock() {
  const [time, setTime] = useState(new Date())
  const [showTooltip, setShowTooltip] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const dateStr = time.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div style={{ position: 'relative' }}>
      <div
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        style={{ ...sunken, padding: '2px 8px', fontFamily: FONT, fontSize: 11, whiteSpace: 'nowrap', cursor: 'default' }}
      >
        {timeStr}
      </div>

      {/* Date tooltip — Win95 style yellow box */}
      {showTooltip && (
        <div style={{
          position: 'absolute',
          bottom: '110%',
          right: 0,
          background: '#FFFFE1',
          border: '1px solid #000',
          padding: '2px 6px',
          fontFamily: FONT,
          fontSize: 11,
          whiteSpace: 'nowrap',
          zIndex: 99999,
          pointerEvents: 'none',
        }}>
          {dateStr}
        </div>
      )}
    </div>
  )
}

export default function Taskbar({ onOpenApp }) {
  const [startOpen, setStartOpen] = useState(false)
  const { windows, activeWindowId, focusWindow, minimizeWindow, restoreWindow } = useWindows()

  const handleTaskBtn = win => {
    if (win.minimized)           restoreWindow(win.id)
    else if (win.id === activeWindowId) minimizeWindow(win.id)
    else                         focusWindow(win.id)
  }

  return (
    <>
      {startOpen && (
        <StartMenu
          onOpenApp={id => { onOpenApp(id); setStartOpen(false) }}
          onClose={() => setStartOpen(false)}
        />
      )}

      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: 28, background: C.gray,
        borderTop: `2px solid ${C.white}`,
        display: 'flex', alignItems: 'center', gap: 4, padding: '0 2px',
        zIndex: 9000, userSelect: 'none',
      }}>
        {/* Start */}
        <Button
          active={startOpen}
          onClick={e => { e.stopPropagation(); setStartOpen(s => !s) }}
          style={{ height:22, fontWeight:'bold', display:'flex', alignItems:'center', gap:4, padding:'0 6px', minWidth:60 }}
        >
          <WindoorsLogo size={16} /><span>Start</span>
        </Button>

        <div style={{ width:2, height:'80%', ...sunken, margin:'0 2px' }} />

        {/* Window buttons */}
        <div style={{ flex:1, display:'flex', gap:2, overflow:'hidden' }}>
          {windows.map(win => {
            const isActive = !win.minimized && win.id === activeWindowId
            return (
              <Button key={win.id} active={isActive} onClick={() => handleTaskBtn(win)}
                style={{ height:22, maxWidth:150, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontSize:11, textAlign:'left', padding:'0 6px' }}
              >
                {win.title}
              </Button>
            )
          })}
        </div>

        {/* System tray */}
        <div style={{ display:'flex', alignItems:'center', gap:6, ...sunken, padding:'2px 6px', height:22 }}>
          <span style={{ fontSize:14 }}>🔊</span>
          <Clock />
        </div>
      </div>
    </>
  )
}
