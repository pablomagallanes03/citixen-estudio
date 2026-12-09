import React from 'react';
import { Composition } from 'remotion';
import { R01, DURACION_R01 } from './R01';
import { R02, DURACION_R02 } from './R02';
import { R02b, DURACION_R02B } from './R02b';
import { R04, DURACION_R04 } from './R04';
import { R03, DURACION_R03 } from './R03';
import { R05, DURACION_R05 } from './R05';
import { R06, DURACION_R06 } from './R06';
import { C01, C02, LAMINAS_C01, LAMINAS_C02, ANCHO_C, ALTO_C } from './Carruseles';
import { P01, P02, P03, P04, LAMINAS_P } from './Publicaciones';
import { SEMANA1, crearSerie, ANCHO_F, ALTO_F, PortadaR01, PortadaR06, CarruselDigitalizarFeed, DIGITALIZAR, CarruselDigitalizar2, DIGITALIZAR2, CarruselDigitalizar3, DIGITALIZAR3 } from './Feed';
import { CarruselDigitalizar, LAMINAS_DIGITALIZAR } from './Editorial';
import { GuiaEscucha, PAGINAS_GUIA } from './Guia';
import { ALTO, ANCHO, FPS } from './marca';

export const Root: React.FC = () => (
  <>
    <Composition id="R01" component={R01} durationInFrames={DURACION_R01} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R02" component={R02} durationInFrames={DURACION_R02} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R03" component={R03} durationInFrames={DURACION_R03} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R04" component={R04} durationInFrames={DURACION_R04} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R02b" component={R02b} durationInFrames={DURACION_R02B} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="C01" component={C01} durationInFrames={LAMINAS_C01} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    <Composition id="C02" component={C02} durationInFrames={LAMINAS_C02} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    <Composition id="P01" component={P01} durationInFrames={LAMINAS_P.P01} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    <Composition id="P02" component={P02} durationInFrames={1} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    <Composition id="P03" component={P03} durationInFrames={1} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    <Composition id="P04" component={P04} durationInFrames={1} fps={FPS} width={ANCHO_C} height={ALTO_C} />
    {Object.keys(SEMANA1).map((k) => (
      <Composition key={k} id={`S1-${k}`} component={crearSerie(k)} durationInFrames={SEMANA1[k].length} fps={FPS} width={ANCHO_F} height={ALTO_F} />
    ))}
    <Composition id="PortadaR06" component={PortadaR06} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="PortadaR01" component={PortadaR01} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="Digitalizar" component={CarruselDigitalizar} durationInFrames={LAMINAS_DIGITALIZAR.length} fps={FPS} width={1080} height={1350} />
    <Composition id="Guia" component={GuiaEscucha} durationInFrames={PAGINAS_GUIA.length} fps={FPS} width={1080} height={1350} />
    <Composition id="Digitalizar3" component={CarruselDigitalizar3} durationInFrames={DIGITALIZAR3.length} fps={FPS} width={1080} height={1350} />
    <Composition id="Digitalizar2" component={CarruselDigitalizar2} durationInFrames={DIGITALIZAR2.length} fps={FPS} width={1080} height={1350} />
    <Composition id="DigitalizarFeed" component={CarruselDigitalizarFeed} durationInFrames={DIGITALIZAR.length} fps={FPS} width={1080} height={1350} />
    <Composition id="R05" component={R05} durationInFrames={DURACION_R05} fps={FPS} width={ANCHO} height={ALTO} />
    <Composition id="R06" component={R06} durationInFrames={DURACION_R06} fps={FPS} width={ANCHO} height={ALTO} />
  </>
);
