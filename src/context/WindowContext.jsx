import { createContext, useContext, useReducer, useCallback } from 'react'

const WindowContext = createContext(null)

let globalZ = 100
let winIdSeq = 0
const MIN_W = 200, MIN_H = 120

function reducer(state, action) {
  switch (action.type) {
    case 'OPEN': {
      globalZ++
      const visibleCount = state.windows.filter(w => !w.minimized).length
      const cascade = (visibleCount % 10) * 22
      return {
        ...state,
        windows: [...state.windows, {
          id: action.id, appId: action.appId, title: action.title,
          x: action.x ?? (80 + cascade), y: action.y ?? (40 + cascade),
          w: action.w ?? 500, h: action.h ?? 380,
          z: globalZ, minimized: false, maximized: false,
        }],
      }
    }
    case 'CLOSE':
      return { ...state, windows: state.windows.filter(w => w.id !== action.id) }
    case 'FOCUS':
      globalZ++
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, z: globalZ } : w) }
    case 'MINIMIZE':
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: true } : w) }
    case 'MAXIMIZE':
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, maximized: !w.maximized } : w) }
    case 'RESTORE':
      globalZ++
      return { ...state, windows: state.windows.map(w => w.id === action.id ? { ...w, minimized: false, z: globalZ } : w) }
    case 'MOVE':
      return {
        ...state,
        windows: state.windows.map(w =>
          w.id === action.id ? { ...w, x: Math.max(0, action.x), y: Math.max(0, action.y) } : w
        ),
      }
    case 'RESIZE':
      return {
        ...state,
        windows: state.windows.map(w =>
          w.id === action.id ? {
            ...w,
            x: Math.max(0, action.x),
            y: Math.max(0, action.y),
            w: Math.max(MIN_W, action.w),
            h: Math.max(MIN_H, action.h),
          } : w
        ),
      }
    default:
      return state
  }
}

export function WindowProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { windows: [] })

  const openApp        = useCallback((appId, appDef) => {
    winIdSeq++
    const id = `${appId}-${winIdSeq}`
    dispatch({ type: 'OPEN', id, appId, title: appDef.title, w: appDef.w, h: appDef.h })
    return id
  }, [])

  const closeWindow    = useCallback(id => dispatch({ type: 'CLOSE',    id }), [])
  const focusWindow    = useCallback(id => dispatch({ type: 'FOCUS',    id }), [])
  const minimizeWindow = useCallback(id => dispatch({ type: 'MINIMIZE', id }), [])
  const maximizeWindow = useCallback(id => dispatch({ type: 'MAXIMIZE', id }), [])
  const restoreWindow  = useCallback(id => dispatch({ type: 'RESTORE',  id }), [])
  const moveWindow     = useCallback((id, x, y) => dispatch({ type: 'MOVE', id, x, y }), [])
  const resizeWindow   = useCallback((id, x, y, w, h) => dispatch({ type: 'RESIZE', id, x, y, w, h }), [])

  const activeWindowId = [...state.windows]
    .filter(w => !w.minimized)
    .sort((a, b) => b.z - a.z)[0]?.id

  return (
    <WindowContext.Provider value={{
      windows: state.windows, activeWindowId,
      openApp, closeWindow, focusWindow, minimizeWindow,
      maximizeWindow, restoreWindow, moveWindow, resizeWindow,
    }}>
      {children}
    </WindowContext.Provider>
  )
}

export const useWindows = () => useContext(WindowContext)
