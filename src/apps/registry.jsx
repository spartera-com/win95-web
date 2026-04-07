import Notepad    from './Notepad'
import Minesweeper from './Minesweeper'
import Paint       from './Paint'
import Calculator  from './Calculator'
import DosPrompt   from './DosPrompt'
import MyComputer  from './MyComputer'
import About       from './About'
import RecycleBin  from './RecycleBin'

/**
 * Central app registry.
 * To add a new app:
 *   1. Create src/apps/MyApp.jsx
 *   2. Add an entry here
 *   3. Optionally add a DesktopIcon in Desktop.jsx
 */
export const APP_REGISTRY = {
  notepad: {
    id:        'notepad',
    title:     'Notepad',
    icon:      '📝',
    w:         480,
    h:         340,
    component: Notepad,
    multi:     true,          // allow multiple instances
  },
  minesweeper: {
    id:        'minesweeper',
    title:     'Minesweeper',
    icon:      '💣',
    w:         250,
    h:         340,
    component: Minesweeper,
    multi:     false,
  },
  paint: {
    id:        'paint',
    title:     'Paint',
    icon:      '🎨',
    w:         680,
    h:         480,
    component: Paint,
    multi:     false,
  },
  calculator: {
    id:        'calculator',
    title:     'Calculator',
    icon:      '🔢',
    w:         220,
    h:         280,
    component: Calculator,
    multi:     false,
  },
  dosprompte: {
    id:        'dosprompte',
    title:     'MS-DOS Prompt',
    icon:      '🖥️',
    w:         580,
    h:         360,
    component: DosPrompt,
    multi:     true,
  },
  mycomputer: {
    id:        'mycomputer',
    title:     'My Computer',
    icon:      '💻',
    w:         420,
    h:         320,
    component: MyComputer,
    multi:     false,
  },
  about: {
    id:        'about',
    title:     'About Windoors 95',
    icon:      '❓',
    w:         380,
    h:         360,
    component: About,
    multi:     false,
  },
  recycle: {
    id:        'recycle',
    title:     'Recycle Bin',
    icon:      '🗑️',
    w:         380,
    h:         280,
    component: RecycleBin,
    multi:     false,
  },
}

export const getApp = id => APP_REGISTRY[id]
