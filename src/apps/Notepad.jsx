import { useState, useRef } from 'react'
import { C, FONT, sunken } from '../utils/theme'
import Button from '../components/ui/Button'

const STORAGE_KEY = 'win95_notepad_text'

export default function Notepad() {
  const [text, setText] = useState(() => localStorage.getItem(STORAGE_KEY) || '')
  const [saved, setSaved] = useState(true)
  const [menuOpen, setMenuOpen] = useState(null)
  const textRef = useRef(null)

  const handleChange = e => {
    setText(e.target.value)
    setSaved(false)
  }

  const save = () => {
    localStorage.setItem(STORAGE_KEY, text)
    setSaved(true)
  }

  const clear = () => {
    if (confirm('Clear all text?')) { setText(''); setSaved(false) }
  }

  const menus = {
    File: [
      { label: 'Save\tCtrl+S', action: save },
      { label: 'Clear All', action: clear },
      null,
      { label: 'Exit', action: () => {} },
    ],
    Edit: [
      { label: 'Select All', action: () => textRef.current?.select() },
      { label: 'Word Wrap', action: () => {} },
    ],
    Help: [
      { label: 'About Notepad', action: () => alert('Windoors 95 Notepad\nOpen Source') },
    ],
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Menu bar */}
      <div
        style={{ display: 'flex', borderBottom: `1px solid ${C.darkGray}`, flexShrink: 0, background: C.gray }}
        onMouseLeave={() => setMenuOpen(null)}
      >
        {Object.entries(menus).map(([name, items]) => (
          <div key={name} style={{ position: 'relative' }}>
            <div
              onClick={() => setMenuOpen(menuOpen === name ? null : name)}
              style={{
                padding: '2px 8px',
                fontFamily: FONT,
                fontSize: 11,
                cursor: 'default',
                background: menuOpen === name ? C.navy : 'transparent',
                color: menuOpen === name ? C.white : C.black,
                userSelect: 'none',
              }}
            >
              {name}
            </div>
            {menuOpen === name && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                background: C.gray,
                border: `1px solid ${C.darkGray}`,
                minWidth: 140,
                zIndex: 1000,
                boxShadow: '2px 2px 0 #000',
              }}>
                {items.map((item, i) =>
                  !item ? (
                    <div key={i} style={{ borderTop: `1px solid ${C.darkGray}`, margin: '2px 0' }} />
                  ) : (
                    <div
                      key={i}
                      onClick={() => { item.action(); setMenuOpen(null) }}
                      style={{ padding: '4px 16px', fontFamily: FONT, fontSize: 11, cursor: 'default' }}
                      onMouseEnter={e => { e.currentTarget.style.background = C.navy; e.currentTarget.style.color = C.white }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.black }}
                    >
                      {item.label}
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Text area */}
      <textarea
        ref={textRef}
        value={text}
        onChange={handleChange}
        onKeyDown={e => { if (e.ctrlKey && e.key === 's') { e.preventDefault(); save() } }}
        style={{
          flex: 1,
          resize: 'none',
          border: 'none',
          outline: 'none',
          fontFamily: '"Courier New", monospace',
          fontSize: 13,
          padding: 6,
          background: C.white,
          color: C.black,
          lineHeight: 1.5,
        }}
        placeholder="Type here..."
      />

      {/* Status bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '2px 8px',
        borderTop: `1px solid ${C.darkGray}`,
        fontFamily: FONT,
        fontSize: 11,
        background: C.gray,
        flexShrink: 0,
      }}>
        <span>{saved ? 'Saved' : '● Unsaved changes'}</span>
        <span>{text.length} chars</span>
      </div>
    </div>
  )
}
