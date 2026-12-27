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
