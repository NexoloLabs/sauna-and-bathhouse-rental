/* Register directly to the alpha bounds of bor-hero. The mullions, timber,
   two decks and the dark corners are not part of the window masks. */
export function EveningLight(){
 return <svg className="window-light" viewBox="0 0 1150 432.63" preserveAspectRatio="none" focusable="false" aria-hidden="true">
  <defs>
   <clipPath id="window-panes">
    <path d="M681 101 728 95V185L721 182 699 185 706 204 704 218 681 220Z M733 94 783 89V211L779 211 776 203 752 201 747 193 733 189Z M788 89 841 83V191L814 198 810 199 810 214H807V205H799V217H788Z M846 83 902 76V211H895L901 183 880 177 864 180 855 194 846 195Z"/>
    <path d="M802 266H822V335H802Z M829 266H849V335H829Z M855 265H888V369H869V334H855Z"/>
    <path className="west-glass" d="M205 155 230 151V212L215 213 218 238 205 240Z M234 151 262 148V217L247 212H234Z M267 147 302 143V210H280V224H267Z M306 143 335 139V209L325 207 320 214 306 212Z M342 265H366V322H342Z M371 265H404V330H371Z M410 264H446V330H410Z M451 263H485V336H451Z M559 261H614V332H559Z"/>
   </clipPath>
   <clipPath id="deck-echo">
    <path d="M793 376 889 378 896 398 785 395Z"/>
    <path className="west-glass" d="M343 366 485 370 491 384 338 381Z M551 373 614 375 623 389 547 387Z"/>
   </clipPath>
   <linearGradient id="warm-glass">
    <stop stopColor="#743918" stopOpacity="0"/>
    <stop offset=".23" stopColor="#6b3114" stopOpacity=".34"/>
    <stop offset=".55" stopColor="#ffe7ab" stopOpacity=".55"/>
    <stop offset=".79" stopColor="#ffba58" stopOpacity=".22"/>
    <stop offset="1" stopColor="#fb8b13" stopOpacity="0"/>
   </linearGradient>
  </defs>
  <g clipPath="url(#window-panes)"><rect className="fire-track" x="0" y="72" width="430" height="300" fill="url(#warm-glass)"/></g>
  <g clipPath="url(#deck-echo)" opacity=".8"><rect className="fire-track echo" x="0" y="359" width="489" height="40" fill="url(#warm-glass)"/></g>
 </svg>
}

export function LightSwitch(){
 return <button id="light-switch" type="button" aria-label="Пауза движения леса и света в окнах" aria-pressed="false" title="Приостановить движение леса и света">
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
   <path className="stop" fill="currentColor" d="M4 3h2.5v10H4ZM9.5 3H12v10H9.5Z"/>
   <path className="resume" fill="currentColor" d="M4 2.5 13 8 4 13.5Z"/>
  </svg>
 </button>
}

