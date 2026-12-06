import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, interpolate} from 'remotion';
import {Feature} from './types';
import {C, T, NEWS_LEN} from './theme';
import {Paper, Badge, Footer, Label, Lines, Chip, ease, fit} from './parts';

const fadeOut = (f: number, end: number) => interpolate(f, [end - 8, end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Hook: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, T.hook[1] - T.hook[0])}}>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div style={{fontSize: 52, fontWeight: 800, color: C.accent}}>{d.released} 公開・{d.status}</div>
        <div style={{marginTop: 40}}>
          {d.hook.slice(0, 2).map((l, i) => (
            <div key={i} style={{fontSize: fit(l, 132, 940), fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap'}}>{l}</div>
          ))}
        </div>
        <div style={{marginTop: 70, height: 14, width: 260, background: C.accent2, borderRadius: 7}} />
        <div style={{marginTop: 70, display: 'flex', gap: 20, flexWrap: 'wrap'}}>
          <Chip k="対象" v={d.plans} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const What: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  const len = T.what[1] - T.what[0];
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div><Label text="何ができる？" o={ease(f, 0)} /></div>
        <div style={{marginTop: 60}}><Lines lines={d.what} size={104} start={8} /></div>
      </div>
    </AbsoluteFill>
  );
};

const Steps: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  const len = T.steps[1] - T.steps[0];
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div><Label text="使い方・ポイント" o={ease(f, 0)} /></div>
        <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 34}}>
          {d.steps.slice(0, 3).map((s, i) => {
            const o = ease(f, 10 + i * 30);
            return (
              <div key={i} style={{opacity: o, transform: `translateX(${(1 - o) * 40}px)`, display: 'flex', alignItems: 'center', gap: 28, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '30px 34px'}}>
                <div style={{flex: 'none', width: 88, height: 88, borderRadius: 44, background: C.accent, color: C.white, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
                <div style={{fontSize: fit(s, 58, 760), fontWeight: 800, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{s}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Note: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  const len = T.note[1] - T.note[0];
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, len)}}>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div><Label text="こんな人に" o={ease(f, 0)} /></div>
        <div style={{marginTop: 50}}><Lines lines={d.forWho} size={100} start={6} /></div>
        {d.caution && <div style={{marginTop: 60, opacity: ease(f, 20), fontSize: fit(d.caution, 40, 940), color: C.mute, fontWeight: 700}}>※{d.caution}</div>}
      </div>
    </AbsoluteFill>
  );
};

const NewsScene: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, NEWS_LEN)}}>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        <div><Label text="今日のClaudeニュース" o={ease(f, 0)} /></div>
        <div style={{marginTop: 46, display: 'flex', flexDirection: 'column', gap: 34}}>
          {(d.news ?? []).slice(0, 2).map((n, i) => {
            const o = ease(f, 10 + i * 24);
            return (
              <div key={i} style={{opacity: o, transform: `translateY(${(1 - o) * 30}px)`, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 26, padding: '28px 34px'}}>
                <div style={{fontSize: fit(n.title, 62, 870), fontWeight: 900, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{n.title}</div>
                <div style={{marginTop: 10, fontSize: fit(n.note, 42, 870), fontWeight: 700, color: C.mute, lineHeight: 1.4, whiteSpace: 'nowrap'}}>{n.note}</div>
                <div style={{marginTop: 12, fontSize: 32, fontWeight: 800, color: C.accent}}>出典：{n.source}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC<{d: Feature}> = ({d}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 300, bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', alignItems: 'center'}}>
        <div style={{opacity: ease(f, 0), fontSize: 60, fontWeight: 800, color: C.mute}}>毎日1つ</div>
        <div style={{opacity: ease(f, 4), fontSize: 104, fontWeight: 900, lineHeight: 1.25}}>Claudeの新機能を<br />解説しています</div>
        <div style={{opacity: ease(f, 12), marginTop: 50, display: 'inline-block', background: C.ink, color: C.white, fontSize: 56, fontWeight: 900, padding: '18px 44px', borderRadius: 999}}>フォローして見逃さない</div>
        {d.book && (
          <div style={{opacity: ease(f, 20), marginTop: 70, background: C.card, border: `4px solid ${C.ink}`, borderRadius: 24, padding: '26px 30px', textAlign: 'left'}}>
            <div style={{fontSize: 36, fontWeight: 800, color: C.accent}}>もっと学ぶなら（#PR）</div>
            <div style={{fontSize: fit(d.book.title, 52, 880), fontWeight: 900, marginTop: 8}}>{d.book.title}</div>
            <div style={{fontSize: fit(d.book.note, 36, 880), fontWeight: 700, color: C.mute, marginTop: 8}}>{d.book.note}</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const Short: React.FC<Feature> = (d) => {
  const extra = d.news && d.news.length ? NEWS_LEN : 0;
  return (
  <AbsoluteFill>
    <Paper>
      <Badge dateLabel={d.dateLabel} showPR={!!d.book} />
      <Sequence from={T.hook[0]} durationInFrames={T.hook[1] - T.hook[0]}><Hook d={d} /></Sequence>
      <Sequence from={T.what[0]} durationInFrames={T.what[1] - T.what[0]}><What d={d} /></Sequence>
      <Sequence from={T.steps[0]} durationInFrames={T.steps[1] - T.steps[0]}><Steps d={d} /></Sequence>
      <Sequence from={T.note[0]} durationInFrames={T.note[1] - T.note[0]}><Note d={d} /></Sequence>
      {extra > 0 && <Sequence from={T.note[1]} durationInFrames={NEWS_LEN}><NewsScene d={d} /></Sequence>}
      <Sequence from={T.end[0] + extra} durationInFrames={T.end[1] - T.end[0]}><End d={d} /></Sequence>
      <Footer source={d.source} />
    </Paper>
  </AbsoluteFill>
  );
};
