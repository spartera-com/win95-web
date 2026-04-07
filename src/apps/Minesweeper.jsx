import { useState, useEffect, useRef, useCallback } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import Button from '../components/ui/Button'

const DIFFICULTIES = {
  Beginner:     { rows: 9,  cols: 9,  mines: 10 },
  Intermediate: { rows: 16, cols: 16, mines: 40 },
  Expert:       { rows: 16, cols: 30, mines: 99 },
}

const NUM_COLORS = ['', '#0000ff','#008000','#ff0000','#800080','#800000','#008080','#000000','#808080']

function makeBoard(rows, cols, mines) {
  const cells = Array.from({ length: rows * cols }, (_, i) => ({
    idx: i, mine: false, revealed: false, flagged: false, count: 0,
  }))
  // Place mines
  let placed = 0
  while (placed < mines) {
    const i = Math.floor(Math.random() * cells.length)
    if (!cells[i].mine) { cells[i].mine = true; placed++ }
  }
  // Count neighbors
  const idx = (r, c) => r * cols + c
  const neighbors = (r, c) => {
    const ns = []
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = r + dr, nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) ns.push(idx(nr, nc))
    }
    return ns
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!cells[idx(r, c)].mine) {
      cells[idx(r, c)].count = neighbors(r, c).filter(i => cells[i].mine).length
    }
  }
  return { cells, rows, cols, mines }
}

function floodReveal(cells, startIdx, rows, cols) {
  const idx = (r, c) => r * cols + c
  const stack = [startIdx]
  const visited = new Set()
  while (stack.length) {
    const i = stack.pop()
    if (visited.has(i) || cells[i].flagged || cells[i].revealed) continue
    visited.add(i)
    cells[i].revealed = true
    if (cells[i].count === 0 && !cells[i].mine) {
      const r = Math.floor(i / cols), c = i % cols
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue
        const nr = r + dr, nc = c + dc
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) stack.push(idx(nr, nc))
      }
    }
  }
  return cells
}

export default function Minesweeper() {
  const [diff, setDiff] = useState('Beginner')
  const [board, setBoard] = useState(() => makeBoard(...Object.values(DIFFICULTIES.Beginner)))
  const [status, setStatus] = useState('idle')   // idle | playing | won | dead
  const [flags, setFlags] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const timerRef = useRef(null)

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => setSeconds(s => Math.min(s + 1, 999)), 1000)
  }, [])

  useEffect(() => {
    if (status === 'won' || status === 'dead') clearInterval(timerRef.current)
    return () => clearInterval(timerRef.current)
  }, [status])

  const reset = (d = diff) => {
    clearInterval(timerRef.current)
    const { rows, cols, mines } = DIFFICULTIES[d]
    setBoard(makeBoard(rows, cols, mines))
    setStatus('idle')
    setFlags(0)
    setSeconds(0)
    setDiff(d)
  }

  const handleClick = i => {
    if (status === 'won' || status === 'dead') return
    const cell = board.cells[i]
    if (cell.revealed || cell.flagged) return

    if (status === 'idle') { startTimer(); setStatus('playing') }

    const newCells = board.cells.map(c => ({ ...c }))
    if (newCells[i].mine) {
      // Reveal all mines
      newCells.forEach(c => { if (c.mine) c.revealed = true })
      newCells[i].exploded = true
      setBoard({ ...board, cells: newCells })
      setStatus('dead')
      return
    }

    floodReveal(newCells, i, board.rows, board.cols)
    setBoard({ ...board, cells: newCells })
    const remaining = newCells.filter(c => !c.mine && !c.revealed).length
    if (remaining === 0) setStatus('won')
  }

  const handleRightClick = (e, i) => {
    e.preventDefault()
    if (status === 'won' || status === 'dead' || board.cells[i].revealed) return
    const newCells = board.cells.map(c => ({ ...c }))
    newCells[i].flagged = !newCells[i].flagged
    setFlags(f => newCells[i].flagged ? f + 1 : f - 1)
    setBoard({ ...board, cells: newCells })
  }

  const minesLeft = board.mines - flags
  const face = status === 'dead' ? '😵' : status === 'won' ? '😎' : '🙂'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 8, gap: 6, background: C.gray, height: '100%', overflow: 'auto' }}>
      {/* Difficulty selector */}
      <div style={{ display: 'flex', gap: 4 }}>
        {Object.keys(DIFFICULTIES).map(d => (
          <Button key={d} active={diff === d} onClick={() => reset(d)} style={{ fontSize: 10, padding: '1px 6px' }}>{d}</Button>
        ))}
      </div>

      {/* Info bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        ...sunken,
        padding: '4px 8px',
        background: C.gray,
      }}>
        <div style={{ fontFamily: '"Courier New"', fontSize: 22, color: 'red', background: C.black, padding: '1px 6px', minWidth: 42, textAlign: 'center' }}>
          {String(Math.max(0, minesLeft)).padStart(3, '0')}
        </div>
        <Button onClick={() => reset()} style={{ fontSize: 18, padding: '0 8px', height: 26 }}>{face}</Button>
        <div style={{ fontFamily: '"Courier New"', fontSize: 22, color: 'red', background: C.black, padding: '1px 6px', minWidth: 42, textAlign: 'center' }}>
          {String(seconds).padStart(3, '0')}
        </div>
      </div>

      {/* Grid */}
      <div style={{ ...sunken, display: 'inline-block' }}>
        {Array.from({ length: board.rows }, (_, r) => (
          <div key={r} style={{ display: 'flex' }}>
            {Array.from({ length: board.cols }, (_, c) => {
              const cell = board.cells[r * board.cols + c]
              const isRev = cell.revealed
              return (
                <button
                  key={c}
                  onClick={() => handleClick(cell.idx)}
                  onContextMenu={e => handleRightClick(e, cell.idx)}
                  style={{
                    width: 20, height: 20,
                    fontFamily: FONT,
                    fontSize: 11,
                    fontWeight: 'bold',
                    background: isRev ? (cell.exploded ? '#ff0000' : C.gray) : C.gray,
                    color: NUM_COLORS[cell.count] || C.black,
                    cursor: 'default',
                    outline: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...(isRev ? sunken : raised),
                  }}
                >
                  {isRev
                    ? (cell.mine ? '💣' : cell.count || '')
                    : cell.flagged ? '🚩' : ''}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {(status === 'won' || status === 'dead') && (
        <div style={{ fontFamily: FONT, fontSize: 12, fontWeight: 'bold', color: status === 'won' ? 'green' : 'red' }}>
          {status === 'won' ? `🎉 You win! Time: ${seconds}s` : '💥 You hit a mine! Click 🙂 to retry'}
        </div>
      )}
    </div>
  )
}
