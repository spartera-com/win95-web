import { useState } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'

export default function Calculator() {
  const [display, setDisplay] = useState('0')
  const [prev, setPrev] = useState(null)
  const [op, setOp] = useState(null)
  const [newNum, setNewNum] = useState(true)
  const [memory, setMemory] = useState(0)

  const press = key => {
    if (key >= '0' && key <= '9' || key === '.') {
      if (key === '.' && display.includes('.')) return
      const next = newNum ? (key === '.' ? '0.' : key) : (display === '0' && key !== '.' ? key : display + key)
      setDisplay(next.slice(0, 15))
      setNewNum(false)
      return
    }
    const num = parseFloat(display)
    switch (key) {
      case '+': case '-': case '*': case '/':
        setPrev(num); setOp(key); setNewNum(true); break
      case '=': {
        if (op && prev !== null) {
          let result
          switch (op) {
            case '+': result = prev + num; break
            case '-': result = prev - num; break
            case '*': result = prev * num; break
            case '/': result = num === 0 ? 'Error' : prev / num; break
          }
          const s = typeof result === 'string' ? result : String(parseFloat(result.toFixed(10)))
          setDisplay(s.slice(0, 15))
          setPrev(null); setOp(null); setNewNum(true)
        }
        break
      }
      case 'C':  setDisplay('0'); setPrev(null); setOp(null); setNewNum(true); break
      case 'CE': setDisplay('0'); setNewNum(true); break
      case '←': setDisplay(display.length > 1 ? display.slice(0, -1) : '0'); break
      case '±':  setDisplay(String(-parseFloat(display))); break
      case '%':  setDisplay(String(parseFloat(display) / 100)); break
      case '√':  setDisplay(String(Math.sqrt(num))); setNewNum(true); break
      case '1/x': setDisplay(num === 0 ? 'Error' : String(1 / num)); setNewNum(true); break
      case 'MC': setMemory(0); break
      case 'MR': setDisplay(String(memory)); setNewNum(true); break
      case 'MS': setMemory(num); setNewNum(true); break
      case 'M+': setMemory(memory + num); setNewNum(true); break
    }
  }

  const BTN = (label, style = {}) => (
    <button
      key={label}
      onClick={() => press(label)}
      style={{
        fontFamily: FONT, fontSize: 11,
        background: label === 'C' ? '#FF6666' : C.gray,
        cursor: 'default',
        outline: 'none',
        padding: '4px 2px',
        ...raised,
        ...style,
      }}
    >
      {label}
    </button>
  )

  const layout = [
    ['MC', 'MR', 'MS', 'M+'],
    ['←', 'CE', 'C', '±'],
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 8, background: C.gray }}>
      {/* Display */}
      <div style={{
        ...sunken,
        background: C.white,
        textAlign: 'right',
        padding: '4px 8px',
        fontFamily: '"Courier New", monospace',
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 1,
        overflow: 'hidden',
        minHeight: 32,
      }}>
        {display}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {layout.map((row, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
            {row.map(label => BTN(label, {
              background: ['/', '*', '-', '+', '='].includes(label)
                ? '#D4D0C8' : ['MC','MR','MS','M+'].includes(label)
                ? '#C8C8E8' : label === 'C'
                ? '#E8C8C8' : C.gray,
            }))}
          </div>
        ))}
        {/* Extra row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
          {['√', '%', '1/x', '±'].map(l => BTN(l, { background: '#D4D0C8' }))}
        </div>
      </div>

      {op && (
        <div style={{ fontFamily: FONT, fontSize: 10, color: C.darkGray, textAlign: 'center' }}>
          {prev} {op}
        </div>
      )}
    </div>
  )
}
