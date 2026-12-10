export function HeroHeadphoneIllustration() {
  return (
    <svg role="img" aria-label="A product under inspection" viewBox="0 0 600 500" width="100%">
      <defs>
        <linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5C5766" />
          <stop offset=".5" stopColor="#1D1A22" />
          <stop offset="1" stopColor="#3C3845" />
        </linearGradient>
        <linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9D6DF" />
          <stop offset="1" stopColor="#8F8A99" />
        </linearGradient>
        <radialGradient id="hg3">
          <stop offset="0" stopColor="#BCA9F7" stopOpacity=".55" />
          <stop offset="1" stopColor="#BCA9F7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="headphone-halo" cx="300" cy="260" r="250" fill="url(#hg3)" />
      <g className="headphone-orbit" fill="none" stroke="#BDB8C9">
        <circle cx="300" cy="260" r="232" strokeDasharray="2 9" />
        <circle cx="300" cy="260" r="190" />
      </g>
      <g className="headphone-float">
      <path
        d="M165 285C150 60 450 60 435 285"
        fill="none"
        stroke="url(#hg1)"
        strokeWidth="36"
        strokeLinecap="round"
      />
      <path
        d="M178 250C178 100 422 100 422 250"
        fill="none"
        stroke="url(#hg2)"
        strokeWidth="7"
      />
      <rect x="128" y="236" width="92" height="152" rx="44" fill="url(#hg1)" />
      <rect x="204" y="250" width="34" height="124" rx="17" fill="url(#hg2)" />
      <rect x="380" y="236" width="92" height="152" rx="44" fill="url(#hg1)" />
      <rect x="362" y="250" width="34" height="124" rx="17" fill="url(#hg2)" />
      </g>
      <ellipse className="headphone-shadow" cx="300" cy="440" rx="170" ry="14" fill="#131117" opacity=".09" />
      <g fill="none" stroke="#51399F" strokeWidth="2.5">
        <path d="M104 150v-34h34M496 150v-34h-34M104 380v34h34M496 380v34h-34" />
      </g>
      <g fill="#fff" stroke="#51399F" strokeWidth="2">
        <circle cx="190" cy="150" r="6" />
        <circle cx="426" cy="300" r="6" />
        <circle cx="220" cy="350" r="6" />
      </g>
    </svg>
  );
}
