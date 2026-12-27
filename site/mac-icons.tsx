/** Icons that fill their whole tile in the dock. */
const tile = { width: "100%", height: "100%", display: "block" } as const;

export const BoraIcon = () => (
  <svg viewBox="0 0 64 64" style={tile} aria-hidden="true"><rect width="64" height="64" rx="15" fill="#1c1a18" /><path d="M16 21h22a6 6 0 0 1 0 12H23M16 33h25a6 6 0 0 1 0 12H16" fill="none" stroke="#f4f0e6" strokeWidth="4.6" strokeLinecap="round" /></svg>
);
export const SafariIcon = () => (
  <svg viewBox="0 0 64 64" style={tile} aria-hidden="true">
    <defs><linearGradient id="bora-safari" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#1fc8fb" /><stop offset="1" stopColor="#1d6ff2" /></linearGradient></defs>
    <rect width="64" height="64" rx="15" fill="#fdfdfd" /><circle cx="32" cy="32" r="26" fill="url(#bora-safari)" />
    <circle cx="32" cy="32" r="22.5" fill="none" stroke="#fff" strokeWidth="3.6" strokeDasharray="0.7 2.227" opacity="0.9" />
    <path d="M48 16 34.6 34.6 29.4 29.4Z" fill="#ff4b3e" /><path d="M16 48 29.4 29.4l5.2 5.2Z" fill="#fff" />
  </svg>
);

/* The apps on the desk of who made this, drawn after their real icons. Their tile goes from 51 to 461 */
const real = "51 51 410 410";
export const RexIcon = () => (
  <svg viewBox={real} style={tile} aria-hidden="true">
    <defs><radialGradient id="bora-rex" gradientUnits="userSpaceOnUse" cx="350" cy="126" r="322"><stop stopColor="#fbe000" /><stop offset="0.36" stopColor="#fc6c18" /><stop offset="0.72" stopColor="#d463cf" /><stop offset="0.8" stopColor="#c564f3" /><stop offset="0.95" stopColor="#39b0fa" /><stop offset="1" stopColor="#1fd0ff" /></radialGradient><linearGradient id="bora-rex-tile" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#262626" /><stop offset="0.3" stopColor="#181818" /><stop offset="1" stopColor="#0d0d0d" /></linearGradient></defs>
    <rect x="51" y="51" width="410" height="410" rx="96" fill="url(#bora-rex-tile)" /><rect x="53" y="53" width="406" height="406" rx="94" fill="none" stroke="#fff" strokeOpacity="0.13" strokeWidth="3" />
    <path d="M200 116c2-22 7-37 17-37 13 1 21 13 31 23 14-3 27-5 42-4 80 0 140 47 140 109 0 68-40 115-110 124l-2 25c-10 44-43 70-86 70-42 0-77-26-91-60-19-2-31-14-31-25 0-16 20-15 20-30 0-17-39-19-39-40 0-19 27-19 27-35 0-19-28-26-28-43 0-23 48-5 50-28 1-17-6-25-6-37 2-18 26-12 42-5 14 3 23 1 24-7Z" fill="url(#bora-rex)" />
    <ellipse cx="218" cy="274" rx="23" ry="30" transform="rotate(-8 218 274)" fill="#3b0d66" /><path d="M241 339c26 0 52-2 79-8l-2 25c-28-1-55-5-77-11-4-1-4-6 0-6Z" fill="#57207f" />
  </svg>
);
export const T3Icon = () => (
  <svg viewBox={real} style={tile} aria-hidden="true">
    <defs><linearGradient id="bora-t3" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#061230" /><stop offset="0.5" stopColor="#1b1750" /><stop offset="1" stopColor="#310d52" /></linearGradient><radialGradient id="bora-t3-glow" cx="0.7" cy="0.18" r="0.4"><stop stopColor="#2e3a86" /><stop offset="1" stopColor="#2e3a86" stopOpacity="0" /></radialGradient><linearGradient id="bora-t3-far" x1="0" y1="0" x2="0.6" y2="1"><stop stopColor="#4560b8" /><stop offset="1" stopColor="#6a4bb8" /></linearGradient><linearGradient id="bora-t3-near" x1="0" y1="0" x2="1" y2="0.6"><stop stopColor="#5a55c0" /><stop offset="1" stopColor="#6d379c" /></linearGradient><clipPath id="bora-t3-in"><rect x="51" y="51" width="410" height="410" rx="96" /></clipPath></defs>
    <g clipPath="url(#bora-t3-in)"><rect x="51" y="51" width="410" height="410" fill="url(#bora-t3)" /><rect x="51" y="51" width="410" height="410" fill="url(#bora-t3-glow)" />
      <path d="M243 265c6-18 18-27 36-28 2-32 26-50 56-48 14-28 52-52 126-34v110Z" fill="#6b3fa8" /><path d="M296 236c18-22 46-34 78-28 8-36 44-60 87-57v114H296Z" fill="#4e64bd" /><path d="M364 208c14-26 52-46 97-36v93H330c-2-30 12-50 34-57Z" fill="#7183cd" opacity="0.7" />
      <path d="M51 281c70-12 136 28 152 100l20 80H51Z" fill="url(#bora-t3-far)" /><path d="M51 326c50-34 128-14 142 60l10 75H51Z" fill="#7480c8" opacity="0.8" />
      <path d="M95 432c4-38 40-60 76-54 10-42 46-56 82-52 56 4 98 42 101 98 26-2 46 14 58 37H51v-26c14-6 30-8 44-3Z" fill="url(#bora-t3-near)" /><path d="M150 418c14-34 48-50 86-46 44 4 78 28 88 52-60-14-110 6-174-6Z" fill="#7366c4" opacity="0.6" />
      <path d="M51 440c90-30 190-34 280-20 50 6 90 20 120 41H51Z" fill="#4c49b0" opacity="0.85" />
      <g fill="#fff"><circle cx="102" cy="104" r="2.6" /><circle cx="223" cy="91" r="2" /><circle cx="79" cy="275" r="1.8" /><circle cx="430" cy="334" r="2" /><path d="M147 117h2v4h4v2h-4v4h-2v-4h-4v-2h4z" opacity="0.8" /></g>
      <path d="M90 164h166v35h-60v156h-45V199H90ZM271 164h134v28l-43 49c33 5 52 27 52 57 0 37-31 61-76 61-32 0-60-9-77-22l19-33c16 11 35 18 56 18 22 0 34-9 34-24s-12-25-35-25h-23v-30l39-44h-80Z" fill="#f8f8fa" />
      <rect x="53" y="53" width="406" height="406" rx="94" fill="none" stroke="#a9b0ff" strokeOpacity="0.5" strokeWidth="4" /></g>
  </svg>
);
const night = (id: string) => <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#242424" /><stop offset="0.4" stopColor="#181818" /><stop offset="1" stopColor="#0e0e0e" /></linearGradient></defs><rect x="51" y="51" width="410" height="410" rx="96" fill={`url(#${id})`} /><rect x="53" y="53" width="406" height="406" rx="94" fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="3" /></>;
export const TailscaleIcon = () => (
  <svg viewBox={real} style={tile} aria-hidden="true">{night("bora-tail")}{[0, 1, 2].map((y) => [0, 1, 2].map((x) => <circle key={`${x}${y}`} cx={169 + x * 87.5} cy={168 + y * 88} r="29.5" fill={y === 1 || (y === 2 && x === 1) ? "#fafafa" : "#636363"} />))}</svg>
);
export const HeliumIcon = () => (
  <svg viewBox={real} style={tile} aria-hidden="true">{night("bora-helium")}<defs><linearGradient id="bora-helium-star" gradientUnits="userSpaceOnUse" x1="256" y1="106" x2="256" y2="405"><stop stopColor="#efeff1" /><stop offset="0.5" stopColor="#cfcfd2" /><stop offset="1" stopColor="#8a8a8d" /></linearGradient></defs>
    <path fill="url(#bora-helium-star)" d={[0, 60, 120, 180, 240, 300].map((turn) => { const at = (x: number, y: number) => { const a = (turn * Math.PI) / 180; return `${(256 + x * Math.cos(a) - y * Math.sin(a)).toFixed(1)} ${(256 + x * Math.sin(a) + y * Math.cos(a)).toFixed(1)}`; }; return `${turn ? "L" : "M"}${at(-15, -27)}L${at(-28, -128)}L${at(0, -150)}L${at(28, -128)}L${at(15, -27)}`; }).join("")+"Z"} /></svg>
);
