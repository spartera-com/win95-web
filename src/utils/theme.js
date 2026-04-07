export const C = {
  gray:     '#C0C0C0',
  darkGray: '#808080',
  navy:     '#000080',
  teal:     '#008080',
  white:    '#FFFFFF',
  black:    '#000000',
  lgray:    '#D4D0C8',
  highlight:'#000080',
}

export const FONT = '"MS Sans Serif", "Microsoft Sans Serif", Tahoma, Arial, sans-serif'

// Classic 3D border helpers
export const raised = {
  borderStyle: 'solid',
  borderWidth: '2px',
  borderColor: `${C.white} ${C.darkGray} ${C.darkGray} ${C.white}`,
}

export const sunken = {
  borderStyle: 'solid',
  borderWidth: '2px',
  borderColor: `${C.darkGray} ${C.white} ${C.white} ${C.darkGray}`,
}

export const deepRaised = {
  borderStyle: 'solid',
  borderWidth: '2px',
  borderColor: `#DFDFDF ${C.black} ${C.black} #DFDFDF`,
  outline: `2px solid ${C.darkGray}`,
  outlineOffset: '-4px',
}

export const base = {
  fontFamily: FONT,
  fontSize: '11px',
  color: C.black,
  background: C.gray,
}
