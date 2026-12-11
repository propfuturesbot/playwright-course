import React from 'react';
// Bundled fonts: the same code and UI fonts on every render machine.
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import { Composition } from 'remotion';
import { walks } from './walks';
import { CodeWalk, FPS, walkFrames } from './scenes/CodeWalk';

/** One composition per built walk: `Code<id>`, e.g. Code07-02. Built by tools/codewalk.py. */
export const Root: React.FC = () => (
  <>
    {walks.map(({ id, walk }) => (
      <Composition
        key={id}
        id={`Code${id}`}
        component={CodeWalk}
        durationInFrames={walkFrames(walk)}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ walk }}
      />
    ))}
  </>
);
