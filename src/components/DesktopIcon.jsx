import { useState } from 'react'
import { FONT, C } from '../utils/theme'

export default function DesktopIcon({ icon: IconComponent, iconEmoji, label, onDoubleClick }) {
  const [selected, setSelected] = useState(false)

  return (
    <div
      onClick={e => { e.stopPropagation(); setSelected(true) }}
      onDoubleClick={() => { setSelected(false); onDoubleClick() }}
      onBlur={() => setSelected(false)}
      tabIndex={0}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 76,
        padding: '6px 4px',
        cursor: 'default',
        userSelect: 'none',
        outline: 'none',
      }}
    >
      <div style={{
        fontSize: 32,
        lineHeight: 1,
        filter: selected ? 'brightness(0.6) sepia(1) saturate(5) hue-rotate(200deg)' : 'none',
        marginBottom: 4,
      }}>
        {iconEmoji ? (
          <span>{iconEmoji}</span>
        ) : IconComponent ? (
          <IconComponent size={32} />
        ) : null}
      </div>
      <div style={{
        fontFamily: FONT,
        fontSize: 11,
        textAlign: 'center',
        color: C.white,
        background: selected ? C.navy : 'transparent',
        padding: '1px 3px',
        wordBreak: 'break-word',
        textShadow: selected ? 'none' : '1px 1px 2px rgba(0,0,0,0.9)',
        lineHeight: '1.3',
        maxWidth: 72,
      }}>
        {label}
      </div>
    </div>
  )
}
