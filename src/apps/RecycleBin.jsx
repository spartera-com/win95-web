import { useState } from 'react'
import { C, FONT } from '../utils/theme'
import Button from '../components/ui/Button'

export default function RecycleBin() {
  const [empty, setEmpty] = useState(true)
  const [items] = useState([
    { name: 'old_document.txt', size: '2 KB', deleted: '7/15/1995' },
    { name: 'AUTOEXEC.BAK', size: '1 KB', deleted: '8/20/1995' },
  ])
  const [showing, setShowing] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '4px 8px', borderBottom: `1px solid ${C.darkGray}`, display: 'flex', gap: 4 }}>
        <Button onClick={() => setShowing(!showing)} style={{ fontSize: 10, padding: '1px 8px' }}>
          {showing ? 'Empty Bin' : 'Restore Items'}
        </Button>
        <Button onClick={() => setShowing(false)} style={{ fontSize: 10, padding: '1px 8px' }}>Empty Recycle Bin</Button>
      </div>
      <div style={{ flex: 1, background: C.white, padding: 8, overflow: 'auto', fontFamily: FONT, fontSize: 11 }}>
        {!showing || empty ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: C.darkGray }}>
            <span style={{ fontSize: 48 }}>🗑️</span>
            <span style={{ marginTop: 8 }}>Recycle Bin is empty</span>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#E0E0E0' }}>
                {['Name','Size','Date Deleted'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '2px 8px', borderBottom: `1px solid ${C.darkGray}`, fontWeight: 'bold' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={i}>
                  <td style={{ padding: '3px 8px' }}>📄 {item.name}</td>
                  <td style={{ padding: '3px 8px' }}>{item.size}</td>
                  <td style={{ padding: '3px 8px' }}>{item.deleted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={{ padding: '2px 8px', borderTop: `1px solid ${C.darkGray}`, fontFamily: FONT, fontSize: 11 }}>
        {showing && !empty ? `${items.length} object(s)` : '0 object(s)'}
      </div>
    </div>
  )
}
