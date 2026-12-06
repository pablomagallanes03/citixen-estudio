import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, fontFamily } from './marca';
import { LogoCitixen } from './logo';

// Estilo «editorial» (pedido de Pablo, 6-dic-2026, con @movimientoaldesarrollo como referente):
// fondo noche con cuadrícula sutil, fotos desaturadas, un solo acento (celeste) en el texto,
// diagramas en lugar de texto corrido. La firma de Citixen es el recorrido ESCUCHAR → ENTENDER → RESPONDER.
// 1080×1350.

const NOCHE = '#0B1630';
const LINEA = 'rgba(255,255,255,0.10)';
const CELESTE = C.celeste;
const BLANCO = '#ffffff';
const SUAVE = 'rgba(255,255,255,0.72)';

export const Acento: React.FC<{ children: React.ReactNode; coral?: boolean }> = ({ children, coral }) => (
  <span style={{ color: coral ? C.coral : CELESTE }}>{children}</span>
);

const Cuadricula: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage: `linear-gradient(${LINEA} 1px, transparent 1px), linear-gradient(90deg, ${LINEA} 1px, transparent 1px)`,
      backgroundSize: '54px 54px',
      opacity: 0.45,
    }}
  />
);

// Firma mínima antes de la bajada: tres puntos unidos (el recorrido en miniatura).
const Firma: React.FC = () => (
  <svg width={70} height={20} style={{ marginRight: 18, flexShrink: 0, marginTop: 10 }}>
    <line x1={6} y1={10} x2={64} y2={10} stroke={CELESTE} strokeWidth={3} strokeDasharray="5 5" />
    {[6, 35, 64].map((x) => (
      <circle key={x} cx={x} cy={10} r={6} fill={CELESTE} />
    ))}
  </svg>
);

export const Lamina: React.FC<{
  etiqueta?: string;
  foto?: string;
  titulo?: React.ReactNode;
  tam?: number;
  bajada?: React.ReactNode;
  arriba?: number;
  contador?: string;
  children?: React.ReactNode;
}> = ({ etiqueta = 'CITIXEN · ANÁLISIS', foto, titulo, tam = 104, bajada, arriba = 250, contador, children }) => (
  <AbsoluteFill style={{ background: NOCHE, fontFamily, color: BLANCO, overflow: 'hidden' }}>
    {foto ? (
      <>
        <Img src={staticFile(foto)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.05) brightness(0.55)' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(11,22,48,0.55) 0%, rgba(11,22,48,0.35) 40%, rgba(11,22,48,0.92) 100%)', mixBlendMode: 'normal' }} />
      </>
    ) : null}
    <Cuadricula />
    <div style={{ position: 'absolute', left: 72, top: 64, fontWeight: 600, fontSize: 24, letterSpacing: 4, color: SUAVE }}>{etiqueta}</div>
    <div style={{ position: 'absolute', right: 66, top: 56, opacity: 0.9 }}>
      <LogoCitixen alto={34} />
    </div>
    <div style={{ position: 'absolute', left: 72, right: 72, top: arriba }}>
      {titulo ? <div style={{ fontWeight: 800, fontSize: tam, lineHeight: 1.08, letterSpacing: -tam * 0.035 }}>{titulo}</div> : null}
      {bajada ? (
        <div style={{ display: 'flex', marginTop: 40, fontWeight: 500, fontSize: 36, lineHeight: 1.35, color: SUAVE }}>
          <Firma />
          <div>{bajada}</div>
        </div>
      ) : null}
    </div>
    {children}
    {contador ? <div style={{ position: 'absolute', right: 72, bottom: 48, fontWeight: 600, fontSize: 22, letterSpacing: 3, color: 'rgba(255,255,255,0.45)' }}>{contador}</div> : null}
  </AbsoluteFill>
);

const Caja: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; acento?: boolean; tenue?: boolean }> = ({ x, y, w, h, children, acento, tenue }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      border: `2px solid ${acento ? CELESTE : 'rgba(255,255,255,0.35)'}`,
      background: acento ? 'rgba(60,158,206,0.16)' : 'rgba(255,255,255,0.04)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 26px',
      fontWeight: 600,
      fontSize: 30,
      lineHeight: 1.25,
      color: tenue ? SUAVE : BLANCO,
    }}
  >
    {children}
  </div>
);

// ───────── Carrusel «Digitalizar trámites no es modernizar el Estado» (textos aprobados por Pablo, 6-dic) ─────────

const L1: React.FC = () => (
  <Lamina
    foto="feed/plaza.jpg"
    titulo={<>Digitalizar trámites <Acento>no es modernizar el Estado.</Acento></>}
    tam={112}
    arriba={560}
    bajada="Un municipio moderno se mide por cómo escucha y qué hace con lo que oye."
  />
);

const L2: React.FC = () => (
  <Lamina etiqueta="EL MODELO DE SIEMPRE" titulo={<>Todo en línea. <Acento>Y nadie escucha.</Acento></>} tam={84} arriba={180} contador="2 / 7">
    {['Formulario web', 'Chatbot', 'Correo'].map((t, i) => (
      <Caja key={t} x={72} y={560 + i * 150} w={330} h={100}>
        {t}
      </Caja>
    ))}
    <svg width={1080} height={1350} style={{ position: 'absolute' }}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M402 ${610 + i * 150} L 640 760`} stroke="rgba(255,255,255,0.45)" strokeWidth={3} fill="none" />
      ))}
      <path d="M640 760 l-18 -4 l6 16z" fill="rgba(255,255,255,0.6)" />
      {/* respuesta que nunca vuelve */}
      <path d="M830 860 C 830 1080, 400 1120, 240 1060" stroke={CELESTE} strokeWidth={3} strokeDasharray="10 10" fill="none" />
      <g transform="translate(560 1092)">
        <circle r={24} fill={NOCHE} stroke={CELESTE} strokeWidth={3} />
        <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={CELESTE} strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 660,
        top: 660,
        width: 340,
        height: 200,
        background: '#050b1a',
        border: '2px solid rgba(255,255,255,0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: 64,
        color: SUAVE,
      }}
    >
      ¿?
      <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 3, marginTop: 6 }}>CAJA CERRADA</div>
    </div>
    <div style={{ position: 'absolute', left: 72, top: 1140, fontWeight: 600, fontSize: 26, letterSpacing: 3, color: CELESTE }}>LA RESPUESTA NUNCA VUELVE AL VECINO</div>
  </Lamina>
);

const L3: React.FC = () => {
  const filas: [string, string][] = [
    ['Una encuesta al año', 'Lugares abiertos todo el año, cada uno con su QR'],
    ['Respuestas que nadie lee', 'Citixen propone temas y el equipo los confirma'],
    ['Conclusiones sin respaldo', 'Cada hallazgo, con citas textuales'],
    ['Nadie sabe qué pasó', 'Acciones con estado y respuesta a los vecinos'],
  ];
  return (
    <Lamina etiqueta="¿QUÉ PROPONEMOS?" titulo={<>Escuchar <Acento>todo el año.</Acento></>} tam={96} arriba={170} contador="3 / 7">
      <div style={{ position: 'absolute', left: 72, top: 400, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: SUAVE }}>HOY</div>
      <div style={{ position: 'absolute', left: 520, top: 400, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: CELESTE }}>CÓMO DEBERÍA SER</div>
      {filas.map(([a, b], i) => (
        <React.Fragment key={a}>
          <Caja x={72} y={450 + i * 190} w={360} h={150} tenue>
            {a}
          </Caja>
          <svg width={1080} height={1350} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M446 ${525 + i * 190} L 500 ${525 + i * 190}`} stroke={CELESTE} strokeWidth={3} />
            <path d={`M500 ${525 + i * 190} l-12 -8 l0 16z`} fill={CELESTE} />
          </svg>
          <Caja x={520} y={450 + i * 190} w={488} h={150} acento>
            {b}
          </Caja>
        </React.Fragment>
      ))}
    </Lamina>
  );
};

const L4: React.FC = () => {
  const pasos: [string, string][] = [
    ['Aporte', 'En el QR del Lugar, sin crear cuenta'],
    ['Temas', 'Citixen propone; el equipo confirma'],
    ['Hallazgos', 'Con citas textuales de los vecinos'],
    ['Acción', 'Con estado y seguimiento'],
    ['Respuesta', 'A quienes participaron'],
  ];
  return (
    <Lamina etiqueta="CÓMO FUNCIONA" titulo={<>Del aporte <Acento>a la respuesta.</Acento></>} tam={84} arriba={170} contador="4 / 7">
      {pasos.map(([t, d], i) => (
        <React.Fragment key={t}>
          <div
            style={{
              position: 'absolute',
              left: 72,
              top: 380 + i * 170,
              width: 936,
              height: 118,
              border: `2px solid ${i === 4 ? CELESTE : 'rgba(255,255,255,0.35)'}`,
              background: i === 4 ? 'rgba(60,158,206,0.18)' : 'rgba(255,255,255,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 32px',
            }}
          >
            <span style={{ fontWeight: 800, fontSize: 40 }}>{t}</span>
            <span style={{ fontWeight: 500, fontSize: 28, color: SUAVE }}>{d}</span>
          </div>
          {i < 4 ? (
            <svg width={1080} height={1350} style={{ position: 'absolute', left: 0, top: 0 }}>
              <path d={`M540 ${498 + i * 170} L540 ${548 + i * 170}`} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
              <path d={`M540 ${550 + i * 170} l-9 -14 l18 0z`} fill="rgba(255,255,255,0.6)" />
            </svg>
          ) : null}
        </React.Fragment>
      ))}
    </Lamina>
  );
};

const L5: React.FC = () => {
  const citas = ['«De noche la plaza queda muy oscura»', '«Faltan luces en el sendero»', '«Los faroles están quemados»', '«No se ve nada después de las 8»'];
  return (
    <Lamina etiqueta="¿PARA QUÉ SIRVE?" titulo={<>Una opinión es una anécdota. <Acento>Cien opiniones con citas son evidencia.</Acento></>} tam={72} arriba={170} contador="5 / 7">
      {citas.map((c, i) => (
        <div
          key={c}
          style={{
            position: 'absolute',
            left: 72 + (i % 2) * 40,
            top: 560 + i * 92,
            padding: '16px 24px',
            border: '2px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.05)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 28,
            color: SUAVE,
            transform: `rotate(${[-1.5, 1, -0.5, 1.5][i]}deg)`,
          }}
        >
          {c}
        </div>
      ))}
      <svg width={1080} height={1350} style={{ position: 'absolute' }}>
        <path d="M640 760 C 700 760, 700 860, 740 860" stroke={CELESTE} strokeWidth={3} fill="none" strokeDasharray="8 8" />
      </svg>
      <div style={{ position: 'absolute', left: 620, top: 880, width: 388, padding: 28, border: `2px solid ${CELESTE}`, background: 'rgba(60,158,206,0.16)' }}>
        <div style={{ fontWeight: 700, fontSize: 22, letterSpacing: 3, color: CELESTE }}>HALLAZGO · ILUMINACIÓN</div>
        <div style={{ fontWeight: 700, fontSize: 32, lineHeight: 1.25, marginTop: 12 }}>Los vecinos señalan que la plaza queda oscura de noche.</div>
        <div style={{ fontWeight: 500, fontSize: 24, marginTop: 12, color: SUAVE }}>Con las citas que lo respaldan</div>
      </div>
      <div style={{ position: 'absolute', left: 72, top: 1230, fontWeight: 500, fontSize: 22, color: 'rgba(255,255,255,0.45)' }}>Ejemplo ilustrativo</div>
    </Lamina>
  );
};

const Recorrido: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: 180 }}>
    <svg width={1080} height={180} style={{ position: 'absolute' }}>
      <line x1={0} y1={60} x2={1080} y2={60} stroke="rgba(255,255,255,0.2)" strokeWidth={3} strokeDasharray="12 14" />
    </svg>
    {['ESCUCHAR', 'ENTENDER', 'RESPONDER'].map((t, i) => (
      <div key={t} style={{ position: 'absolute', left: 190 + i * 350 - 70, top: 0, width: 140, textAlign: 'center' }}>
        <div style={{ width: 120, height: 120, margin: '0 auto', borderRadius: 60, border: `3px solid ${CELESTE}`, background: i === 2 ? CELESTE : NOCHE }} />
        <div style={{ marginTop: 12, fontWeight: 700, fontSize: 20, letterSpacing: 3, color: SUAVE }}>{t}</div>
      </div>
    ))}
  </div>
);

const L6: React.FC = () => (
  <Lamina etiqueta="CONCLUSIÓN" arriba={260} contador="6 / 7">
    <div style={{ position: 'absolute', left: 72, right: 72, top: 260 }}>
      <div style={{ fontWeight: 400, fontSize: 82, lineHeight: 1.12, letterSpacing: -2 }}>
        Un municipio moderno <u style={{ textDecorationThickness: 4, textUnderlineOffset: 10 }}>no</u> es el que más digitaliza.
      </div>
      <div style={{ fontWeight: 800, fontSize: 92, lineHeight: 1.1, letterSpacing: -3, marginTop: 30 }}>
        Es el que <Acento>mejor responde.</Acento>
      </div>
    </div>
    <Recorrido y={1000} />
  </Lamina>
);

const L7: React.FC = () => (
  <Lamina etiqueta="PARA MUNICIPIOS" foto="feed/plaza.jpg" titulo={<>¿Trabajas en un municipio?</>} tam={92} arriba={300} contador="7 / 7">
    <div style={{ position: 'absolute', left: 72, right: 72, top: 560, padding: 44, background: 'rgba(5,11,26,0.85)', border: '2px solid rgba(255,255,255,0.25)' }}>
      <div style={{ fontWeight: 600, fontSize: 24, letterSpacing: 4, color: SUAVE }}>GUÍA GRATUITA</div>
      <div style={{ fontWeight: 700, fontSize: 52, lineHeight: 1.15, marginTop: 14 }}>De la encuesta a la escucha continua</div>
      <div style={{ marginTop: 40, padding: '26px 30px', background: CELESTE, color: '#021B4E', fontWeight: 800, fontSize: 40 }}>
        Comenta GUÍA y te la enviamos por mensaje.
      </div>
    </div>
  </Lamina>
);

export const LAMINAS_DIGITALIZAR = [L1, L2, L3, L4, L5, L6, L7];

export const CarruselDigitalizar: React.FC = () => {
  const f = useCurrentFrame();
  const L = LAMINAS_DIGITALIZAR[Math.min(f, LAMINAS_DIGITALIZAR.length - 1)];
  return <L />;
};
