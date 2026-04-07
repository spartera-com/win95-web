import { useRef } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import Button from './ui/Button'
import { useWindows } from '../context/WindowContext'

function TitleBarBtn({ children, onClick, title }) {
  return (
    <Button
      title={title}
      onClick={onClick}
      style={{ width: 16, height: 14, padding: 0, fontSize: 9, lineHeight: '12px', fontWeight: 'bold' }}
    >
      {children}
    </Button>
  )
}

export default function Window({ win, isActive, children }) {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow } = useWindows()
  const dragOrigin = useRef(null)

  const handleTitleMouseDown = e => {
    if (win.maximized || e.button !== 0) return
    e.preventDefault()
    focusWindow(win.id)
    const startX = e.clientX - win.x
    const startY = e.clientY - win.y
    dragOrigin.current = { startX, startY }

    const onMove = e => {
      if (!dragOrigin.current) return
      moveWindow(win.id, e.clientX - dragOrigin.current.startX, e.clientY - dragOrigin.current.startY)
    }
    const onUp = () => {
      dragOrigin.current = null
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  if (win.minimized) return null

  const posStyle = win.maximized
    ? { position: 'absolute', left: 0, top: 0, width: '100%', height: 'calc(100% - 28px)' }
    : { position: 'absolute', left: win.x, top: win.y, width: win.w, height: win.h }

  return (
    <div
      onMouseDown={() => focusWindow(win.id)}
      style={{
        ...posStyle,
        ...raised,
        background: C.gray,
        display: 'flex',
        flexDirection: 'column',
        zIndex: win.z,
        overflow: 'hidden',
        minWidth: 200,
        minHeight: 120,
      }}
    >
      {/* Title bar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={() => maximizeWindow(win.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: isActive
            ? 'linear-gradient(to right, #000080 0%, #1084d0 100%)'
            : C.darkGray,
          color: C.white,
          padding: '2px 2px 2px 4px',
          userSelect: 'none',
          cursor: 'default',
          height: 20,
          flexShrink: 0,
        }}
      >
        <span style={{
          fontFamily: FONT,
          fontSize: 11,
          fontWeight: 'bold',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
          marginRight: 4,
        }}>
          {win.title}
        </span>
        <div style={{ display: 'flex', gap: 2 }}>
          <TitleBarBtn title="Minimize" onClick={() => minimizeWindow(win.id)}>_</TitleBarBtn>
          <TitleBarBtn title="Maximize/Restore" onClick={() => maximizeWindow(win.id)}>
            {win.maximized ? '❐' : '□'}
          </TitleBarBtn>
          <TitleBarBtn title="Close" onClick={() => closeWindow(win.id)}>✕</TitleBarBtn>
        </div>
      </div>

      {/* Content area */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
        {children}
      </div>
    </div>
  )
}
