import React from 'react';
import { Composition } from 'remotion';
import { R01, DURACION_R01 } from './R01';
import { R02, DURACION_R02 } from './R02';
import { ALTO, ANCHO, FPS } from './marca';

export const Root: React.FC = () => (
  <>
    <Composition id="R01" component={R01} durationInFrames={DURACION_R01} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R02" component={R02} durationInFrames={DURACION_R02} fps={FPS} width={ANCHO} height={ALTO} />
  </>
);
