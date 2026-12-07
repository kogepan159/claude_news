import React from 'react';
import {Composition, Still} from 'remotion';
import {Short} from './Short';
import {Card} from './Card';
import {sample} from './types';
import {FPS, durationOf, DEFAULT_FRAMES} from './theme';
import {Feature} from './types';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={Short as any} durationInFrames={Object.values(DEFAULT_FRAMES).reduce((a, b) => a + b, 0)} fps={FPS} width={1080} height={1920} defaultProps={sample}
      calculateMetadata={({props}) => ({durationInFrames: durationOf(props as Feature)})} />
    <Still id="Card" component={Card as any} width={1080} height={1350} defaultProps={{...sample, page: 'cover'}} />
  </>
);
