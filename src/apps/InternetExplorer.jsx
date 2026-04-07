import { useState, useRef, useCallback } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'

const HOME_URL = 'home'

// Sites that generally permit iframe embedding
const FAVORITES = [
  { label: 'The First Website (CERN, 1991)',  url: 'https://info.cern.ch/' },
  { label: 'Wikipedia — Windows 95',          url: 'https://en.wikipedia.org/wiki/Windows_95' },
  { label: 'Wikipedia — Main Page',           url: 'https://en.wikipedia.org/wiki/Main_Page' },
  { label: 'Internet Archive',                url: 'https://archive.org' },
  { label: 'Example Domain',                  url: 'https://example.com' },
  { label: 'Hacker News',                     url: 'https://news.ycombinator.com' },
  { label: 'Spartera',                        url: 'https://spartera.com' },
]

function ToolbarBtn({ children, onClick, title, disabled }) {
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: FONT, fontSize: 11,
        background: C.gray, color: disabled ? C.darkGray : C.black,
        ...raised,
        padding: '2px 6px',
        cursor: disabled ? 'default' : 'default',
        outline: 'none',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  )
}

function HomePage({ onNavigate }) {
  return (
    <div style={{ padding: 24, fontFamily: FONT, background: '#fff', height: '100%', overflow: 'auto' }}>
      <div style={{ maxWidth: 500 }}>
        {/* IE-style header */}
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20, borderBottom:`2px solid #000080`, paddingBottom:12 }}>
          <span style={{ fontSize: 32 }}>🌐</span>
          <div>
            <div style={{ fontSize:18, fontWeight:'bold', color:'#000080' }}>Windoors Internet Explorer</div>
            <div style={{ fontSize:11, color: C.darkGray }}>Version 5.0 — The Web at Your Fingertips</div>
          </div>
        </div>

        {/* Explore section */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontWeight:'bold', fontSize:13, color:'#000080', marginBottom:8, borderBottom:`1px solid #ccc`, paddingBottom:4 }}>
            📡 Explore the Internet
          </div>
          <div style={{ fontSize:11, color:'#444', marginBottom:12 }}>
            Type an address in the bar above, or click a link below to get started.
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            {FAVORITES.map((f,i) => (
              <div
                key={i}
                onClick={() => onNavigate(f.url)}
                style={{
                  display:'flex', alignItems:'center', gap:6,
                  color:'#000080', cursor:'default', padding:'3px 0',
                  textDecoration:'underline', fontSize:11,
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#E8E8FF'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <span>🔗</span>
                <span>{f.label}</span>
                <span style={{ color:C.darkGray, textDecoration:'none', fontSize:10 }}>— {f.url}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Note about iframe restrictions */}
        <div style={{ marginTop:16, padding:'8px 12px', background:'#FFF8DC', border:'1px solid #ccc', fontSize:10, color:'#666' }}>
          ⚠️ Some websites block embedding in other pages. If a site shows an error,
          it has restricted embedding access — this is normal browser security behaviour.
        </div>
      </div>
    </div>
  )
}

export default function InternetExplorer() {
  const [history, setHistory]   = useState([HOME_URL])
  const [histIdx, setHistIdx]   = useState(0)
  const [inputUrl, setInputUrl] = useState('')
  const [loading, setLoading]   = useState(false)
  const [blocked, setBlocked]   = useState(false)
  const [favOpen, setFavOpen]   = useState(false)
  const iframeRef = useRef(null)

  const currentUrl = history[histIdx]
  const isHome     = currentUrl === HOME_URL
  const canBack    = histIdx > 0
  const canFwd     = histIdx < history.length - 1

  const navigate = useCallback((url) => {
    if (!url || url === HOME_URL) {
      const next = history.slice(0, histIdx+1)
      next.push(HOME_URL)
      setHistory(next)
      setHistIdx(next.length-1)
      setInputUrl('')
      setBlocked(false)
      return
    }

    let full = url.trim()
    if (!full.startsWith('http://') && !full.startsWith('https://')) full = 'https://' + full

    const next = history.slice(0, histIdx+1)
    next.push(full)
    setHistory(next)
    setHistIdx(next.length-1)
    setInputUrl(full)
    setLoading(true)
    setBlocked(false)
  }, [history, histIdx])

  const goBack  = () => { setHistIdx(i => i-1); setBlocked(false); setLoading(true) }
  const goFwd   = () => { setHistIdx(i => i+1); setBlocked(false); setLoading(true) }
  const goHome  = () => navigate(HOME_URL)
  const refresh = () => { setLoading(true); setBlocked(false); if (iframeRef.current) iframeRef.current.src = iframeRef.current.src }

  const handleSubmit = e => {
    e.preventDefault()
    navigate(inputUrl || HOME_URL)
  }

  const handleIframeLoad = () => setLoading(false)
  const handleIframeError = () => { setLoading(false); setBlocked(true) }

  const displayUrl = isHome ? 'about:blank' : history[histIdx]

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%', background:C.gray }}>
      {/* Menu bar */}
      <div style={{ display:'flex', borderBottom:`1px solid ${C.darkGray}`, padding:'1px 0', flexShrink:0 }}>
        {['File','Edit','View','Favorites','Tools','Help'].map(m => (
          <div
            key={m}
            onClick={() => m === 'Favorites' && setFavOpen(f => !f)}
            style={{ padding:'2px 8px', fontFamily:FONT, fontSize:11, cursor:'default' }}
            onMouseEnter={e => e.currentTarget.style.background = C.navy + ', color: #fff'}
          >
            {m}
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display:'flex', alignItems:'center', gap:4, padding:'2px 4px', borderBottom:`1px solid ${C.darkGray}`, flexShrink:0 }}>
        <ToolbarBtn title="Back"    onClick={goBack}  disabled={!canBack}>◀ Back</ToolbarBtn>
        <ToolbarBtn title="Forward" onClick={goFwd}   disabled={!canFwd}>Forward ▶</ToolbarBtn>
        <ToolbarBtn title="Stop"    onClick={() => setLoading(false)} disabled={!loading}>■ Stop</ToolbarBtn>
        <ToolbarBtn title="Refresh" onClick={refresh}>↻ Refresh</ToolbarBtn>
        <ToolbarBtn title="Home"    onClick={goHome}>🏠 Home</ToolbarBtn>
        <div style={{ width:1, height:20, ...sunken, margin:'0 2px' }} />
        <ToolbarBtn title="Favorites" onClick={() => setFavOpen(f => !f)}>⭐ Favorites</ToolbarBtn>
      </div>

      {/* Address bar */}
      <form
        onSubmit={handleSubmit}
        style={{ display:'flex', alignItems:'center', gap:4, padding:'2px 4px', borderBottom:`1px solid ${C.darkGray}`, flexShrink:0 }}
      >
        <span style={{ fontFamily:FONT, fontSize:11, whiteSpace:'nowrap' }}>Address</span>
        <div style={{ ...sunken, flex:1, background:'#fff', display:'flex', alignItems:'center', padding:'0 4px' }}>
          <span style={{ fontSize:14, marginRight:4 }}>{loading ? '⌛' : isHome ? '🌐' : '📄'}</span>
          <input
            value={inputUrl}
            onChange={e => setInputUrl(e.target.value)}
            placeholder="Type a web address and press Enter"
            style={{
              flex:1, border:'none', outline:'none',
              fontFamily:FONT, fontSize:11, background:'transparent',
            }}
          />
        </div>
        <button type="submit" style={{ fontFamily:FONT, fontSize:11, ...raised, padding:'2px 8px', cursor:'default', outline:'none' }}>
          Go
        </button>
      </form>

      {/* Main content area */}
      <div style={{ flex:1, display:'flex', overflow:'hidden', position:'relative' }}>
        {/* Favorites panel */}
        {favOpen && (
          <div style={{
            width:200, flexShrink:0, borderRight:`1px solid ${C.darkGray}`,
            background:C.gray, padding:4, overflow:'auto',
          }}>
            <div style={{ fontFamily:FONT, fontSize:11, fontWeight:'bold', padding:'4px 8px', background:C.navy, color:'#fff', marginBottom:4 }}>
              ⭐ Favorites
            </div>
            {FAVORITES.map((f,i) => (
              <div
                key={i}
                onClick={() => { navigate(f.url); setFavOpen(false) }}
                style={{ padding:'3px 8px', fontFamily:FONT, fontSize:11, cursor:'default', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}
                onMouseEnter={e => e.currentTarget.style.background = C.navy + ', color: #fff'}
                title={f.url}
              >
                🔗 {f.label}
              </div>
            ))}
          </div>
        )}

        {/* Page content */}
        <div style={{ flex:1, overflow:'hidden', position:'relative' }}>
          {isHome && <HomePage onNavigate={navigate} />}

          {!isHome && blocked && (
            <div style={{ padding:32, fontFamily:FONT, fontSize:11, background:'#fff', height:'100%' }}>
              <div style={{ fontSize:20, marginBottom:16 }}>🚫</div>
              <div style={{ fontSize:14, fontWeight:'bold', marginBottom:8 }}>This page cannot be displayed</div>
              <div style={{ color:C.darkGray, marginBottom:12 }}>
                The website at <b>{displayUrl}</b> has restricted embedding in other pages
                (X-Frame-Options / Content-Security-Policy).
              </div>
              <div style={{ marginBottom:16 }}>
                <a href={displayUrl} target="_blank" rel="noopener noreferrer"
                  style={{ color:'#000080' }}>
                  Open {displayUrl} in a new tab →
                </a>
              </div>
              <button onClick={goBack} disabled={!canBack} style={{ fontFamily:FONT, fontSize:11, ...raised, padding:'2px 10px', cursor:'default', outline:'none' }}>
                ◀ Back
              </button>
            </div>
          )}

          {!isHome && !blocked && (
            <iframe
              ref={iframeRef}
              src={displayUrl}
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              style={{ width:'100%', height:'100%', border:'none', display:'block' }}
              title="browser"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          )}

          {/* Loading overlay */}
          {loading && !isHome && (
            <div style={{
              position:'absolute', bottom:0, left:0, right:0,
              height:3, background:'#000080',
              animation:'ie-load 1.5s ease-in-out infinite',
            }} />
          )}
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        borderTop:`1px solid ${C.darkGray}`, padding:'2px 8px',
        fontFamily:FONT, fontSize:11, flexShrink:0, display:'flex', gap:12,
      }}>
        <span style={{ flex:1 }}>
          {loading ? '⌛ Opening page...' : blocked ? '✖ Page cannot be displayed' : isHome ? '✔ Done' : '✔ Done'}
        </span>
        <span style={{ color:C.darkGray }}>🌐 Internet</span>
      </div>

      <style>{`@keyframes ie-load { 0%{transform:scaleX(0);transform-origin:left} 50%{transform:scaleX(1);transform-origin:left} 51%{transform-origin:right} 100%{transform:scaleX(0);transform-origin:right} }`}</style>
    </div>
  )
}
