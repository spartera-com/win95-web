import { useState, useRef, useEffect } from 'react'

const BOOT_TEXT = [
  'Microsoft(R) Windows 95',
  '   (C)Copyright Microsoft Corp 1981-1995.',
  '',
]

const FS = {
  'C:\\': ['WINDOWS', 'PROGRAM FILES', 'AUTOEXEC.BAT', 'CONFIG.SYS', 'IO.SYS'],
  'C:\\WINDOWS': ['SYSTEM', 'COMMAND.COM', 'WIN.INI', 'SYSTEM.INI', 'EXPLORER.EXE'],
  'C:\\PROGRAM FILES': ['ACCESSORIES', 'INTERNET EXPLORER', 'MINESWEEPER'],
}

export default function DosPrompt() {
  const [lines, setLines] = useState(BOOT_TEXT)
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState('C:\\')
  const [history, setHistory] = useState([])
  const [histIdx, setHistIdx] = useState(-1)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [lines])

  const run = cmd => {
    const trimmed = cmd.trim()
    const out = [...lines, `${cwd}>${trimmed}`]
    const parts = trimmed.split(/\s+/)
    const command = parts[0].toUpperCase()

    switch (command) {
      case '': break
      case 'CLS':
        setLines([]); setInput(''); return
      case 'VER':
        out.push('', '  Windows 95 [Version 4.00.950]', ''); break
      case 'DATE':
        out.push('', `  Current date is ${new Date().toLocaleDateString()}`, ''); break
      case 'TIME':
        out.push('', `  Current time is ${new Date().toLocaleTimeString()}`, ''); break
      case 'DIR': {
        const contents = FS[cwd] || []
        out.push(``, ` Volume in drive C is WINDOORS95`, ` Volume Serial Number is 1995-0824`, ``,
          ` Directory of ${cwd}`, ``)
        contents.forEach(f => {
          const isDir = !f.includes('.')
          out.push(` ${isDir ? '<DIR>' : '     '}  ${f}`)
        })
        out.push(``, `  ${contents.filter(f => f.includes('.')).length} File(s)`,
          `  ${contents.filter(f => !f.includes('.')).length} Dir(s)   412,420,096 bytes free`, '')
        break
      }
      case 'CD': {
        const target = parts.slice(1).join(' ').toUpperCase()
        if (!target || target === '\\') { setCwd('C:\\'); out.push('') }
        else if (target === '..') {
          const parts2 = cwd.split('\\').filter(Boolean)
          parts2.pop()
          setCwd(parts2.length ? parts2.join('\\') + '\\' : 'C:\\')
          out.push('')
        } else {
          const newPath = cwd + target
          if (FS[newPath] !== undefined) { setCwd(newPath + '\\'); out.push('') }
          else { out.push(`Invalid directory.`, '') }
        }
        break
      }
      case 'ECHO':
        out.push(parts.slice(1).join(' ') || '', ''); break
      case 'TYPE':
        out.push(`The contents of ${parts[1] || 'file'} are not available in this simulation.`, ''); break
      case 'HELP':
        out.push('',
          'CLS      - Clear the screen',
          'DATE     - Show current date',
          'DIR      - List directory contents',
          'CD       - Change directory',
          'ECHO     - Display a message',
          'TIME     - Show current time',
          'TYPE     - Display file contents',
          'VER      - Show Windows version',
          'MEM      - Show memory usage',
          'EXIT     - Not really',
          ''); break
      case 'MEM':
        out.push('',
          'Memory Type        Total    Used    Free',
          '----------------  -------  ------  -------',
          'Conventional         640K    32K     608K',
          'Upper                155K   155K       0K',
          'Extended (XMS)     7,168K  4,096K  3,072K',
          '----------------  -------  ------  -------',
          'Total memory       7,963K  4,283K  3,680K', ''); break
      case 'EXIT':
        out.push('Type EXIT in a real terminal to close. This is a simulation.', ''); break
      default:
        out.push(`'${parts[0]}' is not recognized as an internal or external command,`,
          'operable program or batch file.', ''); break
    }

    setLines(out)
    setHistory(h => [trimmed, ...h].slice(0, 50))
    setHistIdx(-1)
    setInput('')
  }

  const handleKey = e => {
    if (e.key === 'Enter') { run(input) }
    else if (e.key === 'ArrowUp') {
      const i = Math.min(histIdx + 1, history.length - 1)
      setHistIdx(i); setInput(history[i] || '')
    }
    else if (e.key === 'ArrowDown') {
      const i = Math.max(histIdx - 1, -1)
      setHistIdx(i); setInput(i < 0 ? '' : history[i] || '')
    }
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      style={{
        width: '100%', height: '100%',
        background: '#000',
        color: '#C0C0C0',
        fontFamily: '"Courier New", monospace',
        fontSize: 13,
        padding: 8,
        overflow: 'auto',
        cursor: 'text',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ flex: 1 }}>
        {lines.map((l, i) => <div key={i}>{l || '\u00A0'}</div>)}
      </div>

      {/* Input line */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span>{cwd}&gt;</span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#C0C0C0',
            fontFamily: '"Courier New", monospace',
            fontSize: 13,
            caretColor: '#C0C0C0',
          }}
        />
      </div>
      <div ref={bottomRef} />
    </div>
  )
}
