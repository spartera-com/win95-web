// Windoors 95 logo — 4 colored panes in a stylized W shape
// Deliberately original; not Microsoft's logo
export default function WindoorsLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      {/* Top-left pane — red */}
      <polygon points="2,2 15,4 15,15 2,13" fill="#CC2200" />
      {/* Top-right pane — green */}
      <polygon points="17,4 30,2 30,13 17,15" fill="#228B22" />
      {/* Bottom-left pane — blue */}
      <polygon points="2,17 15,17 15,28 2,30" fill="#0033CC" />
      {/* Bottom-right pane — yellow */}
      <polygon points="17,17 30,17 30,30 17,28" fill="#CC9900" />
    </svg>
  )
}
