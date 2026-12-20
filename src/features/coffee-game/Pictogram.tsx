const icons = [
  [
    <g>
      <rect x="15" y="9" width="65" height="48" rx="5" fill="#fff" />
      <path d="M15 21h65M23 15h1m5 0h1M25 31h28M25 40h17" />
      <path fill="#ffbf51" d="M43 52l3-10 25-24 8 8-25 24zM65 24l8 8" />
    </g>,
    <g>
      <rect x="10" y="12" width="61" height="42" rx="5" fill="#fff" />
      <path d="M12 16l28 21 29-21" />
      <path strokeWidth="7" d="M71 47l12 12" />
      <circle cx="61" cy="37" r="15" fill="#ffbf51" />
      <path d="M61 29v9l6 3" />
    </g>,
  ],
  [
    <g>
      <rect x="13" y="5" width="34" height="57" rx="6" fill="#fff" />
      <path d="M26 12h8m-5 43h2" />
      <rect x="34" y="18" width="48" height="32" rx="4" fill="#ffbf51" />
      <path d="M36 21l22 16 22-16M66 59H45l6-5m-6 5 6 5" />
    </g>,
    <g>
      <rect x="12" y="8" width="72" height="51" rx="5" fill="#fff" />
      <path d="M12 20h72M20 14h1m5 0h1" />
      <circle cx="48" cy="39" r="14" fill="#b8d2b5" />
      <path d="M41 39l5 5 9-10" />
    </g>,
  ],
  [
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(' + i * 13 + ' ' + i * 10 + ')'}>
          <rect x="11" y="7" width="47" height="33" rx="3" fill={i === 2 ? '#ffbf51' : '#fff'} />
          <path d="M12 10l22 16 23-16" />
        </g>
      ))}
    </g>,
    <g>
      <rect x="14" y="8" width="54" height="52" rx="5" fill="#fff" />
      <path d="M22 21l3 3 6-7m-9 17 3 3 6-7m6-9h21M37 34h15M22 48h9" />
      <path fill="#ffbf51" d="M47 51q6-5 6-13a12 12 0 0 1 24 0q0 8 6 13z" />
      <path d="M65 25v-5m-5 36q5 8 10 0" />
    </g>,
  ],
]
export function Pictogram({ scene, choice }: { scene: number; choice: number }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 96 68"
      stroke="#291d16"
      fill="none"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="48" cy="61" rx="36" ry="4" fill="#291d16" opacity=".12" stroke="none" />
      {icons[scene][choice]}
    </svg>
  )
}
