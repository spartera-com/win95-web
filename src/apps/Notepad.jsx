import { useState, useRef } from 'react'
import { C } from '../utils/theme'
import MenuBar from '../components/ui/MenuBar'

export default function Notepad() {
  const [text, setText]           = useState('')
  const [fileName, setFileName]   = useState('Untitled')
  const [isDirty, setIsDirty]     = useState(false)
  const [wordWrap, setWordWrap]    = useState(true)
  const textRef = useRef(null)

  // ── MenuBar callbacks ──────────────────────────────────────────────────────

  const handleSave = () => ({ text, wordWrap })

  const handleLoad = (data, name) => {
    setText(data.text ?? data)        // support old plain-string saves too
    setWordWrap(data.wordWrap ?? true)
    setFileName(name)
    setIsDirty(false)
  }

  const handleNew = () => {
    if (isDirty && !confirm('Discard unsaved changes?')) return
    setText('')
    setIsDirty(false)
  }

  const handleChange = e => {
    setText(e.target.value)
    setIsDirty(true)
  }

  // ── Extra menus ────────────────────────────────────────────────────────────

  const extraMenus = {
    Edit: [
      { label: 'Select All',  shortcut: 'Ctrl+A', action: () => textRef.current?.select() },
      { label: 'Cut',         shortcut: 'Ctrl+X', action: () => document.execCommand('cut') },
      { label: 'Copy',        shortcut: 'Ctrl+C', action: () => document.execCommand('copy') },
      { label: 'Paste',       shortcut: 'Ctrl+V', action: () => document.execCommand('paste') },
    ],
    Format: [
      {
        label: wordWrap ? '✓ Word Wrap' : 'Word Wrap',
        action: () => setWordWrap(w => !w),
      },
    ],
    Help: [
      { label: 'About Notepad', action: () => alert('Windoors 95 Notepad\nOpen Source\n\nCtrl+S to save, Ctrl+O to open') },
    ],
  }

  const lines = text.split('\n').length
  const words = text.trim() ? text.trim().split(/\s+/).length : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MenuBar
        appId="notepad"
        currentName={fileName}
        onNameChange={setFileName}
        isDirty={isDirty}
        onSave={handleSave}
        onLoad={handleLoad}
        onNew={handleNew}
        extraMenus={extraMenus}
        statusLeft={isDirty ? '● Unsaved changes' : 'Saved'}
        statusRight={`${lines} lines · ${words} words · ${text.length} chars`}
      >
        <textarea
          ref={textRef}
          value={text}
          onChange={handleChange}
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
            whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
            overflowX: wordWrap ? 'hidden' : 'auto',
          }}
          placeholder="Type here… Ctrl+S to save, Ctrl+O to open"
        />
      </MenuBar>
    </div>
  )
}
