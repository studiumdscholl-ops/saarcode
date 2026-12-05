/** Saarcode logo mark: "sc" monogram in a seal (design I, chosen 2026-12-05). */
export function LogoMark({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="brand-mark">
      <circle cx="32" cy="32" r="30" fill="var(--color-logo-bg)" stroke="var(--color-logo)" strokeWidth="3" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="var(--color-logo)" strokeWidth="1" />
      <text
        x="32"
        y="41"
        textAnchor="middle"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontStyle="italic"
        fontWeight="700"
        fontSize="26"
        fill="var(--color-logo)"
      >
        sc
      </text>
    </svg>
  );
}
