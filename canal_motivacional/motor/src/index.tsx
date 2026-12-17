import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episodio} from './Episodio';

const FPS = 30;
const Raiz: React.FC = () => (
  <Composition
    id="Episodio"
    component={Episodio as any}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={300}
    defaultProps={{beats: [], palavras: [], duracao: 10}}
    calculateMetadata={({props}: any) => ({durationInFrames: Math.ceil(((props.duracao || 10) + 0.6) * FPS)})}
  />
);
registerRoot(Raiz);
