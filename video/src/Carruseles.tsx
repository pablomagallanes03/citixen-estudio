import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, fontFamily } from './marca';
import { LogoCitixen } from './logo';

// Carruseles de Instagram (1080×1350). Cada cuadro de la composición es una lámina.
// Guiones aprobados por Pablo el 6-dic (lote 1). Coral: como máximo dos usos por carrusel.

export const ANCHO_C = 1080;
export const ALTO_C = 1350;

export type Lamina = {
  sobre?: string; // línea superior en celeste
  titulo?: React.ReactNode;
  texto?: React.ReactNode;
  grande?: React.ReactNode; // cifra o palabra gigante
  imagen?: { src: string; zona: [number, number, number, number]; anchoImg?: number }; // captura real y zona a mostrar
  demo?: boolean;
  pie?: React.ReactNode;
  logo?: boolean;
  extra?: React.ReactNode;
};

export const Marco: React.FC<{ l: Lamina; n: number; total: number }> = ({ l, n, total }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #021B4E 0%, #032C7A 75%, #0A3D91 100%)', fontFamily, color: C.blanco }}>
    <div style={{ position: 'absolute', left: 90, right: 90, top: 90, bottom: 170, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      {l.sobre ? <div style={{ fontWeight: 700, fontSize: 30, letterSpacing: 6, color: C.celeste }}>{l.sobre}</div> : null}
      {l.logo ? (
        <div style={{ marginTop: 10 }}>
          <LogoCitixen alto={92} />
        </div>
      ) : null}
      {l.grande ? <div style={{ fontWeight: 900, fontSize: 260, lineHeight: 1, letterSpacing: -10, marginTop: 40 }}>{l.grande}</div> : null}
      {l.titulo ? <div style={{ fontWeight: 900, fontSize: l.imagen ? 66 : 84, lineHeight: 1.05, letterSpacing: -2, marginTop: 34 }}>{l.titulo}</div> : null}
      {l.texto ? <div style={{ fontWeight: 500, fontSize: l.imagen ? 36 : 44, lineHeight: 1.3, marginTop: 30, color: 'rgba(255,255,255,0.88)' }}>{l.texto}</div> : null}
      {l.imagen ? <Captura {...l.imagen} demo={l.demo} /> : null}
      {l.extra}
    </div>
    {l.pie ? <div style={{ position: 'absolute', left: 90, bottom: 80, fontWeight: 700, fontSize: 34 }}>{l.pie}</div> : null}
    {total > 1 ? (
      <div style={{ position: 'absolute', right: 90, bottom: 60, fontWeight: 700, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.5)' }}>
        {n} / {total}
      </div>
    ) : null}
  </AbsoluteFill>
);

const Captura: React.FC<{ src: string; zona: [number, number, number, number]; anchoImg?: number; demo?: boolean }> = ({ src, zona, anchoImg = 1440, demo }) => {
  const ancho = 900;
  const escala = ancho / zona[2];
  const alto = Math.min(560, zona[3] * escala);
  return (
    <div style={{ position: 'relative', marginTop: 40, width: ancho, height: alto, borderRadius: 24, overflow: 'hidden', background: '#e7ecf0', boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', left: -zona[0] * escala, top: -zona[1] * escala, width: anchoImg * escala, maxWidth: 'none' }} />
      {demo ? (
        <div
          style={{
            position: 'absolute',
            right: 16,
            top: 16,
            padding: '8px 16px',
            borderRadius: 999,
            background: 'rgba(2,27,78,0.85)',
            fontWeight: 700,
            fontSize: 20,
            letterSpacing: 2,
            color: C.blanco,
          }}
        >
          DEMO CON DATOS DE PRUEBA
        </div>
      ) : null}
    </div>
  );
};

export const Coral: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.coral }}>{children}</span>;
export const Celeste: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.celeste }}>{children}</span>;

const Meses: React.FC = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 18, marginTop: 50, width: 900 }}>
    {['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'].map((m, k) => (
      <div
        key={m}
        style={{
          height: 120,
          borderRadius: 16,
          border: '2px solid rgba(255,255,255,0.2)',
          background: k === 9 ? C.blanco : 'rgba(255,255,255,0.04)',
          color: k === 9 ? C.navy : 'rgba(255,255,255,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 2,
        }}
      >
        {m}
      </div>
    ))}
  </div>
);

// C01 · Concepto · «Presupuesto participativo en 6 láminas» (no nombra a Citixen salvo la cuenta).
const C01_LAMINAS: Lamina[] = [
  {
    sobre: 'PRESUPUESTO PARTICIPATIVO',
    titulo: (
      <>
        Qué es y por qué <Celeste>casi nunca alcanza</Celeste>
      </>
    ),
    texto: 'En 6 láminas.',
    pie: 'Desliza →',
  },
  {
    sobre: 'QUÉ ES',
    titulo: 'Los vecinos deciden en qué se invierte una parte del presupuesto público.',
    texto: 'No es una encuesta de opinión: lo que se vota se presupuesta.',
  },
  {
    sobre: 'DE DÓNDE VIENE',
    grande: <Coral>1989</Coral>,
    titulo: 'Porto Alegre, Brasil.',
    texto: 'La ciudad abrió asambleas barrio por barrio para decidir juntos en qué gastar.',
  },
  {
    sobre: 'QUÉ LOGRÓ',
    titulo: 'Las prioridades de los barrios empezaron a marcar dónde se invertía.',
    texto: 'La idea cruzó fronteras: hoy se usa en miles de ciudades del mundo.',
  },
  {
    sobre: 'SU LÍMITE',
    titulo: 'Una votación al año.',
    texto: 'Y después, poca información sobre qué pasó con lo votado.',
    extra: <Meses />,
  },
  {
    sobre: 'LA PREGUNTA',
    titulo: (
      <>
        ¿Y si los vecinos pudieran participar <Coral>todo el año</Coral>, y ver qué se hizo con lo que dijeron?
      </>
    ),
    texto: 'Te leemos en los comentarios.',
    pie: '@citixen.app',
  },
];

// C02 · Comercial · «Cómo empieza un municipio con Citixen Escucha». Solo capacidades verificadas (verificado/capacidades.md).
const C02_LAMINAS: Lamina[] = [
  {
    logo: true,
    sobre: undefined,
    titulo: (
      <>
        Escuchar a tu ciudad, <Celeste>paso a paso</Celeste>
      </>
    ),
    texto: 'Cómo empieza un municipio con Citixen Escucha.',
    pie: 'Desliza →',
  },
  {
    sobre: 'PASO 1 · REGISTRO GRATIS',
    titulo: 'Entra a panel.citixen.app y registra tu municipio.',
    texto: 'Dos pasos y un código que llega por correo. Gratis y sin vencimiento.',
  },
  {
    sobre: 'PASO 2 · VERIFICACIÓN',
    titulo: 'Con un correo institucional, el municipio queda verificado solo.',
    texto: 'Correos .gob, .gov, .gub o .gouv. Si no, el equipo de Citixen lo revisa.',
  },
  {
    sobre: 'PASO 3 · CREA UN LUGAR',
    titulo: 'Una plaza, un centro vecinal, una calle.',
    texto: 'Cada Lugar tiene su QR para descargar. El plan gratuito incluye hasta 5.',
    imagen: { src: 'r03/lugares.jpg', zona: [84, 103, 1356, 709] },
    demo: true,
  },
  {
    sobre: 'PASO 4 · LOS VECINOS OPINAN',
    titulo: 'Escanean el QR y dejan su aporte.',
    texto: 'Sin crear cuenta y sin dar su nombre.',
    imagen: { src: 'r03/formulario.jpg', zona: [0, 40, 590, 380], anchoImg: 590 },
    demo: true,
  },
  {
    sobre: 'PASO 5 · ENTIENDE Y RESPONDE',
    titulo: 'Citixen propone temas; tu equipo los confirma.',
    texto: 'Cada hallazgo, con citas textuales. Registras acciones y respondes a los vecinos.',
    imagen: { src: 'r03/hallazgo.jpg', zona: [912, 248, 400, 420] },
    demo: true,
  },
  {
    logo: true,
    titulo: 'Prueba la demo o registra tu municipio.',
    texto: 'panel.citixen.app',
    extra: (
      <div style={{ marginTop: 50 }}>
        <span style={{ padding: '22px 44px', borderRadius: 999, background: C.coral, color: C.navy, fontWeight: 800, fontSize: 40, letterSpacing: 2 }}>
          GRATIS PARA MUNICIPIOS
        </span>
      </div>
    ),
  },
];

const Carrusel: React.FC<{ laminas: Lamina[] }> = ({ laminas }) => {
  const f = useCurrentFrame();
  const n = Math.min(f, laminas.length - 1);
  return <Marco l={laminas[n]} n={n + 1} total={laminas.length} />;
};

export const C01: React.FC = () => <Carrusel laminas={C01_LAMINAS} />;
export const C02: React.FC = () => <Carrusel laminas={C02_LAMINAS} />;
export const LAMINAS_C01 = C01_LAMINAS.length;
export const LAMINAS_C02 = C02_LAMINAS.length;
