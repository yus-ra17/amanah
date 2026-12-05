'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { LEXICON, type SignPose } from '@/lib/sign/lexicon';

/**
 * A small animated cartoon guide. She waves, presents, points at the caption and nods
 * while the text appears word by word in her speech bubble, like the voice reads it.
 *
 * Words found in the sign dictionary (lib/sign/lexicon.ts) are played as real signs.
 * Every other word gets an ordinary presenting gesture: never invented signs.
 */

type Pose = { L: [number, number]; R: [number, number] };

const POSES = {
  rest: { L: [8, 0], R: [-8, 0] },
  hello: { L: [8, 0], R: [-150, -20] },
  helloB: { L: [8, 0], R: [-150, 25] },
  present: { L: [35, 55], R: [-35, -55] },
  point: { L: [8, 0], R: [-125, -15] },
  you: { L: [10, 0], R: [-40, -60] },
  chest: { L: [-12, -72], R: [12, 72] },
  open: { L: [55, 40], R: [-55, -40] },
} satisfies Record<string, Pose>;

/** The presenting gestures that alternate while words appear. */
const GESTURES: Pose[] = [POSES.present, POSES.point, POSES.you, POSES.open, POSES.chest];

const WORD_MS = 420;

type Props = {
  /** Lines to present one after another. */
  lines: string[];
  /** Start (or restart) presenting when this changes to true or `lines` change. */
  playing: boolean;
  onDone?: () => void;
  /** Called with the index of the line being presented. */
  onLine?: (i: number) => void;
  /** Colour of her top. */
  outfit?: string;
};

export default function SignAvatar({ lines, playing, onDone, onLine, outfit = '#3346c7' }: Props) {
  const [pose, setPose] = useState<Pose>(POSES.rest);
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(0); // words shown in the current line
  const [talking, setTalking] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const key = lines.join('\n');

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!playing || lines.length === 0) {
      setPose(POSES.rest);
      setTalking(false);
      setShown(lines[0]?.split(/\s+/).length ?? 0);
      return;
    }

    const at = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    let t = 0;

    // Wave hello first.
    setTalking(false);
    setShown(0);
    setLine(0);
    at(t, () => setPose(POSES.hello));
    at((t += 280), () => setPose(POSES.helloB));
    at((t += 280), () => setPose(POSES.hello));
    at((t += 280), () => setPose(POSES.helloB));
    t += 320;

    lines.forEach((text, li) => {
      const words = text.split(/\s+/).filter(Boolean);
      at(t, () => {
        setLine(li);
        setShown(0);
        setTalking(true);
        onLine?.(li);
      });
      words.forEach((w, wi) => {
        const sign: SignPose[] | undefined = LEXICON[w.toLowerCase().replace(/[.,!?።፣:;"“”]/g, '')];
        if (sign) {
          sign.forEach((p) => {
            at(t, () => setPose(p));
            t += p.hold ?? WORD_MS;
          });
        } else {
          if (wi % 2 === 0) at(t, () => setPose(GESTURES[(li * 3 + wi / 2) % GESTURES.length]));
          t += WORD_MS;
        }
        at(t - (sign ? 0 : WORD_MS / 2), () => setShown(wi + 1));
      });
      t += 900; // pause between lines
    });

    at(t, () => {
      setTalking(false);
      setPose(POSES.rest);
      onDone?.();
    });

    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, key]);

  const words = (lines[line] ?? '').split(/\s+/).filter(Boolean);

  return (
    <div className="signav">
      <Character pose={pose} talking={talking} outfit={outfit} />
      <p className="signbubble" aria-live="polite" key={line}>
        {words.map((w, i) => (
          <span key={i} className={i < shown ? 'w on' : 'w'}>{w} </span>
        ))}
      </p>
    </div>
  );
}

/** The cartoon herself. Arms are driven by CSS variables so poses glide smoothly. */
export function Character({ pose = POSES.rest, talking = false, outfit = '#3346c7', mini = false }: {
  pose?: Pose;
  talking?: boolean;
  outfit?: string;
  mini?: boolean;
}) {
  const style = useMemo(
    () => ({
      '--ls': `${pose.L[0]}deg`, '--le': `${pose.L[1]}deg`,
      '--rs': `${pose.R[0]}deg`, '--re': `${pose.R[1]}deg`,
      '--outfit': outfit,
    }) as CSSProperties,
    [pose, outfit],
  );

  return (
    <svg
      className={`toon${talking ? ' talking' : ''}${mini ? ' mini' : ''}`}
      viewBox={mini ? '52 20 96 96' : '0 0 200 250'}
      style={style}
      aria-hidden="true"
    >
      {!mini && <circle cx="100" cy="122" r="98" className="toonbg" />}

      {/* body */}
      <g className="toonbody">
        <path d="M54 250 C50 200 66 146 100 146 C134 146 150 200 146 250 Z" fill="var(--outfit)" />
        <path d="M86 146 L100 166 L114 146 Z" fill="#fff" opacity=".9" />

        {/* her right arm (viewer's left) */}
        <g className="arm armL">
          <rect x="-7" y="0" width="14" height="40" rx="7" fill="var(--outfit)" />
          <g className="fore">
            <rect x="-6" y="0" width="12" height="34" rx="6" fill="#8a5a3b" />
            <g transform="translate(0 36)">
              <ellipse cx="0" cy="4" rx="8" ry="9" fill="#8a5a3b" />
              <rect x="-2.5" y="8" width="5" height="9" rx="2.5" fill="#8a5a3b" />
              <rect x="3" y="5" width="4" height="9" rx="2" fill="#8a5a3b" transform="rotate(-20 5 9)" />
            </g>
          </g>
        </g>

        {/* her left arm (viewer's right) */}
        <g className="arm armR">
          <rect x="-7" y="0" width="14" height="40" rx="7" fill="var(--outfit)" />
          <g className="fore">
            <rect x="-6" y="0" width="12" height="34" rx="6" fill="#8a5a3b" />
            <g transform="translate(0 36)">
              <ellipse cx="0" cy="4" rx="8" ry="9" fill="#8a5a3b" />
              <rect x="-2.5" y="8" width="5" height="9" rx="2.5" fill="#8a5a3b" />
              <rect x="-7" y="5" width="4" height="9" rx="2" fill="#8a5a3b" transform="rotate(20 -5 9)" />
            </g>
          </g>
        </g>
      </g>

      {/* head */}
      <g className="toonhead">
        <rect x="92" y="122" width="16" height="22" rx="7" fill="#7a4b2f" />
        {/* hair */}
        <circle cx="100" cy="78" r="44" fill="#1d1414" />
        <circle cx="66" cy="96" r="16" fill="#1d1414" />
        <circle cx="134" cy="96" r="16" fill="#1d1414" />
        {/* face */}
        <ellipse cx="100" cy="92" rx="32" ry="36" fill="#8a5a3b" />
        <circle cx="68" cy="96" r="5" fill="#d9b873" />
        <circle cx="132" cy="96" r="5" fill="#d9b873" />
        <path d="M78 74 q8 -6 16 0" stroke="#1d1414" strokeWidth="3.4" fill="none" strokeLinecap="round" className="brow" />
        <path d="M106 74 q8 -6 16 0" stroke="#1d1414" strokeWidth="3.4" fill="none" strokeLinecap="round" className="brow" />
        <g className="eyes">
          <ellipse cx="87" cy="88" rx="4.2" ry="5" fill="#1d1414" />
          <ellipse cx="113" cy="88" rx="4.2" ry="5" fill="#1d1414" />
          <circle cx="88.5" cy="86.5" r="1.4" fill="#fff" />
          <circle cx="114.5" cy="86.5" r="1.4" fill="#fff" />
        </g>
        <ellipse cx="80" cy="102" rx="6" ry="3.5" fill="#c2185b" opacity=".18" />
        <ellipse cx="120" cy="102" rx="6" ry="3.5" fill="#c2185b" opacity=".18" />
        <path d="M100 92 q-3 8 1 10" stroke="#6b4228" strokeWidth="2" fill="none" strokeLinecap="round" />
        <g className="mouth">
          <path className="smile" d="M89 110 q11 10 22 0" stroke="#5a2a1a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <ellipse className="open" cx="100" cy="112" rx="7" ry="5.5" fill="#5a2a1a" />
        </g>
      </g>
    </svg>
  );
}
