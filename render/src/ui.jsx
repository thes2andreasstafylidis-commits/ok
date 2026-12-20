import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const PALETTE = {
  bg: '#0B1426',
  bg2: '#13213B',
  accent: '#C6FF3D',
  groupA: '#22D3EE',
  groupB: '#FF6B5B',
  alert: '#FFC83D',
  text: '#F5F7FA',
  muted: '#8A94A6',
};

export const color = (c) => PALETTE[c] || c || PALETTE.accent;

export const useSpringIn = (delay = 0, config = {damping: 12, stiffness: 140, mass: 0.6}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config});
};

export const PopIn = ({delay = 0, children, style, from = 0.6}) => {
  const s = useSpringIn(delay);
  const scale = interpolate(s, [0, 1], [from, 1]);
  return (
    <div style={{transform: `scale(${scale})`, opacity: Math.min(1, s * 1.4), ...style}}>{children}</div>
  );
};

export const SlideUp = ({delay = 0, children, style, distance = 80}) => {
  const s = useSpringIn(delay, {damping: 16, stiffness: 120});
  return (
    <div style={{transform: `translateY(${(1 - s) * distance}px)`, opacity: Math.min(1, s * 1.3), ...style}}>
      {children}
    </div>
  );
};

/** Flat athlete figure. */
export const Athlete = ({jersey = PALETTE.groupA, size = 120, delay = 0, tired = 0}) => {
  const frame = useCurrentFrame();
  const s = useSpringIn(delay, {damping: 9, stiffness: 160, mass: 0.5});
  const bob = Math.sin((frame + delay * 3) / 6) * 3 * (1 - tired);
  const lean = tired * 12;
  return (
    <svg
      width={size}
      height={size * 1.6}
      viewBox="0 0 100 160"
      style={{transform: `translateY(${(1 - s) * 60 + bob}px) scale(${s}) rotate(${lean}deg)`, opacity: s, overflow: 'visible'}}
    >
      <circle cx="50" cy="26" r="18" fill="#F2C9A0" />
      <path d="M32 20 Q50 0 68 20 L68 16 Q50 -4 32 16 Z" fill="#2B1B10" />
      <rect x="26" y="48" width="48" height="54" rx="14" fill={jersey} />
      <rect x="10" y="52" width="16" height="44" rx="8" fill={jersey} transform="rotate(12 18 52)" />
      <rect x="74" y="52" width="16" height="44" rx="8" fill={jersey} transform="rotate(-12 82 52)" />
      <rect x="30" y="98" width="17" height="52" rx="8" fill="#E8ECF2" />
      <rect x="53" y="98" width="17" height="52" rx="8" fill="#E8ECF2" />
      <rect x="26" y="146" width="24" height="10" rx="5" fill="#111" />
      <rect x="50" y="146" width="24" height="10" rx="5" fill="#111" />
    </svg>
  );
};

const stroke = {fill: 'none', strokeWidth: 7, strokeLinecap: 'round', strokeLinejoin: 'round'};

const ICONS = {
  gps: (c) => (
    <>
      <path d="M50 92 C50 92 20 58 20 38 a30 30 0 0 1 60 0 C80 58 50 92 50 92 Z" stroke={c} {...stroke} />
      <circle cx="50" cy="38" r="11" fill={c} />
    </>
  ),
  brain: (c) => (
    <>
      <path d="M48 16 C30 10 14 24 18 40 C8 48 10 66 24 70 C26 84 42 90 48 80 Z" stroke={c} {...stroke} />
      <path d="M52 16 C70 10 86 24 82 40 C92 48 90 66 76 70 C74 84 58 90 52 80 Z" stroke={c} {...stroke} />
      <path d="M30 40 q10 4 14 -6 M70 40 q-10 4 -14 -6 M30 58 q10 -4 16 4 M70 58 q-10 -4 -16 4" stroke={c} {...stroke} strokeWidth={5} />
    </>
  ),
  clipboard: (c) => (
    <>
      <rect x="22" y="16" width="56" height="74" rx="8" stroke={c} {...stroke} />
      <rect x="38" y="8" width="24" height="16" rx="5" fill={c} />
      <path d="M34 44 h32 M34 58 h32 M34 72 h20" stroke={c} {...stroke} strokeWidth={6} />
    </>
  ),
  stopwatch: (c) => (
    <>
      <circle cx="50" cy="56" r="32" stroke={c} {...stroke} />
      <path d="M50 56 L50 36 M42 12 h16 M50 12 v12" stroke={c} {...stroke} />
    </>
  ),
  heart: (c) => (
    <path d="M50 86 C20 64 10 46 22 30 C32 18 46 22 50 34 C54 22 68 18 78 30 C90 46 80 64 50 86 Z" stroke={c} {...stroke} />
  ),
  ball: (c) => (
    <>
      <circle cx="50" cy="50" r="38" stroke={c} {...stroke} />
      <path d="M50 34 l14 10 -5 17 h-18 l-5 -17 Z" fill={c} />
      <path d="M50 34 V14 M64 44 L84 38 M59 61 l10 18 M41 61 l-10 18 M36 44 L16 38" stroke={c} {...stroke} strokeWidth={5} />
    </>
  ),
  chart: (c) => (
    <>
      <path d="M14 86 H88" stroke={c} {...stroke} />
      <rect x="22" y="56" width="14" height="28" rx="3" fill={c} />
      <rect x="44" y="38" width="14" height="46" rx="3" fill={c} />
      <rect x="66" y="18" width="14" height="66" rx="3" fill={c} />
    </>
  ),
  dumbbell: (c) => (
    <>
      <path d="M30 50 H70" stroke={c} {...stroke} />
      <rect x="12" y="32" width="14" height="36" rx="4" fill={c} />
      <rect x="74" y="32" width="14" height="36" rx="4" fill={c} />
    </>
  ),
  calendar: (c) => (
    <>
      <rect x="14" y="20" width="72" height="66" rx="8" stroke={c} {...stroke} />
      <path d="M14 40 H86 M32 12 v16 M68 12 v16" stroke={c} {...stroke} />
    </>
  ),
  tablet: (c) => (
    <>
      <rect x="22" y="10" width="56" height="80" rx="8" stroke={c} {...stroke} />
      <circle cx="50" cy="80" r="4" fill={c} />
      <path d="M34 30 l10 10 l20 -18" stroke={c} {...stroke} />
    </>
  ),
  battery: (c) => (
    <>
      <rect x="10" y="30" width="70" height="40" rx="8" stroke={c} {...stroke} />
      <rect x="82" y="42" width="8" height="16" rx="3" fill={c} />
      <rect x="18" y="38" width="18" height="24" rx="3" fill={c} />
    </>
  ),
  run: (c) => (
    <>
      <circle cx="60" cy="16" r="9" fill={c} />
      <path d="M56 30 L44 54 L60 66 L54 90 M44 54 L28 70 M52 34 L70 46 L84 40 M50 36 L32 40 L24 30" stroke={c} {...stroke} />
    </>
  ),
  pitch: (c) => (
    <>
      <rect x="8" y="20" width="84" height="60" rx="4" stroke={c} {...stroke} />
      <path d="M50 20 V80" stroke={c} {...stroke} strokeWidth={5} />
      <circle cx="50" cy="50" r="11" stroke={c} {...stroke} strokeWidth={5} />
    </>
  ),
  question: (c) => (
    <>
      <path d="M32 32 a18 18 0 1 1 26 16 c-6 3 -8 7 -8 14" stroke={c} {...stroke} strokeWidth={9} />
      <circle cx="50" cy="80" r="6" fill={c} />
    </>
  ),
};

export const ICON_NAMES = Object.keys(ICONS);

export const Icon = ({name, size = 160, c = PALETTE.accent}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    {(ICONS[name] || ICONS.chart)(c)}
  </svg>
);

export const Headline = ({children, delay = 0, size = 76, c = PALETTE.text, style}) =>
  children ? (
    <SlideUp delay={delay} style={{textAlign: 'center', ...style}}>
      <div style={{fontSize: size, fontWeight: 900, lineHeight: 1.08, color: c, letterSpacing: -1.5}}>{children}</div>
    </SlideUp>
  ) : null;
