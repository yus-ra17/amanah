import { useId } from 'react';

/**
 * Amanah mark: an arch (a doorway, a shawl held around someone) with a gold heart inside.
 * Reads as a boutique monogram. Keep in sync with public/icon.svg.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const id = 'amanah' + useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f2150" />
          <stop offset="1" stopColor="#3b0f27" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${id})`} />
      <path d="M17 49V32a15 15 0 0 1 30 0v17" fill="none" stroke="#f6efe6" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M32 45c-6.5-4.2-9.8-7.4-9.8-11a5 5 0 0 1 9.8-1.6 5 5 0 0 1 9.8 1.6c0 3.6-3.3 6.8-9.8 11z"
        fill="#d4ad63"
      />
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
