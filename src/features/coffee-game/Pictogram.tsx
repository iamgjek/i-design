const icons = [
  [
    <g>
      <rect x="15" y="9" width="54" height="49" rx="5" fill="#fff" />
      <path d="M15 21h54M23 15h1m5 0h1M25 31h28M25 40h17" />
      <circle cx="65" cy="43" r="16" fill="#ffbf51" />
      <path d="M65 35v16m-8-8h16" />
    </g>,
    <g>
      <path d="M12 12h36v44H12z" fill="#fff" />
      <path d="M27 6h36v44H27z" fill="#ffdf9d" />
      <path d="M34 16h20m-20 9h13m-13 9h8" />
      <path strokeWidth="7" d="M71 47l12 12" />
      <circle cx="61" cy="37" r="15" fill="#fff" />
      <path d="M54 37l5 5 9-11" />
    </g>,
  ],
  [
    <g>
      <rect x="27" y="19" width="42" height="32" rx="5" fill="#ffbf51" />
      <path d="M27 30h42m-33 12h9M15 36C15 8 43 2 62 11m-2-8 4 9-10 2M81 32C81 60 53 66 34 57m2 8-4-9 10-2" />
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
      <path d="M8 16h47v33H8z" fill="#ffbf51" />
      <path d="M55 24h16l15 15v10H55z" fill="#fff" />
      <path d="M62 25v13h21M18 25l14 9 14-9M18 25h28v17H18z" />
      <circle cx="24" cy="50" r="8" fill="#fff" />
      <circle cx="69" cy="50" r="8" fill="#fff" />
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
