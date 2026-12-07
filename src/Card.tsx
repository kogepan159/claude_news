import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Feature} from './types';
import {C, SANS} from './theme';
import {fit, Chip} from './parts';

type P = Feature & {page: 'cover' | 'steps' | 'end' | 'news'};

const Frame: React.FC<{d: Feature; children: React.ReactNode}> = ({d, children}) => (
  <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink,
    backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: '60px 60px'}}>
    <div style={{position: 'absolute', top: 60, left: 70, right: 70, display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{background: C.ink, color: C.onFill, fontWeight: 900, fontSize: 40, padding: '10px 26px', borderRadius: 14}}>Claude 新機能</div>
      <div style={{fontWeight: 700, fontSize: 38, color: C.mute}}>{d.dateLabel}</div>
      <div style={{flex: 1}} />
      {d.book && <div style={{border: `3px solid ${C.ink}`, fontWeight: 800, fontSize: 34, padding: '4px 16px', borderRadius: 12, background: C.onFill}}>#PR</div>}
    </div>
    {children}
    <div style={{position: 'absolute', bottom: 50, left: 70, right: 70, fontSize: 30, color: C.mute, fontWeight: 600, display: 'flex', justifyContent: 'space-between'}}>
      <span>出典：{d.source}</span><span>2026年12月時点</span>
    </div>
  </AbsoluteFill>
);

const Pill: React.FC<{t: string}> = ({t}) => (
  <div style={{display: 'inline-block', background: C.accent, color: C.onFill, fontWeight: 900, fontSize: 44, padding: '8px 28px', borderRadius: 999}}>{t}</div>
);

export const Card: React.FC<P> = (p) => {
  if (p.page === 'cover') return (
    <Frame d={p}>
      <div style={{position: 'absolute', top: 210, left: 70, right: 70}}>
        <div style={{fontSize: 48, fontWeight: 800, color: C.accent}}>{p.released} 公開・{p.status}</div>
        <div style={{marginTop: 30}}>{p.hook.slice(0, 2).map((l, i) => <div key={i} style={{fontSize: fit(l, 116, 940), fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{l}</div>)}</div>
        <div style={{marginTop: 50, height: 12, width: 240, background: C.accent2, borderRadius: 6}} />
        <div style={{marginTop: 50}}><Pill t="何ができる？" /></div>
        <div style={{marginTop: 26}}>{p.what.map((l, i) => <div key={i} style={{fontSize: fit(l, 64, 940), fontWeight: 800, lineHeight: 1.35, whiteSpace: 'nowrap'}}>{l}</div>)}</div>
        <div style={{marginTop: 50, display: 'flex'}}><Chip k="対象" v={p.plans} /></div>
      </div>
    </Frame>
  );
  if (p.page === 'steps') return (
    <Frame d={p}>
      <div style={{position: 'absolute', top: 200, left: 70, right: 70}}>
        <Pill t="使い方・ポイント" />
        <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 30}}>
          {p.steps.slice(0, 3).map((s, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '28px 34px'}}>
              <div style={{flex: 'none', width: 84, height: 84, borderRadius: 42, background: C.accent, color: C.onFill, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div style={{fontSize: fit(s, 52, 760), fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{s}</div>
            </div>
          ))}
        </div>
        {p.caution && <div style={{marginTop: 40, fontSize: fit(p.caution, 38, 940), color: C.mute, fontWeight: 700}}>※{p.caution}</div>}
      </div>
    </Frame>
  );
  if (p.page === 'news') return (
    <Frame d={p}>
      <div style={{position: 'absolute', top: 200, left: 70, right: 70}}>
        <Pill t="今日のClaudeニュース" />
        <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 30}}>
          {(p.news ?? []).slice(0, 2).map((n, i) => (
            <div key={i} style={{background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '28px 34px'}}>
              <div style={{fontSize: fit(n.title, 58, 870), fontWeight: 900, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{n.title}</div>
              <div style={{marginTop: 10, fontSize: fit(n.note, 40, 870), fontWeight: 700, color: C.mute, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{n.note}</div>
              <div style={{marginTop: 12, fontSize: 30, fontWeight: 800, color: C.accent}}>出典：{n.source}</div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
  return (
    <Frame d={p}>
      <div style={{position: 'absolute', top: 220, left: 70, right: 70}}>
        <Pill t="こんな人に" />
        <div style={{marginTop: 30}}>{p.forWho.map((l, i) => <div key={i} style={{fontSize: fit(l, 84, 940), fontWeight: 900, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{l}</div>)}</div>
        <div style={{marginTop: 60, fontSize: 56, fontWeight: 900}}>毎日1つ、Claudeの新機能を解説</div>
        <div style={{marginTop: 20, fontSize: 44, fontWeight: 800, color: C.accent}}>フォローして見逃さない</div>
        {p.book && (
          <div style={{marginTop: 50, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 24, padding: '24px 30px'}}>
            <div style={{fontSize: 34, fontWeight: 800, color: C.accent}}>もっと学ぶなら（#PR）</div>
            <div style={{fontSize: fit(p.book.title, 48, 880), fontWeight: 900, marginTop: 6}}>{p.book.title}</div>
          </div>
        )}
      </div>
    </Frame>
  );
};
