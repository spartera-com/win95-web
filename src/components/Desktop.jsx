import { useCallback } from 'react'
import { C } from '../utils/theme'
import DesktopIcon from './DesktopIcon'
import Window      from './Window'
import Taskbar     from './Taskbar'
import WindoorsLogo from './WindoorsLogo'
import { useWindows } from '../context/WindowContext'
import { getApp, APP_REGISTRY } from '../apps/registry'

// Desktop icon definitions — subset of apps shown on desktop
const DESKTOP_ICONS = [
  { appId: 'mycomputer', emoji: '🖥️',  label: 'My Computer' },
  { appId: 'recycle',    emoji: '🗑️',  label: 'Recycle Bin' },
  { appId: 'notepad',    emoji: '📝',  label: 'Notepad' },
  { appId: 'paint',      emoji: '🎨',  label: 'Paint' },
  { appId: 'minesweeper',emoji: '💣',  label: 'Minesweeper' },
  { appId: 'calculator', emoji: '🔢',  label: 'Calculator' },
  { appId: 'dosprompte', emoji: '⬛',  label: 'MS-DOS Prompt' },
  { appId: 'about',      emoji: '❓',  label: 'About' },
]

export default function Desktop() {
  const { windows, activeWindowId, openApp } = useWindows()

  const launch = useCallback(appId => {
    const def = getApp(appId)
    if (!def) return
    openApp(appId, def)
  }, [openApp])

  return (
    <div
      onClick={() => {}}
      style={{
        width: '100%',
        height: '100%',
        background: C.teal,
        position: 'relative',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Desktop icons — left column */}
      <div style={{
        position: 'absolute',
        top: 8,
        left: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        zIndex: 1,
      }}>
        {DESKTOP_ICONS.map(icon => (
          <DesktopIcon
            key={icon.appId}
            iconEmoji={icon.emoji}
            label={icon.label}
            onDoubleClick={() => launch(icon.appId)}
          />
        ))}
      </div>

      {/* Windows layer */}
      {windows.map(win => {
        const def = getApp(win.appId)
        if (!def) return null
        const AppComponent = def.component
        return (
          <Window
            key={win.id}
            win={win}
            isActive={win.id === activeWindowId}
          >
            <AppComponent />
          </Window>
        )
      })}

      {/* Taskbar */}
      <Taskbar onOpenApp={launch} />
    </div>
  )
}
