import { useId } from 'react';

/**
 * Amanah mark: a deep green seal with a gold ring, a monogram "A" and a gold leaf as the crossbar
 * (trust that grows). Keep in sync with public/icon.svg.
 */
export function LogoMark({ size = 40 }: { size?: number }) {
  const uid = 'amanah' + useId().replace(/:/g, '');
  return (
    <svg className="logomark" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a9468" />
          <stop offset=".55" stopColor="#0f5a40" />
          <stop offset="1" stopColor="#062a1f" />
        </linearGradient>
        <linearGradient id={`${uid}o`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dfa6" />
          <stop offset=".5" stopColor="#c9a24d" />
          <stop offset="1" stopColor="#f0d58f" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill={`url(#${uid}g)`} />
      <circle className="logoring" cx="32" cy="32" r="28.500" fill="none" stroke={`url(#${uid}o)`} strokeWidth="1.600" />
      <path className="logoA" d="M18.500 47.500L32 15l13.500 32.500" fill="none" stroke="#f8f4ea" strokeWidth="4.400" strokeLinecap="round" strokeLinejoin="round" />
      <path className="logoleaf" d="M23.800 39.500C27 33.500 37 33.500 40.200 39.500C37 45.500 27 45.500 23.800 39.500z" fill={`url(#${uid}o)`} />
      <path d="M26 39.500h12" stroke="#0f5a40" strokeWidth="1" strokeLinecap="round" opacity=".55" />
      <path className="logospark" d="M47.500 14.500l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200z" fill="#f3dfa6" />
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
