import { useRef } from 'react'
import { C, FONT, raised } from '../utils/theme'
import Button from './ui/Button'
import { useWindows } from '../context/WindowContext'

const MIN_W = 200, MIN_H = 120

// 8 resize handles — n/ne/e/se/s/sw/w/nw
const HANDLES = [
  { dir: 'n',  style: { top:-3, left:8, right:8, height:6, cursor:'n-resize' } },
  { dir: 'ne', style: { top:-3, right:-3, width:10, height:10, cursor:'ne-resize' } },
  { dir: 'e',  style: { top:8, right:-3, bottom:8, width:6, cursor:'e-resize' } },
  { dir: 'se', style: { bottom:-3, right:-3, width:10, height:10, cursor:'se-resize' } },
  { dir: 's',  style: { bottom:-3, left:8, right:8, height:6, cursor:'s-resize' } },
  { dir: 'sw', style: { bottom:-3, left:-3, width:10, height:10, cursor:'sw-resize' } },
  { dir: 'w',  style: { top:8, left:-3, bottom:8, width:6, cursor:'w-resize' } },
  { dir: 'nw', style: { top:-3, left:-3, width:10, height:10, cursor:'nw-resize' } },
]

function TitleBarBtn({ children, onClick, title }) {
  return (
    <Button
      title={title} onClick={onClick}
      style={{ width:16, height:14, padding:0, fontSize:9, lineHeight:'12px', fontWeight:'bold' }}
    >
      {children}
    </Button>
  )
}

export default function Window({ win, isActive, children }) {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow, resizeWindow } = useWindows()
  const dragOrigin = useRef(null)

  // Title bar drag
  const handleTitleMouseDown = e => {
    if (win.maximized || e.button !== 0) return
    e.preventDefault()
    focusWindow(win.id)
    const sx = e.clientX - win.x, sy = e.clientY - win.y
    const onMove = e => moveWindow(win.id, e.clientX - sx, e.clientY - sy)
    const onUp   = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  // Edge/corner resize
  const handleResizeMouseDown = (e, dir) => {
    if (win.maximized || e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    focusWindow(win.id)
    const orig = { x: win.x, y: win.y, w: win.w, h: win.h, mx: e.clientX, my: e.clientY }

    const onMove = e => {
      const dx = e.clientX - orig.mx
      const dy = e.clientY - orig.my
      let nx = orig.x, ny = orig.y, nw = orig.w, nh = orig.h

      if (dir.includes('e')) nw = orig.w + dx
      if (dir.includes('s')) nh = orig.h + dy
      if (dir.includes('w')) { nx = orig.x + dx; nw = orig.w - dx }
      if (dir.includes('n')) { ny = orig.y + dy; nh = orig.h - dy }

      // Enforce minimums (clamp position adjustment too)
      if (nw < MIN_W) { if (dir.includes('w')) nx = orig.x + orig.w - MIN_W; nw = MIN_W }
      if (nh < MIN_H) { if (dir.includes('n')) ny = orig.y + orig.h - MIN_H; nh = MIN_H }

      resizeWindow(win.id, nx, ny, nw, nh)
    }
    const onUp = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  if (win.minimized) return null

  const posStyle = win.maximized
    ? { position:'absolute', left:0, top:0, width:'100%', height:'calc(100% - 28px)' }
    : { position:'absolute', left:win.x, top:win.y, width:win.w, height:win.h }

  return (
    <div
      onMouseDown={() => focusWindow(win.id)}
      style={{
        ...posStyle, ...raised,
        background: C.gray,
        display: 'flex', flexDirection: 'column',
        zIndex: win.z,
        overflow: 'hidden',
        minWidth: MIN_W, minHeight: MIN_H,
      }}
    >
      {/* Resize handles — hidden when maximized */}
      {!win.maximized && HANDLES.map(h => (
        <div
          key={h.dir}
          onMouseDown={e => handleResizeMouseDown(e, h.dir)}
          style={{
            position: 'absolute',
            zIndex: 10,
            ...h.style,
          }}
        />
      ))}

      {/* Title bar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={() => maximizeWindow(win.id)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: isActive ? 'linear-gradient(to right,#000080,#1084d0)' : C.darkGray,
          color: C.white,
          padding: '2px 2px 2px 4px',
          userSelect: 'none', cursor: 'default',
          height: 20, flexShrink: 0,
        }}
      >
        <span style={{
          fontFamily: FONT, fontSize: 11, fontWeight: 'bold',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          flex: 1, marginRight: 4,
        }}>
          {win.title}
        </span>
        <div style={{ display:'flex', gap:2 }}>
          <TitleBarBtn title="Minimize"         onClick={() => minimizeWindow(win.id)}>_</TitleBarBtn>
          <TitleBarBtn title="Maximize/Restore" onClick={() => maximizeWindow(win.id)}>
            {win.maximized ? '❐' : '□'}
          </TitleBarBtn>
          <TitleBarBtn title="Close"            onClick={() => closeWindow(win.id)}>✕</TitleBarBtn>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex:1, overflow:'hidden', display:'flex', flexDirection:'column', position:'relative' }}>
        {children}
      </div>
    </div>
  )
}
