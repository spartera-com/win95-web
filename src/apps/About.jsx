import { useState, useEffect } from 'react'
import { C, FONT, raised, sunken } from '../utils/theme'
import WindoorsLogo from '../components/WindoorsLogo'
import Button from '../components/ui/Button'

export default function About() {
  const [mem, setMem] = useState('Calculating...')
  const [tab, setTab] = useState('general')

  useEffect(() => {
    if (performance?.memory) {
      setMem(`${Math.round(performance.memory.usedJSHeapSize / 1024 / 1024)} MB used / ${Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)} MB limit`)
    } else {
      setMem('~20 MB (estimate)')
    }
  }, [])

  const tabs = ['General', 'Legal', 'Credits']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 12, gap: 10 }}>
      {/* Header */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <WindoorsLogo size={52} />
        <div>
          <div style={{ fontFamily: '"Times New Roman", serif', fontSize: 22, fontWeight: 'normal' }}>Windoors 95</div>
          <div style={{ fontFamily: FONT, fontSize: 11, color: C.darkGray }}>Version 4.00.950</div>
          <div style={{ fontFamily: FONT, fontSize: 11, color: C.darkGray }}>Open Source Edition</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: `2px solid ${C.darkGray}` }}>
        {tabs.map(t => (
          <div
            key={t}
            onClick={() => setTab(t.toLowerCase())}
            style={{
              padding: '3px 12px',
              fontFamily: FONT,
              fontSize: 11,
              cursor: 'default',
              userSelect: 'none',
              background: tab === t.toLowerCase() ? C.gray : '#B0B0B0',
              borderTop: `2px solid ${tab === t.toLowerCase() ? C.white : C.darkGray}`,
              borderLeft: `2px solid ${tab === t.toLowerCase() ? C.white : C.darkGray}`,
              borderRight: `2px solid ${tab === t.toLowerCase() ? C.darkGray : C.white}`,
              marginBottom: tab === t.toLowerCase() ? -2 : 0,
              zIndex: tab === t.toLowerCase() ? 1 : 0,
              position: 'relative',
            }}
          >
            {t}
          </div>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ flex: 1, ...sunken, background: C.white, padding: 12, overflow: 'auto', fontFamily: FONT, fontSize: 11, lineHeight: '1.6' }}>
        {tab === 'general' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div><b>Operating System:</b> Windoors 95 (Simulation)</div>
            <div><b>Version:</b> 4.00.950 Build 1995</div>
            <div><b>Registered To:</b> Spartera User</div>
            <div><b>Organization:</b> Spartera Systems</div>
            <div style={{ marginTop: 8, ...sunken, background: '#F0F0F0', padding: 8 }}>
              <div><b>Memory (JS Heap):</b></div>
              <div style={{ color: C.darkGray }}>{mem}</div>
            </div>
            <div style={{ ...sunken, background: '#F0F0F0', padding: 8 }}>
              <div><b>Browser / Platform:</b></div>
              <div style={{ color: C.darkGray, wordBreak: 'break-all' }}>{navigator.userAgent.slice(0, 80)}...</div>
            </div>
          </div>
        )}
        {tab === 'legal' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div><b>License: MIT</b></div>
            <div>This software is open source and free to use, modify, and distribute.</div>
            <div style={{ marginTop: 4 }}>
              Windoors 95 is a <b>simulation</b> — a creative, original recreation of a retro GUI
              aesthetic. It does not contain any Microsoft code, binaries, or assets. It is not
              affiliated with or endorsed by Microsoft Corporation.
            </div>
            <div>"Windows" and "Windows 95" are trademarks of Microsoft Corporation.</div>
            <div style={{ marginTop: 4, color: C.darkGray }}>
              GitHub: github.com/your-org/win95-web
            </div>
          </div>
        )}
        {tab === 'credits' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div><b>Built with:</b></div>
            <div>• React 18</div>
            <div>• Vite 5</div>
            <div>• Pure CSS (no UI library)</div>
            <div>• Web Audio API (synthesized sounds)</div>
            <div style={{ marginTop: 8 }}><b>Inspired by:</b></div>
            <div>• felixrieseberg/windows95 (Electron + v86)</div>
            <div>• copy/v86 (x86 emulator in JS)</div>
            <div>• win95.ajf.me (DOSBox in browser)</div>
            <div style={{ marginTop: 8 }}><b>Concept & Architecture:</b></div>
            <div>• Spartera Systems — spartera.com</div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Button style={{ minWidth: 80 }} onClick={() => {}}>OK</Button>
      </div>
    </div>
  )
}
