import { useState, useCallback } from 'react'
import BootScreen from './components/BootScreen'
import Desktop    from './components/Desktop'
import { WindowProvider } from './context/WindowContext'

export default function App() {
  const [booted, setBooted] = useState(false)
  const [visible, setVisible] = useState(false)

  const handleBootComplete = useCallback(() => {
    setBooted(true)
    // Small delay so the fade-in starts after boot screen fades out
    setTimeout(() => setVisible(true), 100)
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#000', overflow: 'hidden' }}>
      {/* Boot screen */}
      {!booted && <BootScreen onComplete={handleBootComplete} />}

      {/* Desktop — fades in after boot */}
      {booted && (
        <div style={{
          width: '100%',
          height: '100%',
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
