import React from 'react';
import {Composition, Still} from 'remotion';
import {Short} from './Short';
import {Card} from './Card';
import {sample} from './types';
import {DURATION, FPS} from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Short" component={Short as any} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={sample} />
    <Still id="Card" component={Card as any} width={1080} height={1350} defaultProps={{...sample, page: 'cover'}} />
  </>
);
