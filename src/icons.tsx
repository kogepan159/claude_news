import React from 'react';
import {IconName} from './types';
import {C} from './theme';

// 線画のシンプルなアイコン（24x24 の座標で描く）
const P: Record<IconName, React.ReactNode> = {
  watch: (<><rect x="7" y="6" width="10" height="12" rx="3" /><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.5l1.5 1" /></>),
  phone: (<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>),
  chat: (<><path d="M4 5h16v10H10l-4 4v-4H4z" /><path d="M8 9h8M8 12h5" /></>),
  code: (<><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12" /></>),
  doc: (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 15h6M9 18h4" /></>),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>),
  mail: (<><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></>),
  desktop: (<><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16v4" /></>),
  spark: (<><path d="M12 3l2 6.5L20.5 12 14 14l-2 7-2-7-6.5-2L10 9.5z" /></>),
  shield: (<><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>),
};

export const Icon: React.FC<{name: IconName; size?: number}> = ({name, size = 150}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: C.card, border: `5px solid ${C.ink}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none" stroke={C.accent}
      strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{P[name]}</svg>
  </div>
);
