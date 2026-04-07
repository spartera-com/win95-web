import { useState, useEffect, useRef } from 'react'
import { C, FONT } from '../../utils/theme'
import { storageList, storageSave, storageLoad, storageDelete, formatSavedAt } from '../../utils/storage'

// ─────────────────────────────────────────────────────────────────────────────
// SaveAsDialog — Win95 style modal
// ─────────────────────────────────────────────────────────────────────────────
function SaveAsDialog({ appId, currentName, onSave, onCancel }) {
  const [name, setName] = useState(currentName || 'Untitled')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.select()
  }, [])

  const handleSave = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onSave(trimmed)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 99999,
    }}>
      <div style={{
        background: C.gray,
        border: '2px solid',
        borderColor: `#fff #808080 #808080 #fff`,
        width: 320,
        fontFamily: FONT,
        fontSize: 11,
      }}>
        {/* Title bar */}
        <div style={{
          background: C.navy, color: '#fff',
          padding: '3px 6px', fontWeight: 'bold', fontSize: 11,
          userSelect: 'none',
        }}>
          Save As
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <div style={{ marginBottom: 4 }}>File name:</div>
            <input
              ref={inputRef}
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') onCancel() }}
              style={{
                width: '100%',
                fontFamily: FONT,
                fontSize: 11,
                padding: '2px 4px',
                border: '2px solid',
                borderColor: '#808080 #fff #fff #808080',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
            <button
              onClick={handleSave}
              style={{
                fontFamily: FONT, fontSize: 11,
                padding: '3px 24px',
                background: C.gray,
                border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                cursor: 'default',
              }}
            >
              Save
            </button>
            <button
              onClick={onCancel}
              style={{
                fontFamily: FONT, fontSize: 11,
                padding: '3px 16px',
                background: C.gray,
                border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                cursor: 'default',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// OpenDialog — shows saved files for this app
// ─────────────────────────────────────────────────────────────────────────────
function OpenDialog({ appId, onOpen, onCancel }) {
  const saves = storageList(appId)
  const [selected, setSelected] = useState(saves[0]?.name || null)

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 99999,
    }}>
      <div style={{
        background: C.gray,
        border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
        width: 360,
        fontFamily: FONT, fontSize: 11,
      }}>
        <div style={{
          background: C.navy, color: '#fff',
          padding: '3px 6px', fontWeight: 'bold',
          userSelect: 'none',
        }}>
          Open
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>Saved files:</div>

          {/* File list */}
          <div style={{
            height: 160, overflow: 'auto',
            border: '2px solid', borderColor: '#808080 #fff #fff #808080',
            background: '#fff',
          }}>
            {saves.length === 0 ? (
              <div style={{ padding: 8, color: C.darkGray }}>No saved files found.</div>
            ) : (
              saves.map(s => (
                <div
                  key={s.name}
                  onClick={() => setSelected(s.name)}
                  onDoubleClick={() => { setSelected(s.name); onOpen(s.name) }}
                  style={{
                    padding: '3px 8px',
                    background: selected === s.name ? C.navy : 'transparent',
                    color: selected === s.name ? '#fff' : C.black,
                    cursor: 'default',
                    display: 'flex', justifyContent: 'space-between',
                  }}
                >
                  <span>📄 {s.name}</span>
                  <span style={{ color: selected === s.name ? '#ccc' : C.darkGray, fontSize: 10 }}>
                    {formatSavedAt(s.savedAt)}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Delete option */}
          {selected && (
            <button
              onClick={() => {
                if (confirm(`Delete "${selected}"?`)) {
                  storageDelete(appId, selected)
                  onCancel()
                }
              }}
              style={{
                fontFamily: FONT, fontSize: 11, alignSelf: 'flex-start',
                padding: '2px 10px', background: C.gray,
                border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                cursor: 'default', color: '#cc0000',
              }}
            >
              Delete "{selected}"
            </button>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
            <button
              onClick={() => selected && onOpen(selected)}
              disabled={!selected}
              style={{
                fontFamily: FONT, fontSize: 11,
                padding: '3px 24px', background: C.gray,
                border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                cursor: selected ? 'default' : 'not-allowed',
                opacity: selected ? 1 : 0.5,
              }}
            >
              Open
            </button>
            <button
              onClick={onCancel}
              style={{
                fontFamily: FONT, fontSize: 11,
                padding: '3px 16px', background: C.gray,
                border: '2px solid', borderColor: '#fff #808080 #808080 #fff',
                cursor: 'default',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MenuBar — main export
//
// Props:
//   appId        string    — used as storage namespace
//   currentName  string    — current filename (shown in title bar)
//   onNameChange fn        — called when user saves as a new name
//   isDirty      bool      — shows unsaved indicator if true
//   onSave       fn()      — called to get current state to save; must return serialisable value
//   onLoad       fn(data)  — called with restored data when user opens a file
//   onNew        fn()      — called when user clicks File → New
//   extraMenus   object    — { MenuName: [ { label, action, shortcut?, separator? } ] }
//   statusLeft   node      — left side of status bar
//   statusRight  node      — right side of status bar
// ─────────────────────────────────────────────────────────────────────────────
export default function MenuBar({
  appId,
  currentName,
  onNameChange,
  isDirty,
  onSave,
  onLoad,
  onNew,
  extraMenus = {},
  statusLeft,
  statusRight,
  children,
}) {
  const [openMenu, setOpenMenu]       = useState(null)
  const [showSaveAs, setShowSaveAs]   = useState(false)
  const [showOpen, setShowOpen]       = useState(false)
  const [lastSaved, setLastSaved]     = useState(null)
  const barRef = useRef(null)

  // Close menu on outside click
  useEffect(() => {
    const handler = e => {
      if (barRef.current && !barRef.current.contains(e.target)) setOpenMenu(null)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Ctrl+S handler
  useEffect(() => {
    const handler = e => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [currentName, onSave])  // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = () => {
    if (!currentName || currentName === 'Untitled') {
      setShowSaveAs(true)
      return
    }
    doSave(currentName)
  }

  const doSave = (name) => {
    const state = onSave()
    const ok = storageSave(appId, name, state)
    if (ok) {
      setLastSaved(new Date())
      onNameChange?.(name)
    } else {
      alert('Save failed — localStorage may be full.\nTry deleting old saves from File → Open.')
    }
    setShowSaveAs(false)
  }

  const handleOpen = (name) => {
    const result = storageLoad(appId, name)
    if (result) {
      onLoad(result.data, name)
      onNameChange?.(name)
      setLastSaved(new Date(result.savedAt))
    }
    setShowOpen(false)
  }

  const recentSaves = storageList(appId).slice(0, 5)

  // Build File menu
  const fileMenu = [
    { label: 'New',          shortcut: 'Ctrl+N', action: () => { onNew?.(); onNameChange?.('Untitled') } },
    { label: 'Open...',      shortcut: 'Ctrl+O', action: () => setShowOpen(true) },
    null,
    { label: 'Save',         shortcut: 'Ctrl+S', action: handleSave },
    { label: 'Save As...',                        action: () => setShowSaveAs(true) },
    ...(recentSaves.length > 0 ? [
      null,
      { label: 'Recent', submenu: recentSaves.map(s => ({
        label: s.name,
        sublabel: formatSavedAt(s.savedAt),
        action: () => handleOpen(s.name),
      })) },
    ] : []),
  ]

  const allMenus = { File: fileMenu, ...extraMenus }

  return (
    <>
      {/* Dialogs */}
      {showSaveAs && (
        <SaveAsDialog
          appId={appId}
          currentName={currentName}
          onSave={doSave}
          onCancel={() => setShowSaveAs(false)}
        />
      )}
      {showOpen && (
        <OpenDialog
          appId={appId}
          onOpen={handleOpen}
          onCancel={() => setShowOpen(false)}
        />
      )}

      {/* Menu bar row */}
      <div
        ref={barRef}
        style={{
          display: 'flex',
          borderBottom: `1px solid ${C.darkGray}`,
          flexShrink: 0,
          background: C.gray,
          userSelect: 'none',
        }}
      >
        {Object.entries(allMenus).map(([menuName, items]) => (
          <div key={menuName} style={{ position: 'relative' }}>
            {/* Menu trigger */}
            <div
              onClick={() => setOpenMenu(openMenu === menuName ? null : menuName)}
              style={{
                padding: '2px 8px',
                fontFamily: FONT, fontSize: 11,
                cursor: 'default',
                background: openMenu === menuName ? C.navy : 'transparent',
                color:      openMenu === menuName ? '#fff' : C.black,
              }}
            >
              {menuName}
            </div>

            {/* Dropdown */}
            {openMenu === menuName && (
              <div style={{
                position: 'absolute',
                top: '100%', left: 0,
                background: C.gray,
                border: `1px solid ${C.darkGray}`,
                minWidth: 180,
                zIndex: 10000,
                boxShadow: '2px 2px 0 #000',
              }}>
                {items.map((item, i) => {
                  if (!item) return (
                    <div key={i} style={{ borderTop: `1px solid ${C.darkGray}`, margin: '2px 0' }} />
                  )
                  return (
                    <MenuItem
                      key={i}
                      item={item}
                      onClose={() => setOpenMenu(null)}
                    />
                  )
                })}
              </div>
            )}
          </div>
        ))}

        {/* Filename + dirty indicator in menu bar */}
        <div style={{
          marginLeft: 'auto',
          padding: '2px 8px',
          fontFamily: FONT, fontSize: 11,
          color: C.darkGray,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          {isDirty && <span style={{ color: '#cc6600' }}>●</span>}
          <span>{currentName || 'Untitled'}</span>
          {lastSaved && (
            <span style={{ fontSize: 10, color: C.darkGray }}>
              saved {formatSavedAt(lastSaved.toISOString())}
            </span>
          )}
        </div>
      </div>

      {/* App content */}
      {children}

      {/* Status bar */}
      {(statusLeft !== undefined || statusRight !== undefined) && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '2px 8px',
          borderTop: `1px solid ${C.darkGray}`,
          fontFamily: FONT, fontSize: 11,
          background: C.gray,
          flexShrink: 0,
        }}>
          <span>{statusLeft}</span>
          <span>{statusRight}</span>
        </div>
      )}
    </>
  )
}

// ─── Individual menu item (handles submenus) ──────────────────────────────────
function MenuItem({ item, onClose }) {
  const [hovSub, setHovSub] = useState(false)

  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => item.submenu && setHovSub(true)}
      onMouseLeave={() => setHovSub(false)}
    >
      <div
        onClick={() => { if (!item.submenu) { item.action?.(); onClose() } }}
        style={{
          padding: '4px 16px',
          fontFamily: FONT, fontSize: 11,
          cursor: 'default',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = C.navy; e.currentTarget.style.color = '#fff' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.black }}
      >
        <span>{item.label}</span>
        <span style={{ fontSize: 10, opacity: 0.7 }}>
          {item.shortcut || (item.submenu ? '▶' : '')}
        </span>
      </div>

      {/* Submenu */}
      {hovSub && item.submenu && (
        <div style={{
          position: 'absolute',
          left: '100%', top: 0,
          background: C.gray,
          border: `1px solid ${C.darkGray}`,
          minWidth: 200,
          zIndex: 10001,
          boxShadow: '2px 2px 0 #000',
        }}>
          {item.submenu.map((sub, j) => (
            <div
              key={j}
              onClick={() => { sub.action?.(); onClose() }}
              style={{
                padding: '4px 16px',
                fontFamily: FONT, fontSize: 11,
                cursor: 'default',
                display: 'flex', justifyContent: 'space-between',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = C.navy; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = C.black }}
            >
              <span>{sub.label}</span>
              {sub.sublabel && <span style={{ fontSize: 10, opacity: 0.7 }}>{sub.sublabel}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
