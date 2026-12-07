import {registerRoot, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {RemotionRoot} from './Root';

// 日本語フォントをリポジトリに同梱（クラウドなどフォントのない環境でも同じ見た目にする）
loadFont({family: 'Noto Sans JP App', url: staticFile('fonts/NotoSansJP.ttf'), weight: '100 900', format: 'truetype'});

registerRoot(RemotionRoot);
