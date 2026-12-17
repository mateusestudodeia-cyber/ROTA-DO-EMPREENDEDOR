import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episodio} from './Episodio';
import {W, H} from './estilo';

const FPS = 30;

const Raiz: React.FC = () => (
  <Composition
    id="Episodio"
    component={Episodio as any}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={300}
    defaultProps={{beats: [], palavras: [], duracao: 10}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.ceil(((props.duracao || 10) + 0.5) * FPS)})}
  />
);

registerRoot(Raiz);
