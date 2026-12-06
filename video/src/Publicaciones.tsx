import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, fontFamily } from './marca';
import { LogoCitixen } from './logo';
import { Celeste, Coral, Lamina, Marco } from './Carruseles';

// Publicaciones de imagen de la primera semana (textos aprobados por Pablo el 6-dic). 1080×1350.

const Serie: React.FC<{ laminas: Lamina[] }> = ({ laminas }) => {
  const f = useCurrentFrame();
  const n = Math.min(f, laminas.length - 1);
  return <Marco l={laminas[n]} n={n + 1} total={laminas.length} />;
};

// P01 · Presentación (fijada), 3 láminas.
const P01_L: Lamina[] = [
  {
    logo: true,
    titulo: (
      <span style={{ fontSize: 150, lineHeight: 1, letterSpacing: -5 }}>
        Tu ciudad.
        <br />
        Tu voz.
        <br />
        <Coral>Tu decisión.</Coral>
      </span>
    ),
    pie: 'Desliza →',
  },
  {
    sobre: 'QUÉ ES CITIXEN',
    titulo: 'Ayudamos a los municipios a escuchar a sus vecinos todo el año.',
    extra: (
      <div style={{ display: 'flex', gap: 22, marginTop: 50 }}>
        {['JUNTAR', 'ENTENDER', 'RESPONDER'].map((t) => (
          <span key={t} style={{ padding: '16px 28px', borderRadius: 999, border: `3px solid ${C.celeste}`, fontWeight: 800, fontSize: 32, letterSpacing: 3 }}>
            {t}
          </span>
        ))}
      </div>
    ),
    texto: 'Juntar lo que dice la gente, entenderlo y responder.',
  },
  {
    sobre: 'QUÉ VAS A ENCONTRAR AQUÍ',
    titulo: (
      <>
        Historias, debates y herramientas para <Celeste>ciudades que escuchan</Celeste>.
      </>
    ),
    texto: 'Síguenos y súmate a la conversación.',
    pie: '@citixen.app',
  },
];

// P02 · Pregunta para la comunidad.
const P02_L: Lamina[] = [
  {
    sobre: 'PREGUNTA DE LA SEMANA',
    titulo: (
      <span style={{ fontSize: 100, lineHeight: 1.04 }}>
        Si pudieras arreglar <Coral>UNA</Coral> sola cosa de tu cuadra, ¿cuál sería?
      </span>
    ),
    texto: 'Te leemos en los comentarios.',
    pie: '@citixen.app',
  },
];

// P03 · Frase.
const P03_L: Lamina[] = [
  {
    titulo: (
      <span style={{ fontSize: 112, lineHeight: 1.02 }}>
        Escuchar no es preguntar.
        <br />
        <br />
        Es <Celeste>juntar</Celeste>, <Celeste>entender</Celeste> y <Celeste>responder</Celeste>.
      </span>
    ),
    pie: '@citixen.app',
  },
];

// P04 · Mito o realidad.
const Bloque: React.FC<{ etiqueta: string; color: string; texto: string; tachado?: boolean }> = ({ etiqueta, color, texto, tachado }) => (
  <div style={{ marginTop: 40 }}>
    <span style={{ padding: '10px 24px', borderRadius: 999, background: color, color: color === C.blanco ? C.navy : C.navy, fontWeight: 800, fontSize: 30, letterSpacing: 4 }}>{etiqueta}</span>
    <div
      style={{
        marginTop: 26,
        fontFamily,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.1,
        color: tachado ? 'rgba(255,255,255,0.55)' : C.blanco,
        textDecoration: tachado ? 'line-through' : undefined,
        textDecorationThickness: 5,
      }}
    >
      {texto}
    </div>
  </div>
);

const P04_L: Lamina[] = [
  {
    extra: (
      <>
        <Bloque etiqueta="MITO" color={C.blanco} texto="Participar es votar cada cuatro años." tachado />
        <div style={{ height: 50 }} />
        <Bloque etiqueta="REALIDAD" color={C.celeste} texto="También es opinar sobre tu plaza, tu calle o tu barrio, y saber qué se hizo con eso." />
      </>
    ),
    pie: '@citixen.app',
  },
];

export const P01: React.FC = () => <Serie laminas={P01_L} />;
export const P02: React.FC = () => <Serie laminas={P02_L} />;
export const P03: React.FC = () => <Serie laminas={P03_L} />;
export const P04: React.FC = () => <Serie laminas={P04_L} />;
export const LAMINAS_P = { P01: P01_L.length, P02: 1, P03: 1, P04: 1 };
