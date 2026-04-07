import { useState, useCallback } from 'react'
import BootScreen from './components/BootScreen'
import Desktop from './components/Desktop'
import { WindowProvider } from './context/WindowContext'
import WindoorsLogo from './components/WindoorsLogo'
import { C, FONT } from './utils/theme'

function ClickToStart({ onStart }) {
  return (
    <div
      onClick={onStart}
      style={{
        width: '100%', height: '100%',
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <WindoorsLogo size={72} />
      <div style={{
        fontFamily: '"Times New Roman", serif',
        fontSize: 36,
        color: '#fff',
        fontWeight: 'normal',
      }}>
        Windoors 95
      </div>
      <div style={{
        fontFamily: FONT,
        fontSize: 13,
        color: C.darkGray,
        marginTop: 8,
      }}>
        Click anywhere to start
      </div>
    </div>
  )
}

export default function App() {
  const [phase, setPhase] = useState('splash')   // splash | boot | desktop
  const [visible, setVisible] = useState(false)

  const handleStart = useCallback(() => {
    // User gesture unlocks AudioContext — boot screen sound will now work
    setPhase('boot')
  }, [])

  const handleBootComplete = useCallback(() => {
    setPhase('desktop')
    setTimeout(() => setVisible(true), 100)
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#000', overflow: 'hidden' }}>
      {phase === 'splash' && <ClickToStart onStart={handleStart} />}
      {phase === 'boot' && <BootScreen onComplete={handleBootComplete} />}
      {phase === 'desktop' && (
        <div style={{
          width: '100%', height: '100%',
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.6s ease-in',
        }}>
          <WindowProvider>
            <Desktop />
          </WindowProvider>
        </div>
      )}
    </div>
  )
}