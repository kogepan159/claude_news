import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {IconName, News} from './types';
import {C, SANS} from './theme';
import {ease, fit, Chip} from './parts';
import {Icon} from './icons';
import {Subtitle} from './subtitle';

// 週まとめ（横長 1920x1080）の台本
export type WeeklyScene = {
  id: string;                         // 読み上げファイル名にも使う（英数字）
  kind: 'title' | 'feature' | 'news' | 'outro';
  chapter?: string;                   // 左上の章の名前（feature / news）
  title?: string;                     // feature の見出し（全角22文字程度まで）
  date?: string;                      // feature の公開日・状態 例 "12/1 公開・提供中"
  plans?: string;                     // feature の対象
  points?: string[];                  // feature のポイント 2〜3つ（全角24文字程度まで）
  icon?: IconName;
  stat?: {value: string; label: string; source: string};
  news?: News[];                      // news の場面に出すニュース 2〜4本
  source?: string;                    // 出典の表示
  narration?: string;                 // 読み上げ文（字幕にもなる）
};
export type Weekly = {
  weekLabel: string;                  // 例 "12/7〜12/13"
  title: string[];                    // 表紙の大きな2行 例 ["今週のClaude", "新機能7つ"]
  scenes: WeeklyScene[];
  readings?: Record<string, string>;
  sceneFrames?: Record<string, number>;
  narrFrames?: Record<string, number>;
};

export const WEEKLY_MIN: Record<WeeklyScene['kind'], number> = {title: 150, feature: 300, news: 300, outro: 150};
export const weeklyDuration = (w: Weekly) => w.scenes.reduce((s, sc) => s + (w.sceneFrames?.[sc.id] ?? WEEKLY_MIN[sc.kind]), 0);

const W = 1920;
const fadeOut = (f: number, end: number) => interpolate(f, [end - 8, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Page: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: C.paper, fontFamily: SANS, color: C.ink,
    backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: '60px 60px'}}>
    {children}
  </AbsoluteFill>
);

const Header: React.FC<{weekLabel: string}> = ({weekLabel}) => (
  <div style={{position: 'absolute', top: 50, right: 80, display: 'flex', alignItems: 'center', gap: 16}}>
    <div style={{background: C.ink, color: C.onFill, fontWeight: 900, fontSize: 34, padding: '8px 22px', borderRadius: 12}}>Claude 新機能 週まとめ</div>
    <div style={{fontWeight: 700, fontSize: 32, color: C.mute}}>{weekLabel}</div>
  </div>
);

const ChapterTag: React.FC<{no: number; text: string}> = ({no, text}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 46, left: 80, opacity: ease(f, 0, 8), display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{background: C.accent, color: C.onFill, fontWeight: 900, fontSize: 38, padding: '8px 26px', borderRadius: 999}}>第{no}章</div>
      <div style={{fontWeight: 900, fontSize: fit(text, 40, 900), whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

const TitleScene: React.FC<{w: Weekly; len: number}> = ({w, len}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len), alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingBottom: 140}}>
      <div style={{opacity: ease(f, 0), fontSize: 52, fontWeight: 800, color: C.accent}}>{w.weekLabel}</div>
      {w.title.slice(0, 2).map((l, i) => (
        <div key={i} style={{opacity: ease(f, 4 + i * 6), fontSize: fit(l, 150, 1600), fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{l}</div>
      ))}
      <div style={{opacity: ease(f, 16), marginTop: 40, height: 14, width: 300, background: C.accent2, borderRadius: 7}} />
    </AbsoluteFill>
  );
};

const FeatureScene: React.FC<{s: WeeklyScene; len: number}> = ({s, len}) => {
  const f = useCurrentFrame();
  const pts = (s.points ?? []).slice(0, 3);
  const step = Math.max(20, Math.floor((len * 0.6) / Math.max(1, pts.length)));
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 150, bottom: 220, left: 120, right: 120, display: 'flex', alignItems: 'center', gap: 80}}>
        <div style={{flex: 1, minWidth: 0}}>
          {s.date && <div style={{opacity: ease(f, 0), fontSize: 40, fontWeight: 800, color: C.accent}}>{s.date}</div>}
          <div style={{opacity: ease(f, 2), marginTop: 14, fontSize: fit(s.title ?? '', 88, 1120), fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{s.title}</div>
          <div style={{opacity: ease(f, 6), marginTop: 26, height: 12, width: 220, background: C.accent2, borderRadius: 6}} />
          <div style={{marginTop: 36, display: 'flex', flexDirection: 'column', gap: 22}}>
            {pts.map((p, i) => {
              const o = ease(f, 12 + i * step);
              return (
                <div key={i} style={{opacity: o, transform: `translateX(${(1 - o) * 30}px)`, display: 'flex', alignItems: 'center', gap: 22}}>
                  <div style={{flex: 'none', width: 64, height: 64, borderRadius: 32, background: C.accent, color: C.onFill, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
                  <div style={{fontSize: fit(p, 50, 1020), fontWeight: 800, whiteSpace: 'nowrap'}}>{p}</div>
                </div>
              );
            })}
          </div>
          {s.plans && <div style={{opacity: ease(f, 20), marginTop: 36, display: 'flex'}}><Chip k="対象" v={s.plans} /></div>}
        </div>
        <div style={{flex: 'none', width: 440, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', opacity: ease(f, 8, 16)}}>
          {s.stat ? (
            <>
              <div style={{fontSize: fit(s.stat.label, 44, 440), fontWeight: 800}}>{s.stat.label}</div>
              <div style={{marginTop: 10, fontSize: fit(s.stat.value, 150, 440), fontWeight: 900, color: C.accent, whiteSpace: 'nowrap'}}>{s.stat.value}</div>
              <div style={{marginTop: 10, fontSize: 28, fontWeight: 700, color: C.mute}}>出典：{s.stat.source}</div>
            </>
          ) : s.icon ? <Icon name={s.icon} size={300} /> : null}
        </div>
      </div>
      {s.source && <div style={{position: 'absolute', bottom: 40, left: 120, fontSize: 28, color: C.mute, fontWeight: 600}}>出典：{s.source}</div>}
    </AbsoluteFill>
  );
};

const NewsList: React.FC<{s: WeeklyScene; len: number}> = ({s, len}) => {
  const f = useCurrentFrame();
  const items = (s.news ?? []).slice(0, 4);
  const step = Math.max(20, Math.floor((len * 0.7) / Math.max(1, items.length)));
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 160, bottom: 230, left: 120, right: 120, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, alignContent: 'center'}}>
        {items.map((n, i) => {
          const o = ease(f, 8 + i * step);
          return (
            <div key={i} style={{opacity: o, transform: `translateY(${(1 - o) * 24}px)`, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 24, padding: '24px 30px'}}>
              <div style={{fontSize: fit(n.title, 48, 740), fontWeight: 900, whiteSpace: 'nowrap'}}>{n.title}</div>
              <div style={{marginTop: 8, fontSize: fit(n.note, 34, 740), fontWeight: 700, color: C.mute, whiteSpace: 'nowrap'}}>{n.note}</div>
              <div style={{marginTop: 8, fontSize: 28, fontWeight: 800, color: C.accent}}>出典：{n.source}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{len: number}> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingBottom: 140}}>
      <div style={{opacity: ease(f, 0), fontSize: 52, fontWeight: 800, color: C.mute}}>新機能が出たら、ショートでも配信中</div>
      <div style={{opacity: ease(f, 4), fontSize: 110, fontWeight: 900, lineHeight: 1.25}}>チャンネル登録で<br />来週も見逃さない</div>
    </AbsoluteFill>
  );
};

export const WeeklyVideo: React.FC<Weekly> = (w) => {
  let from = 0, ch = 0;
  return (
    <Page>
      {w.scenes.map((s) => {
        const len = w.sceneFrames?.[s.id] ?? WEEKLY_MIN[s.kind];
        const no = s.chapter ? ++ch : 0;
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={len}>
            {s.kind === 'title' && <TitleScene w={w} len={len} />}
            {s.kind === 'feature' && <FeatureScene s={s} len={len} />}
            {s.kind === 'news' && <NewsList s={s} len={len} />}
            {s.kind === 'outro' && <Outro len={len} />}
            {s.chapter && <ChapterTag no={no} text={s.chapter} />}
            {s.narration && <Subtitle text={s.narration} speech={w.narrFrames?.[s.id] ?? len} bottom={90} size={50} maxw={W - 260} lineChars={30} />}
          </Sequence>
        );
        from += len;
        return el;
      })}
      <Header weekLabel={w.weekLabel} />
    </Page>
  );
};

// YouTube のサムネイル（1280x720）
export const WeeklyThumb: React.FC<Weekly> = (w) => (
  <Page>
    <div style={{position: 'absolute', inset: 0, padding: '60px 80px', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{background: C.ink, color: C.onFill, fontWeight: 900, fontSize: 40, padding: '8px 24px', borderRadius: 12}}>Claude 新機能 週まとめ</div>
        <div style={{fontWeight: 800, fontSize: 40, color: C.accent}}>{w.weekLabel}</div>
      </div>
      {w.title.slice(0, 2).map((l, i) => (
        <div key={i} style={{marginTop: i === 0 ? 30 : 0, fontSize: fit(l, 140, 1120), fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', color: i === 1 ? C.accent : C.ink}}>{l}</div>
      ))}
      <div style={{marginTop: 30, height: 16, width: 300, background: C.accent2, borderRadius: 8}} />
    </div>
  </Page>
);
