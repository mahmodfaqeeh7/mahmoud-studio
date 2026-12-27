import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
/** A pre-rendered shot (e.g. a Three.js scene already timed to this beat), full frame. */
export const FullVideo: React.FC<{src: string}> = ({src}) => <AbsoluteFill style={{background: '#05070d'}}><OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>;
