// Synthesized sounds — no audio files needed
const getCtx = () => new (window.AudioContext || window.webkitAudioContext)()

const playTone = (ctx, freq, start, duration, gainVal = 0.25, type = 'sine') => {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, ctx.currentTime + start)
  gain.gain.linearRampToValueAtTime(gainVal, ctx.currentTime + start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration)
  osc.start(ctx.currentTime + start)
  osc.stop(ctx.currentTime + start + duration + 0.05)
}

// Approximation of the classic Win95 startup chord
export const playStartupSound = () => {
  try {
    const ctx = getCtx()
    // Rising chord: E3 A3 C#4 E4 A4
    const notes = [
      [164.81, 0.0, 0.8, 0.18],
      [220.00, 0.15, 0.8, 0.15],
      [277.18, 0.3,  0.9, 0.15],
      [329.63, 0.45, 1.0, 0.18],
      [440.00, 0.6,  1.2, 0.18],
      [659.25, 0.8,  1.4, 0.20],
    ]
    notes.forEach(([freq, start, dur, vol]) => playTone(ctx, freq, start, dur, vol))
  } catch { /* audio blocked by browser policy, silent fail */ }
}

export const playClickSound = () => {
  try {
    const ctx = getCtx()
    playTone(ctx, 1200, 0, 0.03, 0.08, 'square')
  } catch {}
}

export const playErrorSound = () => {
  try {
    const ctx = getCtx()
    playTone(ctx, 330, 0,   0.12, 0.3, 'square')
    playTone(ctx, 247, 0.1, 0.12, 0.3, 'square')
  } catch {}
}

export const playMenuSound = () => {
  try {
    const ctx = getCtx()
    playTone(ctx, 800, 0, 0.04, 0.06)
  } catch {}
}
