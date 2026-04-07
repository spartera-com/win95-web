import { useState, useCallback, useEffect } from 'react'
import { C, FONT, raised } from '../utils/theme'
import DesktopIcon from './DesktopIcon'
import Window from './Window'
import Taskbar from './Taskbar'
import { useWindows } from '../context/WindowContext'
import { getApp } from '../apps/registry'

const DESKTOP_ICONS = [
  { appId: 'mycomputer',   emoji: '🖥️', label: 'My Computer' },
  { appId: 'recycle',      emoji: '🗑️', label: 'Recycle Bin' },
  { appId: 'iexplorer',    emoji: '🌐', label: 'Internet Explorer' },
  { appId: 'notepad',      emoji: '📝', label: 'Notepad' },
  { appId: 'paint',        emoji: '🎨', label: 'Paint' },
  { appId: 'solitaire',    emoji: '🃏', label: 'Solitaire' },
  { appId: 'minesweeper',  emoji: '💣', label: 'Minesweeper' },
  { appId: 'calculator',   emoji: '🔢', label: 'Calculator' },
  { appId: 'dosprompte',   emoji: '⬛', label: 'MS-DOS Prompt' },
  { appId: 'about',        emoji: '❓', label: 'About' },
]

// Win95-style context menu
function ContextMenu({ x, y, onClose, onLaunch }) {
  useEffect(() => {
    const handler = () => onClose()
    window.addEventListener('click', handler)
    return () => window.removeEventListener('click', handler)
  }, [onClose])

  const items = [
    {
      label: 'Arrange Icons', sub: [
        { label: 'by Name', action: onClose },
        { label: 'by Type', action: onClose },
        { label: 'by Date', action: onClose },
      ]
    },
    { label: 'Refresh', action: onClose },
    null,
    {
      label: 'New', sub: [
        { label: '📝 Text Document', action: () => { onLaunch('notepad'); onClose() } },
        { label: '📁 Folder',        action: onClose },
      ]
    },
    null,
    { label: 'Properties', action: () => { onLaunch('about'); onClose() } },
  ]

  // Clamp to viewport
  const cx = Math.min(x, window.innerWidth  - 180)
  const cy = Math.min(y, window.innerHeight - 200)

  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        position: 'fixed', left: cx, top: cy,
        background: C.gray, ...raised,
        minWidth: 160, zIndex: 99999,
        fontFamily: FONT, fontSize: 11,
      }}
    >
      {items.map((item, i) => (
        item === null
          ? <div key={i} style={{ borderTop: `1px solid ${C.darkGray}`, borderBottom: `1px solid #fff`, margin: '2px 0' }} />
          : <ContextItem key={i} item={item} />
      ))}
    </div>
  )
}

function ContextItem({ item }) {
  const [hov, setHov] = useState(false)
  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => !item.sub && item.action?.()}
    >
      <div style={{
        padding: '4px 20px 4px 8px',
        background: hov ? C.navy : 'transparent',
        color: hov ? '#fff' : C.black,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        cursor: 'default',
      }}>
        <span>{item.label}</span>
        {item.sub && <span style={{ fontSize: 8 }}>▶</span>}
      </div>
      {hov && item.sub && (
        <div style={{
          position: 'absolute', left: '100%', top: 0,
          background: C.gray, ...raised, minWidth: 160, zIndex: 100000,
        }}>
          {item.sub.map((s, j) => (
            <div
              key={j}
              onClick={s.action}
              style={{ padding: '4px 12px', cursor: 'default' }}
              onMouseEnter={e => { e.currentTarget.style.background = C.navy; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.black }}
            >
              {s.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Desktop() {
  const { windows, activeWindowId, openApp } = useWindows()
  const [ctxMenu, setCtxMenu] = useState(null)

  const launch = useCallback(appId => {
    const def = getApp(appId)
    if (def) openApp(appId, def)
  }, [openApp])

  const handleContextMenu = e => {
    // Only show if clicking the bare desktop (not a window or icon)
    if (e.target === e.currentTarget) {
      e.preventDefault()
      setCtxMenu({ x: e.clientX, y: e.clientY })
    }
  }

  return (
    <div
      onContextMenu={handleContextMenu}
      onClick={() => setCtxMenu(null)}
      style={{ width:'100%', height:'100%', background:C.teal, position:'relative', overflow:'hidden', userSelect:'none' }}
    >
      {/* Desktop icons */}
      <div style={{ position:'absolute', top:8, left:8, display:'flex', flexDirection:'column', gap:4, zIndex:1 }}>
        {DESKTOP_ICONS.map(icon => (
          <DesktopIcon
            key={icon.appId}
            iconEmoji={icon.emoji}
            label={icon.label}
            onDoubleClick={() => launch(icon.appId)}
          />
        ))}
      </div>

      {/* Windows */}
      {windows.map(win => {
        const def = getApp(win.appId)
        if (!def) return null
        const AppComponent = def.component
        return (
          <Window key={win.id} win={win} isActive={win.id === activeWindowId}>
            <AppComponent />
          </Window>
        )
      })}

      {/* Right-click context menu */}
      {ctxMenu && (
        <ContextMenu
          x={ctxMenu.x} y={ctxMenu.y}
          onClose={() => setCtxMenu(null)}
          onLaunch={launch}
        />
      )}

      <Taskbar onOpenApp={launch} />
    </div>
  )
}
