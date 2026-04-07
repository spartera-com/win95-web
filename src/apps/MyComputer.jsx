import { useState } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import Button from '../components/ui/Button'

const DRIVES = [
  { icon: '💾', label: '3½ Floppy (A:)', path: 'A:\\', total: '1.44 MB',  free: '1.38 MB',  type: 'Floppy' },
  { icon: '💿', label: 'Local Disk (C:)', path: 'C:\\', total: '2.10 GB',  free: '412 MB',   type: 'Local Disk' },
  { icon: '📀', label: 'CD-ROM Drive (D:)', path: 'D:\\', total: '650 MB', free: '—',        type: 'CD-ROM' },
]

const C_TREE = {
  'C:\\': {
    dirs: ['WINDOWS', 'PROGRAM FILES', 'MY DOCUMENTS', 'TEMP'],
    files: ['AUTOEXEC.BAT', 'CONFIG.SYS', 'IO.SYS', 'MSDOS.SYS'],
  },
  'C:\\WINDOWS': {
    dirs: ['SYSTEM', 'FONTS', 'HELP', 'TEMP'],
    files: ['EXPLORER.EXE', 'WIN.INI', 'SYSTEM.INI', 'COMMAND.COM', 'NOTEPAD.EXE', 'CALC.EXE'],
  },
  'C:\\WINDOWS\\SYSTEM': {
    dirs: [],
    files: ['USER32.DLL', 'GDI32.DLL', 'KERNEL32.DLL', 'SHELL32.DLL', 'COMCTL32.DLL'],
  },
  'C:\\PROGRAM FILES': {
    dirs: ['ACCESSORIES', 'GAMES', 'INTERNET EXPLORER'],
    files: [],
  },
  'C:\\MY DOCUMENTS': {
    dirs: [],
    files: ['README.TXT', 'TODO.TXT'],
  },
}

const FILE_ICONS = ext => ({
  exe: '⚙️', dll: '🔧', bat: '📋', ini: '📄', txt: '📝', sys: '🔩',
}[ext?.toLowerCase()] || '📄')

export default function MyComputer() {
  const [view, setView] = useState('drives')   // drives | folder
  const [path, setPath] = useState('C:\\')
  const [selected, setSelected] = useState(null)
  const [address, setAddress] = useState('My Computer')

  const openDrive = drive => {
    setPath(drive.path)
    setView('folder')
    setAddress(drive.path)
    setSelected(null)
  }

  const openFolder = name => {
    const newPath = path + name
    if (C_TREE[newPath]) {
      setPath(newPath + (newPath.endsWith('\\') ? '' : '\\'))
      setAddress(newPath)
      setSelected(null)
    }
  }

  const goUp = () => {
    if (view === 'folder') {
      const parts = path.replace(/\\$/, '').split('\\')
      if (parts.length <= 1) { setView('drives'); setAddress('My Computer'); return }
      parts.pop()
      const newPath = parts.join('\\') + '\\'
      setPath(newPath)
      setAddress(newPath)
      setSelected(null)
    }
  }

  const currentContents = C_TREE[path] || C_TREE[path.replace(/\\$/, '')] || { dirs: [], files: [] }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 4px', borderBottom: `1px solid ${C.darkGray}`, flexShrink: 0 }}>
        <Button onClick={goUp} disabled={view === 'drives'} style={{ fontSize: 10, padding: '1px 8px' }}>⬆ Up</Button>
        <div style={{ ...sunken, flex: 1, padding: '1px 6px', fontFamily: FONT, fontSize: 11, background: C.white }}>
          {address}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 8, background: C.white }}>
        {view === 'drives' ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {DRIVES.map((d, i) => (
              <div
                key={i}
                onDoubleClick={() => openDrive(d)}
                onClick={() => setSelected(d.label)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  width: 80, padding: 8, cursor: 'default',
                  background: selected === d.label ? C.navy : 'transparent',
                  color: selected === d.label ? C.white : C.black,
                  userSelect: 'none',
                }}
              >
                <span style={{ fontSize: 36 }}>{d.icon}</span>
                <span style={{ fontFamily: FONT, fontSize: 11, textAlign: 'center', marginTop: 4 }}>{d.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {currentContents.dirs.map(name => (
              <div
                key={name}
                onDoubleClick={() => openFolder(name)}
                onClick={() => setSelected(name)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  width: 76, padding: 4, cursor: 'default',
                  background: selected === name ? C.navy : 'transparent',
                  color: selected === name ? C.white : C.black,
                  userSelect: 'none',
                }}
              >
                <span style={{ fontSize: 28 }}>📁</span>
                <span style={{ fontFamily: FONT, fontSize: 11, textAlign: 'center', marginTop: 2, wordBreak: 'break-word' }}>{name}</span>
              </div>
            ))}
            {currentContents.files.map(name => {
              const ext = name.split('.').pop()
              return (
                <div
                  key={name}
                  onClick={() => setSelected(name)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    width: 76, padding: 4, cursor: 'default',
                    background: selected === name ? C.navy : 'transparent',
                    color: selected === name ? C.white : C.black,
                    userSelect: 'none',
                  }}
                >
                  <span style={{ fontSize: 28 }}>{FILE_ICONS(ext)}</span>
                  <span style={{ fontFamily: FONT, fontSize: 11, textAlign: 'center', marginTop: 2, wordBreak: 'break-word' }}>{name}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div style={{ borderTop: `1px solid ${C.darkGray}`, padding: '2px 8px', fontFamily: FONT, fontSize: 11, flexShrink: 0 }}>
        {view === 'drives'
          ? `${DRIVES.length} object(s)`
          : `${currentContents.dirs.length + currentContents.files.length} object(s)${selected ? `  |  ${selected}` : ''}`}
      </div>
    </div>
  )
}
