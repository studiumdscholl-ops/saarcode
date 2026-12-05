/** Saarcode logo mark: "</>" on tomato red (design 4, chosen 2026-12-05; may change later). */
export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="brand-mark">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="var(--color-logo)" />
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 20 L10 32 L22 44" />
        <path d="M42 20 L54 32 L42 44" />
        <path d="M36 16 L28 48" />
      </g>
    </svg>
  );
}
