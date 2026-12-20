import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ResearchVideo} from './Video.jsx';

const Root = () => (
  <Composition
    id="ResearchVideo"
    component={ResearchVideo}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={300}
    defaultProps={{scenes: [], lang: 'el'}}
    calculateMetadata={({props}) => ({
      durationInFrames: Math.max(30, (props.scenes || []).reduce((a, s) => a + s.frames, 0)),
    })}
  />
);

registerRoot(Root);
