import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {Feature, SceneKey} from './types';
import {C, CHAPTER, NARR_DELAY, scenesOf, framesOf} from './theme';
import {Paper, Badge, Footer, Lines, Chip, ease, fit} from './parts';
import {Icon} from './icons';

const fadeOut = (f: number, end: number) => interpolate(f, [end - 8, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// 本文の領域（上に章の名前、下に字幕があるので、そのあいだ）
const Body: React.FC<{len: number; center?: boolean; children: React.ReactNode}> = ({len, center, children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 340, bottom: 500, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center',
        ...(center ? {alignItems: 'center', textAlign: 'center'} : {})}}>{children}</div>
    </AbsoluteFill>
  );
};

const Hook: React.FC<{d: Feature; len: number}> = ({d, len}) => (
  <Body len={len}>
    {d.icon && <div style={{marginBottom: 46}}><Icon name={d.icon} /></div>}
    <div style={{fontSize: 52, fontWeight: 800, color: C.accent}}>{d.released} 公開・{d.status}</div>
    <div style={{marginTop: 36}}>
      {d.hook.slice(0, 2).map((l, i) => (
        <div key={i} style={{fontSize: fit(l, 132, 940), fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{l}</div>
      ))}
    </div>
    <div style={{marginTop: 56, height: 14, width: 260, background: C.accent2, borderRadius: 7}} />
    <div style={{marginTop: 56, display: 'flex'}}><Chip k="対象" v={d.plans} /></div>
  </Body>
);

const What: React.FC<{d: Feature; len: number}> = ({d, len}) => {
  const f = useCurrentFrame();
  return (
    <Body len={len}>
      <Lines lines={d.what} size={104} start={4} />
    </Body>
  );
};

const Stat: React.FC<{d: Feature; len: number}> = ({d, len}) => {
  const f = useCurrentFrame();
  const s = d.stat!;
  const o = ease(f, 6, 16);
  return (
    <Body len={len} center>
      <div style={{opacity: ease(f, 0), fontSize: fit(s.label, 64, 940), fontWeight: 800, lineHeight: 1.35}}>{s.label}</div>
      <div style={{opacity: o, transform: `scale(${0.9 + 0.1 * o})`, marginTop: 30, fontSize: fit(s.value, 200, 940), fontWeight: 900, color: C.accent, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{s.value}</div>
      <div style={{opacity: ease(f, 20), marginTop: 40, height: 12, width: 220, background: C.accent2, borderRadius: 6}} />
      <div style={{opacity: ease(f, 24), marginTop: 30, fontSize: 36, fontWeight: 700, color: C.mute}}>出典：{s.source}</div>
    </Body>
  );
};

const Steps: React.FC<{d: Feature; len: number}> = ({d, len}) => {
  const f = useCurrentFrame();
  const gap = Math.max(18, Math.min(30, Math.floor((len - 30) / 3)));
  return (
    <Body len={len}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
        {d.steps.slice(0, 3).map((s, i) => {
          const o = ease(f, 10 + i * gap);
          return (
            <div key={i} style={{opacity: o, transform: `translateX(${(1 - o) * 40}px)`, display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '28px 34px'}}>
              <div style={{flex: 'none', width: 88, height: 88, borderRadius: 44, background: C.accent, color: C.white, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div style={{fontSize: fit(s, 58, 760), fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{s}</div>
            </div>
          );
        })}
      </div>
    </Body>
  );
};

const ForWho: React.FC<{d: Feature; len: number}> = ({d, len}) => {
  const f = useCurrentFrame();
  return (
    <Body len={len}>
      <Lines lines={d.forWho} size={100} start={4} />
      {d.caution && <div style={{marginTop: 56, opacity: ease(f, 20), fontSize: fit(d.caution, 40, 940), color: C.mute, fontWeight: 700}}>※{d.caution}</div>}
    </Body>
  );
};

const NewsScene: React.FC<{d: Feature; len: number}> = ({d, len}) => {
  const f = useCurrentFrame();
  const items = (d.news ?? []).slice(0, 2);
  const second = Math.max(24, Math.floor(len * 0.45));
  return (
    <Body len={len}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
        {items.map((n, i) => {
          const o = ease(f, i === 0 ? 8 : second);
          return (
            <div key={i} style={{opacity: o, transform: `translateY(${(1 - o) * 30}px)`, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '26px 34px'}}>
              <div style={{fontSize: fit(n.title, 62, 870), fontWeight: 900, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{n.title}</div>
              <div style={{marginTop: 8, fontSize: fit(n.note, 42, 870), fontWeight: 700, color: C.mute, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{n.note}</div>
              <div style={{marginTop: 10, fontSize: 32, fontWeight: 800, color: C.accent}}>出典：{n.source}</div>
            </div>
          );
        })}
      </div>
    </Body>
  );
};

const End: React.FC<{d: Feature; len: number}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <Body len={100000} center>
      <div style={{opacity: ease(f, 0), fontSize: 60, fontWeight: 800, color: C.mute}}>毎日1つ</div>
      <div style={{opacity: ease(f, 4), fontSize: 104, fontWeight: 900, lineHeight: 1.25}}>Claudeの新機能を<br />解説しています</div>
      <div style={{opacity: ease(f, 12), marginTop: 50, display: 'inline-block', background: C.ink, color: C.white, fontSize: 56, fontWeight: 900, padding: '18px 44px', borderRadius: 999}}>フォローして見逃さない</div>
      {d.book && (
        <div style={{opacity: ease(f, 20), marginTop: 60, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 24, padding: '24px 30px', textAlign: 'left'}}>
          <div style={{fontSize: 36, fontWeight: 800, color: C.accent}}>もっと学ぶなら（#PR）</div>
          <div style={{fontSize: fit(d.book.title, 52, 880), fontWeight: 900, marginTop: 8}}>{d.book.title}</div>
          <div style={{fontSize: fit(d.book.note, 36, 880), fontWeight: 700, color: C.mute, marginTop: 8}}>{d.book.note}</div>
        </div>
      )}
    </Body>
  );
};

const SCENE: Record<SceneKey, React.FC<{d: Feature; len: number}>> = {
  hook: Hook, what: What, stat: Stat, steps: Steps, forWho: ForWho, news: NewsScene, end: End,
};

// 左上の章の名前（① 何ができる？ など）
const Chapter: React.FC<{no: number; text: string}> = ({no, text}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 290, left: 70, opacity: ease(f, 0, 8), display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{background: C.accent, color: C.white, fontWeight: 900, fontSize: 46, padding: '8px 28px', borderRadius: 999}}>
        {'①②③④⑤⑥'[no - 1]} {text}
      </div>
    </div>
  );
};

// 読み上げ文を句点で区切り、文字数に比例した時間で順に字幕に出す
const splitCaption = (t: string): string[] => {
  const parts = t.split(/(?<=[。！？!?])/).map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    if ([...p].length <= 36) { out.push(p); continue; }
    let cur = '';
    for (const seg of p.split(/(?<=、)/)) {
      if (cur && [...(cur + seg)].length > 36) { out.push(cur); cur = seg; } else cur += seg;
    }
    if (cur) out.push(cur);
  }
  return out;
};

// 18文字を超える字幕は、真ん中に近い区切り（、や助詞のあと）で2行に分ける
const BREAK_AFTER = '、。！？はがをにでともへや';
const twoLines = (t: string): string[] => {
  const ch = [...t];
  if (ch.length <= 18) return [t];
  const mid = ch.length / 2;
  let best = -1, bestScore = Infinity;
  for (let i = 4; i < ch.length - 3; i++) {
    const score = Math.abs(i - mid) + (BREAK_AFTER.includes(ch[i - 1]) ? 0 : 6) + (/[A-Za-z0-9]/.test(ch[i - 1] + ch[i]) && /[A-Za-z0-9]/.test(ch[i - 1]) && /[A-Za-z0-9]/.test(ch[i]) ? 50 : 0);
    if (score < bestScore) { bestScore = score; best = i; }
  }
  return [ch.slice(0, best).join(''), ch.slice(best).join('')];
};

const Subtitle: React.FC<{text: string; speech: number}> = ({text, speech}) => {
  const f = useCurrentFrame() - NARR_DELAY;
  const chunks = splitCaption(text);
  const total = chunks.reduce((s, c) => s + [...c].length, 0) || 1;
  let acc = 0, cur = chunks[chunks.length - 1] ?? '';
  for (const c of chunks) {
    acc += [...c].length;
    if (f < (speech * acc) / total) { cur = c; break; }
  }
  if (f < 0 || !cur) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 300, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(22,33,58,0.88)', color: C.white, fontSize: 46, fontWeight: 800, lineHeight: 1.45,
        padding: '16px 30px', borderRadius: 18, textAlign: 'center'}}>
        {twoLines(cur).map((l, i) => <div key={i} style={{whiteSpace: 'nowrap', fontSize: fit(l, 46, 900)}}>{l}</div>)}
      </div>
    </div>
  );
};

export const Short: React.FC<Feature> = (d) => {
  const keys = scenesOf(d);
  let from = 0, ch = 0;
  const seqs = keys.map((k) => {
    const len = framesOf(d, k);
    const S = SCENE[k];
    const title = CHAPTER[k];
    const no = title ? ++ch : 0;
    const text = d.narration?.[k];
    const el = (
      <Sequence key={k} from={from} durationInFrames={len}>
        <S d={d} len={len} />
        {title && <Chapter no={no} text={title} />}
        {text && <Subtitle text={text} speech={d.narrFrames?.[k] ?? len - NARR_DELAY} />}
      </Sequence>
    );
    from += len;
    return el;
  });
  return (
    <AbsoluteFill>
      <Paper>
        <Badge dateLabel={d.dateLabel} showPR={!!d.book} />
        {seqs}
        <Footer source={d.source} />
      </Paper>
    </AbsoluteFill>
  );
};
