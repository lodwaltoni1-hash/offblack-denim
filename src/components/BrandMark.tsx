export function BrandLogoMark({ className = 'ob-logo-mark' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="1.5" y="1.5" width="29" height="29" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6" y="7" width="7" height="18" fill="currentColor" />
      <rect x="19" y="7" width="7" height="18" fill="currentColor" />
      <line x1="13" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.8" />
      <line x1="13" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="1.8" />
      <line x1="13" y1="20" x2="19" y2="20" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

const WORDMARK_LETTERS = 'OFFBLACK'.split('');

export function AnimatedWordmark({ size = 'header' }: { size?: 'header' | 'footer' }) {
  return (
    <span
      className="ob-wordmark"
      aria-label="OFFBLACK"
      style={size === 'footer' ? { fontSize: 'clamp(1.6rem, 3.2vw, 2.5rem)', letterSpacing: '0.18em' } : undefined}
    >
      {WORDMARK_LETTERS.map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          className="ob-wordmark-letter"
          style={{ animationDelay: `${idx * 45}ms` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}
