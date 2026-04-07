import { useState } from 'react'
import { C, FONT, raised, sunken } from '../../utils/theme'

export default function Button({ children, onClick, style = {}, active = false, disabled = false, title }) {
  const [pressed, setPressed] = useState(false)
  const isDown = pressed || active

  return (
    <button
      title={title}
      disabled={disabled}
      onMouseDown={() => !disabled && setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onClick={disabled ? undefined : onClick}
      style={{
        fontFamily: FONT,
        fontSize: 11,
        background: C.gray,
        color: disabled ? C.darkGray : C.black,
        cursor: disabled ? 'default' : 'default',
        outline: 'none',
        padding: '3px 10px',
        userSelect: 'none',
        ...(isDown ? { ...sunken, paddingTop: 4, paddingLeft: 11 } : raised),
        ...style,
      }}
    >
      {children}
    </button>
  )
}
