import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {C, SANS} from './theme';

export const ease = (f: number, start: number, len = 12) =>
  interpolate(f, [start, start + len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});

export const Paper: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', inset: 0, background: C.paper, fontFamily: SANS, color: C.ink,
    backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`,
    backgroundSize: '60px 60px'}}>{children}</div>
);

export const Badge: React.FC<{dateLabel: string; showPR: boolean}> = ({dateLabel, showPR}) => (
  <div style={{position: 'absolute', top: 190, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 18}}>
    <div style={{background: C.ink, color: C.onFill, fontWeight: 900, fontSize: 40, padding: '10px 26px', borderRadius: 14}}>Claude 新機能</div>
    <div style={{fontWeight: 700, fontSize: 38, color: C.mute}}>{dateLabel}</div>
    <div style={{flex: 1}} />
    {showPR && <div style={{border: `3px solid ${C.ink}`, fontWeight: 800, fontSize: 34, padding: '4px 16px', borderRadius: 12, background: C.onFill}}>#PR</div>}
  </div>
);

export const Footer: React.FC<{source: string}> = ({source}) => (
  <div style={{position: 'absolute', bottom: 220, left: 70, right: 70, fontSize: 30, color: C.mute, fontWeight: 600, display: 'flex', justifyContent: 'space-between'}}>
    <span>出典：{source}</span><span>2026年12月時点</span>
  </div>
);

export const Label: React.FC<{text: string; o: number}> = ({text, o}) => (
  <div style={{opacity: o, display: 'inline-block', background: C.accent, color: C.onFill, fontWeight: 900, fontSize: 46, padding: '8px 28px', borderRadius: 999}}>{text}</div>
);

export const textWidth = (s: string) => [...s].reduce((w, ch) => w + (ch.charCodeAt(0) < 0x2000 ? 0.56 : 1), 0);
export const fit = (s: string, size: number, maxw: number) => Math.min(size, Math.floor(maxw / Math.max(1, textWidth(s))));

export const Lines: React.FC<{lines: string[]; size: number; start: number; weight?: number; color?: string; gap?: number; maxw?: number}> = ({lines, size, start, weight = 900, color = C.ink, gap = 1.3, maxw = 940}) => {
  const f = useCurrentFrame();
  return (
    <div>
      {lines.map((l, i) => {
        const o = ease(f, start + i * 6);
        return <div key={i} style={{fontSize: fit(l, size, maxw), fontWeight: weight, color, lineHeight: gap, opacity: o, transform: `translateY(${(1 - o) * 24}px)`, whiteSpace: 'nowrap'}}>{l}</div>;
      })}
    </div>
  );
};

export const Chip: React.FC<{k: string; v: string}> = ({k, v}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `3px solid ${C.ink}`, borderRadius: 18, padding: '12px 24px', fontSize: 40, fontWeight: 800}}>
    <span style={{color: C.mute, fontWeight: 700}}>{k}</span><span>{v}</span>
  </div>
);
