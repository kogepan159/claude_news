import React from 'react';
import {useCurrentFrame} from 'remotion';
import {NARR_DELAY} from './theme';
import {fit} from './parts';

// 読み上げ文を句点で区切る（長い文は、で区切る）
const splitCaption = (t: string, max: number): string[] => {
  const parts = t.split(/(?<=[。！？!?])/).map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    if ([...p].length <= max) { out.push(p); continue; }
    let cur = '';
    for (const seg of p.split(/(?<=、)/)) {
      if (cur && [...(cur + seg)].length > max) { out.push(cur); cur = seg; } else cur += seg;
    }
    if (cur) out.push(cur);
  }
  return out;
};

// lineChars を超える字幕は、真ん中に近い区切り（、や助詞のあと）で2行に分ける。英数字の途中では分けない
const BREAK_AFTER = '、。！？はがをにでともへや';
const isAlnum = (c: string) => /[A-Za-z0-9]/.test(c);
const twoLines = (t: string, lineChars: number): string[] => {
  const ch = [...t];
  if (ch.length <= lineChars) return [t];
  const mid = ch.length / 2;
  let best = Math.floor(mid), bestScore = Infinity;
  for (let i = 4; i < ch.length - 3; i++) {
    const score = Math.abs(i - mid) + (BREAK_AFTER.includes(ch[i - 1]) ? 0 : 6) + (isAlnum(ch[i - 1]) && isAlnum(ch[i]) ? 50 : 0);
    if (score < bestScore) { bestScore = score; best = i; }
  }
  return [ch.slice(0, best).join(''), ch.slice(best).join('')];
};

// 文字数に比例した時間で、区切った字幕を順に出す
export const Subtitle: React.FC<{text: string; speech: number; bottom: number; size: number; maxw: number; lineChars: number}> = ({text, speech, bottom, size, maxw, lineChars}) => {
  const f = useCurrentFrame() - NARR_DELAY;
  const chunks = splitCaption(text, lineChars * 2);
  const total = chunks.reduce((s, c) => s + [...c].length, 0) || 1;
  let acc = 0, cur = chunks[chunks.length - 1] ?? '';
  for (const c of chunks) {
    acc += [...c].length;
    if (f < (speech * acc) / total) { cur = c; break; }
  }
  if (f < 0 || !cur) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(0,0,0,0.78)', border: '2px solid rgba(255,255,255,0.14)', color: '#FFFFFF', fontSize: size, fontWeight: 800, lineHeight: 1.45,
        padding: '14px 30px', borderRadius: 18, textAlign: 'center'}}>
        {twoLines(cur, lineChars).map((l, i) => <div key={i} style={{whiteSpace: 'nowrap', fontSize: fit(l, size, maxw)}}>{l}</div>)}
      </div>
    </div>
  );
};
