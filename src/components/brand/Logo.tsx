import { useId } from 'react';

/**
 * Amanah mark: a monogram "A" in a deep green seal. The crossbar is a gold leaf,
 * a quiet sign of growth and trust. Keep in sync with public/icon.svg.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const id = 'amanah' + useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1f7a56" />
          <stop offset="1" stopColor="#0a3326" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill={`url(#${id})`} />
      <circle cx="32" cy="32" r="27.5" fill="none" stroke="#d9b873" strokeOpacity=".55" strokeWidth="1" />
      <path d="M19 47L32 16l13 31" fill="none" stroke="#f6f2e8" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24.500 38.500Q32 31 39.500 38.500Q32 45.500 24.500 38.500z" fill="#d9b873" />
    </svg>
  );
}

/** Mark plus the wordmark. */
export default function Logo({ size = 40, wordSize = '1.7rem' }: { size?: number; wordSize?: string }) {
  return (
    <span className="brand">
      <LogoMark size={size} />
      <span className="brandword" style={{ fontSize: wordSize }}>Amanah</span>
    </span>
  );
}
