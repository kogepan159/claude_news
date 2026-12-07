import React from 'react';
import {Composition, Still} from 'remotion';
import {Short} from './Short';
import {Card} from './Card';
import {sample} from './types';
import {FPS, durationOf, DEFAULT_FRAMES} from './theme';
import {Feature} from './types';
import {WeeklyVideo, WeeklyThumb, Weekly, weeklyDuration} from './Weekly';

const weeklySample: Weekly = {weekLabel: '12/7〜12/13', title: ['今週のClaude', '新機能まとめ'], scenes: [{id: 'title', kind: 'title'}, {id: 'outro', kind: 'outro'}]};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={Short as any} durationInFrames={Object.values(DEFAULT_FRAMES).reduce((a, b) => a + b, 0)} fps={FPS} width={1080} height={1920} defaultProps={sample}
      calculateMetadata={({props}) => ({durationInFrames: durationOf(props as Feature)})} />
    <Composition id="Weekly" component={WeeklyVideo as any} durationInFrames={300} fps={FPS} width={1920} height={1080} defaultProps={weeklySample}
      calculateMetadata={({props}) => ({durationInFrames: weeklyDuration(props as Weekly)})} />
    <Still id="WeeklyThumb" component={WeeklyThumb as any} width={1280} height={720} defaultProps={weeklySample} />
    <Still id="Card" component={Card as any} width={1080} height={1350} defaultProps={{...sample, page: 'cover'}} />
  </>
);
