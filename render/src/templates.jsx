import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Athlete, Headline, Icon, PALETTE, PopIn, SlideUp, color, useSpringIn} from './ui.jsx';

const center = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '260px 70px 520px',
  gap: 40,
};

const fmt = (v, decimals, lang) => {
  const s = v.toFixed(decimals);
  return lang === 'el' ? s.replace('.', ',') : s;
};

const CountUp = ({value, decimals = 0, prefix = '', suffix = '', lang, delay = 6, dur = 30, size = 230, c}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame - delay, [0, dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{fontSize: Math.min(size, Math.floor(1250 / Math.max(1, `${prefix}${fmt(value, decimals, lang)}${suffix}`.length))), fontWeight: 900, color: color(c), letterSpacing: -6, lineHeight: 1, whiteSpace: 'nowrap', textShadow: `0 0 60px ${color(c)}55`}}>
      {prefix}
      {fmt(value * t, decimals, lang)}
      {suffix}
    </div>
  );
};

export const Hook = ({p, lang}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 4) * 0.025;
  return (
    <div style={center}>
      {p.kicker && (
        <PopIn delay={0}>
          <div style={{background: PALETTE.alert, color: PALETTE.bg, fontWeight: 900, fontSize: 44, padding: '12px 30px', borderRadius: 14}}>{p.kicker}</div>
        </PopIn>
      )}
      <PopIn delay={3} from={1.8} style={{transform: `scale(${pulse})`}}>
        <div style={{fontSize: p.bigSize || 200, fontWeight: 900, color: color(p.color || 'accent'), textAlign: 'center', lineHeight: 0.95, letterSpacing: -5, textShadow: `0 0 80px ${color(p.color || 'accent')}66`}}>
          {p.big}
        </div>
      </PopIn>
      <Headline delay={10} size={68}>{p.text}</Headline>
    </div>
  );
};

export const Title = ({p}) => {
  const s = useSpringIn(0);
  return (
    <div style={center}>
      <div style={{transform: `rotate(${-8 + 8 * s}deg) scale(${2 - s})`, opacity: s, border: `8px solid ${PALETTE.accent}`, color: PALETTE.accent, padding: '14px 36px', borderRadius: 18, fontWeight: 900, fontSize: 56, letterSpacing: 6}}>
        {p.kicker}
      </div>
      <Headline delay={8} size={80}>{p.title}</Headline>
      {p.journal && (
        <SlideUp delay={16}>
          <div style={{fontSize: 40, color: PALETTE.muted, fontWeight: 600, textAlign: 'center'}}>{p.journal}</div>
        </SlideUp>
      )}
      {p.icon && (
        <PopIn delay={20}>
          <Icon name={p.icon} size={200} />
        </PopIn>
      )}
    </div>
  );
};

export const Athletes = ({p, lang}) => {
  const groups = p.groups && p.groups.length ? p.groups : [{count: p.count, color: 'groupA'}];
  const total = groups.reduce((a, g) => a + g.count, 0);
  const shown = Math.min(total, 40);
  const scale = shown / total;
  const figs = [];
  groups.forEach((g) => {
    const n = Math.max(1, Math.round(g.count * scale));
    for (let i = 0; i < n; i++) figs.push(color(g.color));
  });
  const perRow = figs.length > 24 ? 8 : figs.length > 12 ? 6 : figs.length > 6 ? 4 : 3;
  const size = perRow === 8 ? 96 : perRow === 6 ? 120 : perRow === 4 ? 150 : 190;
  return (
    <div style={center}>
      <CountUp value={p.count ?? total} lang={lang} size={210} prefix={p.prefix || ''} suffix={p.suffix || ''} dur={Math.min(40, figs.length * 2 + 8)} />
      <Headline delay={4} size={58} c={PALETTE.text}>{p.label}</Headline>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', width: perRow * (size + 14), gap: 14}}>
        {figs.map((c, i) => (
          <Athlete key={i} jersey={c} size={size} delay={6 + i * (figs.length > 24 ? 1 : 2)} />
        ))}
      </div>
      {groups.length > 1 && (
        <div style={{display: 'flex', gap: 30, flexWrap: 'wrap', justifyContent: 'center'}}>
          {groups.map((g, i) => (
            <SlideUp key={i} delay={20 + i * 5}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 800, color: PALETTE.text}}>
                <div style={{width: 34, height: 34, borderRadius: 10, background: color(g.color)}} />
                {g.name} {g.count ? `(${g.count})` : ''}
              </div>
            </SlideUp>
          ))}
        </div>
      )}
    </div>
  );
};

export const Tools = ({p}) => {
  const items = p.items || [];
  return (
    <div style={center}>
      <Headline size={64}>{p.title}</Headline>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 34, maxWidth: 960}}>
        {items.map((it, i) => (
          <PopIn key={i} delay={6 + i * 7}>
            <div style={{width: 280, minHeight: 300, background: PALETTE.bg2, borderRadius: 34, border: `4px solid ${color(it.color || 'accent')}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 22}}>
              <Icon name={it.icon} size={140} c={color(it.color || 'accent')} />
              <div style={{fontSize: 36, fontWeight: 800, color: PALETTE.text, textAlign: 'center', lineHeight: 1.15}}>{it.label}</div>
            </div>
          </PopIn>
        ))}
      </div>
    </div>
  );
};

export const Timeline = ({p}) => {
  const frame = useCurrentFrame();
  const steps = p.steps || [];
  const prog = interpolate(frame, [6, 6 + steps.length * 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={center}>
      <Headline size={64}>{p.title}</Headline>
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 46, paddingLeft: 70, width: 860}}>
        <div style={{position: 'absolute', left: 26, top: 20, width: 10, height: `${prog * 90}%`, background: PALETTE.accent, borderRadius: 5}} />
        {steps.map((s, i) => (
          <SlideUp key={i} delay={6 + i * 12}>
            <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
              <div style={{position: 'absolute', left: 6, width: 50, height: 50, borderRadius: 25, background: color(s.color || 'accent'), boxShadow: `0 0 30px ${color(s.color || 'accent')}`}} />
              {s.icon && <Icon name={s.icon} size={110} c={color(s.color || 'accent')} />}
              <div>
                <div style={{fontSize: 58, fontWeight: 900, color: PALETTE.text}}>{s.label}</div>
                {s.sub && <div style={{fontSize: 36, fontWeight: 600, color: PALETTE.muted}}>{s.sub}</div>}
              </div>
            </div>
          </SlideUp>
        ))}
      </div>
    </div>
  );
};

export const Suspense = ({p}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const beat = 1 + Math.max(0, Math.sin(frame / 3.2)) * 0.12;
  const load = interpolate(frame, [0, durationInFrames], [0.05, 0.92]);
  return (
    <div style={{...center, background: 'radial-gradient(circle, #0B1426 0%, #03060C 80%)'}}>
      <div style={{transform: `scale(${beat})`}}>
        <Icon name="question" size={340} c={PALETTE.alert} />
      </div>
      <Headline delay={4} size={72}>{p.text}</Headline>
      <div style={{width: 700, height: 26, borderRadius: 13, background: '#1E2A44', overflow: 'hidden'}}>
        <div style={{width: `${load * 100}%`, height: '100%', background: PALETTE.alert}} />
      </div>
    </div>
  );
};

export const Bars = ({p, lang}) => {
  const frame = useCurrentFrame();
  const bars = p.bars || [];
  const max = Math.max(...bars.map((b) => Math.abs(b.value)), 1e-9);
  const H = 640;
  return (
    <div style={center}>
      <Headline size={60} style={{marginBottom: 30}}>{p.title}</Headline>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 60, height: H + 200}}>
        {bars.map((b, i) => {
          const t = interpolate(frame - 8 - i * 8, [0, 28], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
          const h = (Math.abs(b.value) / max) * H * t;
          return (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, width: Math.min(300, 820 / bars.length)}}>
              <div style={{fontSize: bars.length > 2 ? 52 : 64, fontWeight: 900, color: color(b.color || 'accent'), whiteSpace: 'nowrap'}}>
                {b.prefix || ''}
                {fmt(b.value * t, b.decimals ?? 0, lang)}
                {b.unit ?? p.unit ?? ''}
              </div>
              <div style={{width: '100%', height: h, background: color(b.color || 'accent'), borderRadius: '20px 20px 6px 6px', boxShadow: `0 0 40px ${color(b.color || 'accent')}55`}} />
              <div style={{fontSize: 38, fontWeight: 800, color: PALETTE.text, textAlign: 'center', minHeight: 90}}>{b.label}</div>
            </div>
          );
        })}
      </div>
      {p.note && <div style={{fontSize: 32, color: PALETTE.muted, fontWeight: 600, textAlign: 'center'}}>{p.note}</div>}
    </div>
  );
};

export const Stat = ({p, lang}) => (
  <div style={center}>
    {p.icon && (
      <PopIn delay={0}>
        <Icon name={p.icon} size={190} c={color(p.color || 'accent')} />
      </PopIn>
    )}
    <PopIn delay={2} from={0.3}>
      <CountUp value={p.value} decimals={p.decimals || 0} prefix={p.prefix} suffix={p.suffix} lang={lang} c={p.color || 'accent'} size={p.size || 250} />
    </PopIn>
    <Headline delay={10} size={64}>{p.label}</Headline>
  </div>
);

export const Checklist = ({p}) => {
  const frame = useCurrentFrame();
  return (
    <div style={center}>
      <Headline size={66}>{p.title}</Headline>
      <div style={{display: 'flex', flexDirection: 'column', gap: 30, width: 900}}>
        {(p.items || []).map((it, i) => {
          const d = 8 + i * 12;
          const done = frame > d + 8;
          return (
            <SlideUp key={i} delay={d}>
              <div style={{display: 'flex', alignItems: 'center', gap: 28, background: PALETTE.bg2, borderRadius: 26, padding: '26px 32px'}}>
                <PopIn delay={d + 8}>
                  <div style={{width: 74, height: 74, borderRadius: 18, background: done ? PALETTE.accent : '#22304D', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <svg width="50" height="50" viewBox="0 0 100 100">
                      <path d="M18 54 L42 76 L84 26" fill="none" stroke={PALETTE.bg} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </PopIn>
                <div style={{fontSize: 44, fontWeight: 800, color: PALETTE.text, lineHeight: 1.15}}>{it}</div>
              </div>
            </SlideUp>
          );
        })}
      </div>
    </div>
  );
};

export const Caveat = ({p}) => (
  <div style={center}>
    <PopIn>
      <div style={{display: 'flex', alignItems: 'center', gap: 24, border: `5px solid ${PALETTE.muted}`, borderRadius: 30, padding: '30px 40px', maxWidth: 900}}>
        <svg width="110" height="110" viewBox="0 0 100 100">
          <path d="M50 10 L92 86 H8 Z" fill="none" stroke={PALETTE.alert} strokeWidth="8" strokeLinejoin="round" />
          <path d="M50 38 V60" stroke={PALETTE.alert} strokeWidth="9" strokeLinecap="round" />
          <circle cx="50" cy="73" r="5" fill={PALETTE.alert} />
        </svg>
        <div style={{fontSize: 48, fontWeight: 800, color: PALETTE.text, lineHeight: 1.2}}>{p.text}</div>
      </div>
    </PopIn>
  </div>
);

export const Cta = ({p}) => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin(frame / 5)) * 24;
  return (
    <div style={center}>
      <Headline size={80}>{p.text}</Headline>
      <div style={{transform: `translateY(${bounce}px)`}}>
        <svg width="200" height="200" viewBox="0 0 100 100">
          <path d="M28 12 H72 V90 L50 72 L28 90 Z" fill={PALETTE.accent} />
        </svg>
      </div>
      {p.handle && (
        <SlideUp delay={10}>
          <div style={{fontSize: 50, fontWeight: 900, color: PALETTE.groupA}}>{p.handle}</div>
        </SlideUp>
      )}
    </div>
  );
};

/** End card: "see the original study" + full citation. */
export const Source = ({p}) => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin(frame / 6)) * 18;
  return (
    <div style={{...center, gap: 34}}>
      <PopIn>
        <div style={{background: PALETTE.accent, color: PALETTE.bg, fontWeight: 900, fontSize: 40, letterSpacing: 4, padding: '10px 28px', borderRadius: 14}}>
          {p.kicker}
        </div>
      </PopIn>
      <Headline delay={4} size={70}>{p.text}</Headline>
      <SlideUp delay={10} style={{width: 920}}>
        <div style={{background: PALETTE.bg2, border: `3px solid ${PALETTE.groupA}`, borderRadius: 30, padding: '34px 38px', display: 'flex', flexDirection: 'column', gap: 16}}>
          <div style={{fontSize: 34, fontWeight: 800, color: PALETTE.groupA}}>
            {p.authors} ({p.year})
          </div>
          <div style={{fontSize: 34, fontWeight: 800, color: PALETTE.text, lineHeight: 1.2, display: '-webkit-box', WebkitLineClamp: 7, WebkitBoxOrient: 'vertical', overflow: 'hidden'}}>
            {p.title}
          </div>
          <div style={{fontSize: 32, fontWeight: 600, color: PALETTE.muted, fontStyle: 'italic'}}>{p.journal}</div>
          <div style={{fontSize: 34, fontWeight: 800, color: PALETTE.accent, wordBreak: 'break-all'}}>{p.doi}</div>
        </div>
      </SlideUp>
      <div style={{transform: `translateY(${bounce}px)`}}>
        <svg width="120" height="120" viewBox="0 0 100 100">
          <path d="M50 14 V80 M22 54 L50 82 L78 54" fill="none" stroke={PALETTE.accent} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const TEMPLATES = {
  source: Source,
  hook: Hook,
  title: Title,
  athletes: Athletes,
  tools: Tools,
  timeline: Timeline,
  suspense: Suspense,
  bars: Bars,
  stat: Stat,
  checklist: Checklist,
  caveat: Caveat,
  cta: Cta,
};
