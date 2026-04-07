import { useRef, useState, useEffect } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import MenuBar from '../components/ui/MenuBar'

const PALETTE = [
  '#000000','#808080','#800000','#808000','#008000','#008080','#000080','#800080',
  '#C0C0C0','#FFFFFF','#FF0000','#FFFF00','#00FF00','#00FFFF','#0000FF','#FF00FF',
  '#FF8040','#804000','#80FF00','#004040','#0080FF','#8000FF','#FF0080','#FF8080',
  '#FFD700','#00CED1','#1E90FF','#DA70D6','#98FB98','#FFA07A','#20B2AA','#87CEEB',
]

const TOOLS = [
  { id: 'pencil',  icon: '✏️', label: 'Pencil' },
  { id: 'brush',   icon: '🖌️', label: 'Brush' },
  { id: 'eraser',  icon: '⬜', label: 'Eraser' },
  { id: 'fill',    icon: '🪣', label: 'Fill' },
  { id: 'line',    icon: '╱',  label: 'Line' },
  { id: 'rect',    icon: '▭',  label: 'Rectangle' },
  { id: 'ellipse', icon: '○',  label: 'Ellipse' },
  { id: 'text',    icon: 'A',  label: 'Text' },
]

const W = 600, H = 400

export default function Paint() {
  const canvasRef  = useRef(null)
  const [tool, setTool]       = useState('pencil')
  const [color, setColor]     = useState('#000000')
  const [bgColor, setBgColor] = useState('#FFFFFF')
  const [size, setSize]       = useState(2)
  const [drawing, setDrawing] = useState(false)
  const [startPos, setStartPos] = useState(null)
  const [snapshot, setSnapshot] = useState(null)
  const [fileName, setFileName] = useState('Untitled')
  const [isDirty, setIsDirty]   = useState(false)
  const [canvasSize, setCanvasSize] = useState({ w: W, h: H })

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, W, H)
  }, [])

  const getPos = e => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const floodFill = (ctx, x, y, fillColor) => {
    const imageData = ctx.getImageData(0, 0, W, H)
    const data = imageData.data
    const idx = (x, y) => (y * W + x) * 4
    const target = [data[idx(x,y)], data[idx(x,y)+1], data[idx(x,y)+2], data[idx(x,y)+3]]
    const fill = [
      parseInt(fillColor.slice(1,3),16),
      parseInt(fillColor.slice(3,5),16),
      parseInt(fillColor.slice(5,7),16), 255,
    ]
    if (target.every((v,i) => v === fill[i])) return
    const stack = [[x, y]]
    while (stack.length) {
      const [cx, cy] = stack.pop()
      if (cx < 0 || cx >= W || cy < 0 || cy >= H) continue
      const i = idx(cx, cy)
      if (!target.every((v, j) => data[i+j] === v)) continue
      data[i]=fill[0]; data[i+1]=fill[1]; data[i+2]=fill[2]; data[i+3]=fill[3]
      stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1])
    }
    ctx.putImageData(imageData, 0, 0)
    setIsDirty(true)
  }

  const onMouseDown = e => {
    const pos = getPos(e)
    setDrawing(true)
    setStartPos(pos)
    const ctx = canvasRef.current.getContext('2d')
    if (tool === 'fill') {
      floodFill(ctx, Math.round(pos.x), Math.round(pos.y), e.button === 2 ? bgColor : color)
      return
    }
    if (['line','rect','ellipse'].includes(tool)) {
      setSnapshot(ctx.getImageData(0, 0, W, H))
    }
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
  }

  const onMouseMove = e => {
    if (!drawing) return
    const pos = getPos(e)
    const ctx = canvasRef.current.getContext('2d')
    ctx.strokeStyle = tool === 'eraser' ? bgColor : color
    ctx.lineWidth   = tool === 'brush' ? size * 3 : tool === 'eraser' ? size * 5 : size
    ctx.lineCap     = 'round'
    ctx.lineJoin    = 'round'

    if (['pencil','brush','eraser'].includes(tool)) {
      ctx.lineTo(pos.x, pos.y)
      ctx.stroke()
      setIsDirty(true)
    } else if (tool === 'line' && snapshot) {
      ctx.putImageData(snapshot, 0, 0)
      ctx.beginPath(); ctx.moveTo(startPos.x, startPos.y); ctx.lineTo(pos.x, pos.y); ctx.stroke()
    } else if (tool === 'rect' && snapshot) {
      ctx.putImageData(snapshot, 0, 0)
      ctx.strokeRect(startPos.x, startPos.y, pos.x - startPos.x, pos.y - startPos.y)
    } else if (tool === 'ellipse' && snapshot) {
      ctx.putImageData(snapshot, 0, 0)
      ctx.beginPath()
      ctx.ellipse(
        (startPos.x + pos.x) / 2, (startPos.y + pos.y) / 2,
        Math.abs(pos.x - startPos.x) / 2, Math.abs(pos.y - startPos.y) / 2,
        0, 0, 2 * Math.PI
      )
      ctx.stroke()
    }
  }

  const onMouseUp = () => { setDrawing(false); setSnapshot(null); if (drawing) setIsDirty(true) }

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, W, H)
    setIsDirty(true)
  }

  const exportPNG = () => {
    const link = document.createElement('a')
    link.download = `${fileName || 'painting'}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  // ── MenuBar callbacks ────────────────────────────────────────────────────

  const handleSave = () => ({
    dataUrl: canvasRef.current.toDataURL('image/png'),
    tool, color, bgColor, size,
  })

  const handleLoad = (data, name) => {
    const img = new Image()
    img.onload = () => {
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, W, H)
      ctx.drawImage(img, 0, 0)
    }
    img.src = data.dataUrl
    setTool(data.tool   ?? 'pencil')
    setColor(data.color  ?? '#000000')
    setBgColor(data.bgColor ?? '#FFFFFF')
    setSize(data.size   ?? 2)
    setFileName(name)
    setIsDirty(false)
  }

  const handleNew = () => {
    if (isDirty && !confirm('Discard unsaved changes?')) return
    clearCanvas()
    setFileName('Untitled')
    setIsDirty(false)
  }

  const extraMenus = {
    Edit: [
      { label: 'Clear Canvas', action: clearCanvas },
      { label: 'Select All',   action: () => {} },
    ],
    Image: [
      { label: 'Export as PNG', action: exportPNG },
    ],
    View: [
      { label: `Tool: ${tool}`, action: () => {} },
    ],
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <MenuBar
        appId="paint"
        currentName={fileName}
        onNameChange={setFileName}
        isDirty={isDirty}
        onSave={handleSave}
        onLoad={handleLoad}
        onNew={handleNew}
        extraMenus={extraMenus}
        statusLeft={`Tool: ${tool}  |  FG: ${color}  |  BG: ${bgColor}`}
        statusRight={`${W} × ${H} px`}
      >
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden', paddingBottom: 28 }}>
          {/* Toolbar */}
          <div style={{ width: 52, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2, padding: 4, borderRight: `1px solid ${C.darkGray}` }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {TOOLS.map(t => (
                <button
                  key={t.id}
                  title={t.label}
                  onClick={() => setTool(t.id)}
                  style={{
                    width: 22, height: 22,
                    fontFamily: FONT, fontSize: t.id === 'text' ? 14 : 13, fontWeight: 'bold',
                    background: tool === t.id ? C.darkGray : C.gray,
                    cursor: 'default', outline: 'none',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    ...(tool === t.id ? sunken : raised),
                  }}
                >{t.icon}</button>
              ))}
            </div>

            {/* Size */}
            <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
              {[1,2,4,6].map(s => (
                <button key={s} onClick={() => setSize(s)} style={{
                  width: 22 + s * 2, height: 10, background: size === s ? C.navy : C.gray,
                  cursor: 'default', outline: 'none', ...(size === s ? sunken : raised),
                }} />
              ))}
            </div>

            {/* Color swatches */}
            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 32, height: 28 }}>
                <div style={{ position: 'absolute', right: 0, bottom: 0, width: 16, height: 16, background: bgColor, border: `1px solid ${C.darkGray}` }} />
                <div style={{ position: 'absolute', left: 0, top: 0, width: 16, height: 16, background: color, ...raised }} />
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div style={{ flex: 1, overflow: 'auto', background: '#808080' }}>
            <canvas
              ref={canvasRef}
              width={W} height={H}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              onContextMenu={e => e.preventDefault()}
              style={{ cursor: 'crosshair', display: 'block', margin: 8 }}
            />
          </div>
        </div>
      </MenuBar>

      {/* Color palette — pinned above status bar */}
      <div style={{
        position: 'absolute', bottom: 20, left: 52, right: 0,
        height: 26, background: C.gray,
        borderTop: `1px solid ${C.darkGray}`,
        display: 'flex', alignItems: 'center', padding: '0 4px', gap: 1,
      }}>
        {PALETTE.map(col => (
          <div
            key={col} title={col}
            onClick={() => setColor(col)}
            onContextMenu={e => { e.preventDefault(); setBgColor(col) }}
            style={{
              width: 14, height: 14, background: col, cursor: 'default', flexShrink: 0,
              outline: col === color ? '2px solid #fff' : col === bgColor ? '2px solid #000' : '1px solid #808080',
            }}
          />
        ))}
        <span style={{ fontFamily: FONT, fontSize: 9, marginLeft: 4, color: C.darkGray, whiteSpace: 'nowrap' }}>
          Left=FG  Right=BG
        </span>
      </div>
    </div>
  )
}
