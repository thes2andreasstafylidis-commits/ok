import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import {TEMPLATES} from './templates.jsx';
import {PALETTE} from './ui.jsx';

const Background = () => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.6) % 120;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, #172A4D 0%, ${PALETTE.bg} 65%)`}}>
      <AbsoluteFill
        style={{
          opacity: 0.18,
          backgroundImage: `linear-gradient(${PALETTE.groupA}33 2px, transparent 2px), linear-gradient(90deg, ${PALETTE.groupA}33 2px, transparent 2px)`,
          backgroundSize: '120px 120px',
          backgroundPosition: `0 ${shift}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** On-screen headline at top of each scene. */
const TopText = ({text}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  if (!text) return null;
  return (
    <div style={{position: 'absolute', top: 150, left: 60, right: 60, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
      <span style={{background: PALETTE.accent, color: PALETTE.bg, fontSize: 54, fontWeight: 900, padding: '10px 26px', borderRadius: 16, lineHeight: 1.5, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>
        {text}
      </span>
    </div>
  );
};

/** Karaoke captions: chunks of words, active word in accent. */
const Captions = ({words}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (!words || !words.length) return null;
  const CHUNK = 4;
  let idx = words.findIndex((w) => t >= w.start && t < w.end);
  if (idx === -1) idx = t < words[0].start ? 0 : words.length - 1;
  const c0 = Math.floor(idx / CHUNK) * CHUNK;
  const chunk = words.slice(c0, c0 + CHUNK);
  return (
    <div style={{position: 'absolute', bottom: 300, left: 60, right: 160, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 0px'}}>
      {chunk.map((w, i) => {
        const active = c0 + i === idx && t >= w.start;
        return (
          <span
            key={c0 + i}
            style={{
              fontSize: 66,
              fontWeight: 900,
              color: active ? PALETTE.accent : PALETTE.text,
              transform: active ? 'scale(1.06)' : 'scale(1)',
              display: 'inline-block',
              margin: '0 14px',
              textShadow: '0 6px 0 #000, 0 0 18px #000, 0 0 4px #000',
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const ProgressBar = ({total}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 0, left: 0, height: 14, width: `${(frame / total) * 100}%`, background: PALETTE.accent}} />
  );
};

const Flash = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 5], [0.15, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff', opacity: o}} />;
};

export const ResearchVideo = ({scenes = [], lang = 'el', fps = 30}) => {
  let from = 0;
  const total = scenes.reduce((a, s) => a + s.frames, 0) || 1;
  return (
    <AbsoluteFill style={{fontFamily: 'Inter, sans-serif', color: PALETTE.text}}>
      <Background />
      {scenes.map((s, i) => {
        const T = TEMPLATES[s.template] || TEMPLATES.hook;
        const el = (
          <Sequence key={i} from={from} durationInFrames={s.frames}>
            <T p={s.props || {}} lang={lang} />
            <TopText text={s.on_screen_text} />
            {s.audio && <Audio src={staticFile(s.audio)} />}
            {s.sfx && <Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={0.35} />}
            <Captions words={s.words} />
            <Flash />
          </Sequence>
        );
        from += s.frames;
        return el;
      })}
      <ProgressBar total={total} />
    </AbsoluteFill>
  );
};
