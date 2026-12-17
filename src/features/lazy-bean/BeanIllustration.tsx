import styles from './LazyBean.module.css'
export function BeanIllustration() {
  return (
    <svg
      viewBox={'0 0 600 565'}
      fill={'none'}
      stroke={'#291d16'}
      strokeWidth={'5'}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
      aria-hidden={'true'}
    >
      {'\n'}
      <defs>
        <pattern id={'dots'} width={'6'} height={'6'} patternUnits={'userSpaceOnUse'}>
          <circle cx={'2'} cy={'2'} r={'1.3'} fill={'#441f10'} stroke={'none'}></circle>
        </pattern>
        {'\n'}
        <path id={'star'} d={'M0 -25Q3 -2 21 0Q3 3 0 25Q-3 2 -21 0Q-3 -2 0 -25Z'}></path>
        {'\n'}
        <g id={'shoe'} fill={'#ff612c'}>
          <path d={'M0 0L47 2Q61 28 80 16C130 -7 150 45 135 59Q114 76 0 64Q-14 46 0 0Z'}></path>
          <path d={'M-4 49Q94 63 139 45Q146 65 126 69Q80 77 -5 63Z'} fill={'#fff4da'}></path>
          <path d={'M89 15Q110 22 106 52Q123 52 140 45Q136 3 89 15'} fill={'#fff4da'}></path>
          <path d={'M47 20l10 -7M59 26l10 -8M72 29l9 -9'}></path>
          <circle cx={'20'} cy={'29'} r={'8'} fill={'#fff4da'}></circle>
        </g>
      </defs>
      {'\n'}
      <circle cx={'299'} cy={'271'} r={'220'} fill={'#ffbe48'} stroke={'none'}></circle>
      <path
        d={'M95 357C-108 327 256 64 516 110C713 149 327 424 76 377'}
        strokeWidth={'2'}
        strokeDasharray={'6 10'}
      ></path>
      {'\n'}
      <ellipse
        cx={'309'}
        cy={'515'}
        rx={'180'}
        ry={'12'}
        fill={'url(#dots)'}
        stroke={'none'}
      ></ellipse>
      {'\n'}
      <use href={'#star'} x={'107'} y={'153'} fill={'#291d16'}></use>
      <use href={'#star'} x={'490'} y={'74'} fill={'#ff612c'}></use>
      <use href={'#star'} x={'554'} y={'342'} fill={'#291d16'}></use>
      {'\n'}
      <g className={styles.walk}>
        <path d={'M271 345Q219 442 146 395M331 343Q351 410 424 443'} strokeWidth={'33'}></path>
        {'\n'}
        <use href={'#shoe'} transform={'translate(135 368) rotate(59)'}></use>
        <use href={'#shoe'} transform={'translate(385 438) rotate(-25)'}></use>
        {'\n'}
        <g transform={'rotate(-10 300 240)'}>
          {'\n'}
          <path d={'M196 200C60 114 60 335 229 307'} strokeWidth={'45'}></path>
          <path d={'M196 200C60 114 60 335 229 307'} stroke={'#fff6de'} strokeWidth={'33'}></path>
          {'\n'}
          <path d={'M176 166L186 250C198 414 425 418 432 242L437 166Z'} fill={'#fff8e5'}></path>
          {'\n'}
          <path
            d={'M184 184Q198 385 377 346Q206 435 184 184'}
            fill={'url(#dots)'}
            stroke={'none'}
          ></path>
          {'\n'}
          <ellipse cx={'306'} cy={'166'} rx={'131'} ry={'41'} fill={'#fff5de'}></ellipse>
          <ellipse cx={'306'} cy={'170'} rx={'114'} ry={'28'} fill={'#512416'}></ellipse>
          {'\n'}
          <path d={'M228 175q28 -17 72 -14m12 1h12'} stroke={'#f7bd78'}></path>
          {'\n'}
          <g className={styles.steam} strokeWidth={'7'}>
            <path
              d={'M263 110C222 76 290 76 258 40M315 105C266 62 353 57 310 12M361 103Q343 91 367 65'}
            ></path>
          </g>
          {'\n'}
          <g fill={'#291d16'} className={styles.eyes}>
            <ellipse cx={'319'} cy={'251'} rx={'8'} ry={'22'}></ellipse>
            <ellipse cx={'373'} cy={'248'} rx={'8'} ry={'22'}></ellipse>
          </g>
          {'\n'}
          <path d={'M298 283Q338 339 386 278M290 289l16 -13M379 274l14 9'}></path>
          {'\n'}
          <path d={'M277 265l-7 10m19 -10l-7 10m124 -16l-6 11'} stroke={'#f65d29'}></path>
        </g>
        {'\n'}
        <path d={'M211 246Q158 254 117 320M428 235Q483 282 517 187'} strokeWidth={'21'}></path>
        {'\n'}
        <g className={styles.file}>
          <path d={'M85 272L191 301L152 410L49 379Z'} fill={'#ffa88b'}></path>
          <path d={'M64 264L180 280L163 392L46 378Z'} fill={'#fff7df'}></path>
          <path d={'M85 293l67 10m-70 9l66 10m-68 10l37 6'} strokeWidth={'4'}></path>
          {'\n'}
          <path
            d={
              'M68 298C30 276 13 337 51 346Q68 352 85 342Q96 331 84 323Q94 315 84 308Q83 300 68 298Z'
            }
            fill={'#fff7df'}
          ></path>
          <path d={'M84 323l-20 -3M84 308l-17 -2'} strokeWidth={'3'}></path>
        </g>
        {'\n'}
        <path
          d={
            'M493 192Q483 174 480 160Q471 133 495 144L505 154L510 116Q515 94 528 111L527 145L549 121Q568 108 568 131L547 157Q578 142 572 166L554 190Q528 214 493 192Z'
          }
          fill={'#fff7df'}
        ></path>
        <path d={'M506 156q18 2 17 22'} strokeWidth={'4'}></path>
        {'\n'}
      </g>
      <path d={'M39 419l42 -10M58 434l26 -9M555 91l15 -20m0 29l20 -7'} strokeWidth={'4'}></path>
    </svg>
  )
}
