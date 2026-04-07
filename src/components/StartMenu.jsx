import { useState } from 'react'
import { C, FONT, raised } from '../utils/theme'
import WindoorsLogo from './WindoorsLogo'

const MENU_ITEMS = [
  { icon: '📁', label: 'Programs', sub: ['Accessories', 'Games', 'MS-DOS Prompt', 'Windows Explorer'] },
  { icon: '📄', label: 'Documents', sub: ['(No recent documents)'] },
  { icon: '⚙️', label: 'Settings', sub: ['Control Panel', 'Printers', 'Taskbar...'] },
  { icon: '🔍', label: 'Find', sub: ['Files or Folders...', 'Computer...'] },
  { icon: '❓', label: 'Help', app: 'about' },
  { icon: '▶️', label: 'Run...', app: 'dosprompte' },
  null,
  { icon: '⏏️', label: 'Shut Down...', shutdown: true },
]

export default function StartMenu({ onOpenApp, onClose }) {
  const [hovered, setHovered] = useState(null)

  const handleItem = item => {
    if (!item) return
    if (item.shutdown) {
      onClose()
      // Fun fake shutdown
      document.body.innerHTML = `<div style="background:#000;color:#C0C0C0;font-family:monospace;font-size:14px;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:2rem">
        <div>
          <div style="font-size:18px;margin-bottom:24px">Windows is shutting down</div>
          <div>It is now safe to turn off your computer.</div>
          <div style="margin-top:32px;font-size:12px;color:#666">Windoors 95 — <a href="" style="color:#666">Refresh to restart</a></div>
        </div>
      </div>`
      return
    }
    if (item.app) { onOpenApp(item.app); onClose() }
    else if (!item.sub) onClose()
  }

  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute',
        bottom: 28,
        left: 0,
        width: 210,
        background: C.gray,
        ...raised,
        zIndex: 9999,
        display: 'flex',
        userSelect: 'none',
      }}
    >
      {/* Vertical branding strip */}
      <div style={{
        width: 26,
        background: 'linear-gradient(to top, #000080, #1084d0)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingBottom: 6,
        flexShrink: 0,
      }}>
        <span style={{
          color: C.white,
          fontFamily: '"Times New Roman", serif',
          fontSize: 10,
          fontWeight: 'bold',
          writingMode: 'vertical-rl',
          transform: 'rotate(180deg)',
          letterSpacing: 2,
          whiteSpace: 'nowrap',
        }}>
          Windoors 95
        </span>
      </div>

      {/* Menu items */}
      <div style={{ flex: 1 }}>
        {MENU_ITEMS.map((item, i) => {
          if (!item) {
            return <div key={i} style={{ borderTop: `1px solid ${C.darkGray}`, borderBottom: `1px solid ${C.white}`, margin: '2px 0' }} />
          }
          const isHov = hovered === i
          return (
            <div
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handleItem(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '5px 8px',
                gap: 8,
                background: isHov ? C.navy : 'transparent',
                color: isHov ? C.white : C.black,
                cursor: 'default',
                position: 'relative',
                fontFamily: FONT,
                fontSize: 11,
              }}
            >
              <span style={{ fontSize: 16, width: 22, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              <span style={{ flex: 1, fontWeight: item.shutdown ? 'bold' : 'normal' }}>{item.label}</span>
              {item.sub && <span style={{ fontSize: 8, marginLeft: 4 }}>▶</span>}

              {/* Submenu flyout */}
              {isHov && item.sub && (
                <div style={{
                  position: 'absolute',
                  left: '100%',
                  top: -2,
                  background: C.gray,
                  ...raised,
                  minWidth: 160,
                  zIndex: 10000,
                }}>
                  {item.sub.map((s, j) => (
                    <div
                      key={j}
                      style={{ padding: '5px 12px', fontFamily: FONT, fontSize: 11, color: C.darkGray, cursor: 'default' }}
                      onMouseEnter={e => { e.currentTarget.style.background = C.navy; e.currentTarget.style.color = C.white }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.darkGray }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
