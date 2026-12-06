import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import tiempos from '../public/r04/tiempos.json';
import { C, fontFamily } from './marca';
import { Palabra, Subtitulos, TituloSincronizado } from './componentes';
import { crearPieza, Fondo, Pildora } from './plantilla';
import { LogoCitixen } from './logo';

// R04 · Educativo · «3 señales de que un municipio no está escuchando» (guion aprobado por Pablo el 6-dic)
const P = crearPieza(tiempos as { texto: string; duracion: number; palabras: Palabra[] }[], {
  pieza: 'r04',
  cola: 3.4,
  musica: { desde: 17, ganancia: 0.1 }, // «Upbeat Corporate Optimistic Strategy» (alexrockbeat)
});
export const DURACION_R04 = P.duracion;

// Aparición con rebote sincronizada con una palabra de la frase i (tiempos relativos a la escena).
const useEn = (p: Palabra[], comienzo: string, retraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = P.indice(p, comienzo);
  const s = k < 0 ? 0 : p[k].s;
  return spring({ frame: frame - Math.round((s - 0.05 + retraso) * fps), fps, config: { damping: 13, stiffness: 170 } });
};

const Numero: React.FC<{ n: string }> = ({ n }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 1, fps, config: { damping: 11, stiffness: 160 } });
  return (
    <div style={{ position: 'absolute', top: 250, width: 1080 - 60, textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 150,
          height: 150,
          borderRadius: 75,
          border: `5px solid ${C.celeste}`,
          fontFamily,
          fontWeight: 900,
          fontSize: 92,
          color: C.blanco,
          transform: `scale(${0.5 + a * 0.5})`,
          opacity: a,
        }}
      >
        {n}
      </div>
    </div>
  );
};

// Íconos simples (sin emojis: el render en la nube no tiene esas fuentes).
const Icono: React.FC<{ tipo: 'mensaje' | 'correo' | 'papel' | 'redes' | 'vecinos' | 'municipio' }> = ({ tipo }) => {
  const b = 'rgba(255,255,255,0.92)';
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      {tipo === 'mensaje' && <path d="M20 25 h80 a10 10 0 0 1 10 10 v40 a10 10 0 0 1 -10 10 h-45 l-20 18 v-18 h-15 a10 10 0 0 1 -10 -10 v-40 a10 10 0 0 1 10 -10z" fill={b} />}
      {tipo === 'correo' && (
        <g>
          <rect x={12} y={28} width={96} height={64} rx={8} fill={b} />
          <path d="M14 32 L60 66 L106 32" stroke={C.navy} strokeWidth={6} fill="none" />
        </g>
      )}
      {tipo === 'papel' && (
        <g>
          <path d="M28 10 h46 l22 22 v78 h-68z" fill={b} />
          {[44, 58, 72, 86].map((y) => (
            <rect key={y} x={40} y={y} width={42} height={5} rx={2} fill={C.navy} opacity={0.6} />
          ))}
        </g>
      )}
      {tipo === 'redes' && (
        <g>
          <circle cx={30} cy={60} r={16} fill={b} />
          <circle cx={88} cy={30} r={16} fill={b} />
          <circle cx={88} cy={90} r={16} fill={b} />
          <path d="M30 60 L88 30 M30 60 L88 90" stroke={b} strokeWidth={7} />
        </g>
      )}
      {tipo === 'vecinos' && (
        <g fill={b}>
          <circle cx={36} cy={40} r={14} />
          <circle cx={84} cy={40} r={14} />
          <circle cx={60} cy={34} r={16} />
          <path d="M14 96 a22 22 0 0 1 44 0z M62 96 a22 22 0 0 1 44 0z M34 100 a26 26 0 0 1 52 0z" />
        </g>
      )}
      {tipo === 'municipio' && (
        <g fill={b}>
          <path d="M10 44 L60 14 L110 44z" />
          {[22, 46, 70, 94].map((x) => (
            <rect key={x} x={x - 6} y={50} width={12} height={44} />
          ))}
          <rect x={10} y={98} width={100} height={10} />
        </g>
      )}
    </svg>
  );
};

const Escena0: React.FC = () => {
  const p = P.rel(0);
  const a = useEn(p, 'tres');
  return (
    <Fondo>
      <div
        style={{
          position: 'absolute',
          top: 300,
          width: 1080 - 60,
          textAlign: 'center',
          fontFamily,
          fontWeight: 900,
          fontSize: 380,
          lineHeight: 1,
          color: C.coral,
          transform: `scale(${1.4 - 0.4 * a})`,
          opacity: a,
        }}
      >
        3
      </div>
      <TituloSincronizado palabras={p.slice(1)} y={760} tam={92} />
    </Fondo>
  );
};

const Escena1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(1);
  const kMil = P.indice(p, 'mil');
  const tMil = p[kMil].s;
  const nadie = useEn(p, 'nadie');
  const tipos: ['mensaje' | 'correo' | 'papel' | 'redes', string, number, number, number][] = [
    ['mensaje', 'MENSAJES', 150, 520, -12],
    ['correo', 'CORREO', 560, 470, 9],
    ['papel', 'PAPEL', 330, 760, 14],
    ['redes', 'REDES', 690, 760, -8],
  ];
  return (
    <Fondo>
      <Numero n="1" />
      {tipos.map(([t, txt, x, y, r], k) => {
        const a = spring({ frame: frame - Math.round((tMil - 0.1 + k * 0.12) * fps), fps, config: { damping: 12, stiffness: 140 } });
        return (
          <div
            key={t}
            style={{
              position: 'absolute',
              left: x,
              top: y - (1 - a) * 500,
              width: 200,
              textAlign: 'center',
              opacity: Math.min(1, a * 1.5),
              transform: `rotate(${r * a}deg)`,
            }}
          >
            <Icono tipo={t} />
            <div style={{ fontFamily, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: C.blanco, marginTop: 6 }}>{txt}</div>
          </div>
        );
      })}
      {/* el lugar donde deberían juntarse: vacío */}
      <div
        style={{
          position: 'absolute',
          left: 290,
          top: 1010,
          width: 440,
          height: 150,
          borderRadius: 24,
          border: `4px dashed rgba(255,255,255,${0.2 + nadie * 0.5})`,
          opacity: nadie,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily,
          fontWeight: 700,
          fontSize: 30,
          color: 'rgba(255,255,255,0.6)',
          letterSpacing: 2,
        }}
      >
        SIN JUNTAR
      </div>
      <Subtitulos palabras={p} y={1250} tam={58} />
    </Fondo>
  );
};

const Escena2: React.FC = () => {
  const p = P.rel(2);
  const ida = useEn(p, 'pregunta');
  const vuelta = useEn(p, 'nunca');
  const cruz = useEn(p, 'respuestas');
  return (
    <Fondo>
      <Numero n="2" />
      <div style={{ position: 'absolute', left: 110, top: 560, textAlign: 'center', width: 200 }}>
        <Icono tipo="vecinos" />
        <div style={{ fontFamily, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: C.blanco }}>VECINOS</div>
      </div>
      <div style={{ position: 'absolute', left: 700, top: 560, textAlign: 'center', width: 200 }}>
        <Icono tipo="municipio" />
        <div style={{ fontFamily, fontWeight: 800, fontSize: 28, letterSpacing: 2, color: C.blanco }}>MUNICIPIO</div>
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* respuestas que van */}
        <path d="M320 600 L680 600" stroke={C.celeste} strokeWidth={8} strokeDasharray="360" strokeDashoffset={360 * (1 - ida)} />
        <path d="M660 584 L684 600 L660 616" stroke={C.celeste} strokeWidth={8} fill="none" opacity={ida} />
        <text x={500} y={570} textAnchor="middle" fill={C.celeste} fontFamily={fontFamily} fontWeight={800} fontSize={30} opacity={ida}>
          RESPUESTAS
        </text>
        {/* lo que se hizo: nunca vuelve */}
        <path d="M680 700 L320 700" stroke="rgba(255,255,255,0.45)" strokeWidth={6} strokeDasharray="14 14" opacity={vuelta} />
        <text x={500} y={760} textAlign="center" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontFamily={fontFamily} fontWeight={700} fontSize={28} opacity={vuelta}>
          ¿QUÉ SE HIZO?
        </text>
        <g opacity={cruz} transform={`translate(500 700) scale(${0.6 + cruz * 0.4})`}>
          <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke={C.blanco} strokeWidth={10} strokeLinecap="round" />
        </g>
      </svg>
      <Subtitulos palabras={p} y={1250} tam={58} />
    </Fondo>
  );
};

const Escena3: React.FC = () => {
  const p = P.rel(3);
  const opinion = useEn(p, 'opiniones');
  const gente = useEn(p, 'dijo');
  const tarjeta = (a: number, top: number, borde: string, fondo: string, children: React.ReactNode, apagada = false) => (
    <div
      style={{
        position: 'absolute',
        left: 140,
        top,
        width: 740,
        padding: '34px 40px',
        borderRadius: 28,
        border: `3px solid ${borde}`,
        background: fondo,
        opacity: a * (apagada ? 0.55 : 1),
        transform: `translateY(${(1 - a) * 40}px)`,
        fontFamily,
        color: C.blanco,
      }}
    >
      {children}
    </div>
  );
  return (
    <Fondo>
      <Numero n="3" />
      {tarjeta(
        opinion,
        480,
        C.blanco,
        'rgba(255,255,255,0.1)',
        <>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 2, opacity: 0.7 }}>LA DECISIÓN SE EXPLICA CON</div>
          <div style={{ fontSize: 58, fontWeight: 800, marginTop: 10 }}>«Creemos que…»</div>
        </>,
      )}
      {tarjeta(
        gente,
        780,
        'rgba(255,255,255,0.3)',
        'rgba(2,27,78,0.4)',
        <>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 2, opacity: 0.7 }}>Y QUEDA AFUERA LO QUE DIJO LA GENTE</div>
          <div style={{ fontSize: 40, fontWeight: 600, marginTop: 12, fontStyle: 'italic' }}>“La plaza no tiene luz de noche”</div>
          <div style={{ fontSize: 40, fontWeight: 600, marginTop: 8, fontStyle: 'italic' }}>“Faltan rampas en la esquina”</div>
        </>,
        true,
      )}
      <Subtitulos palabras={p} y={1250} tam={58} />
    </Fondo>
  );
};

const Escena4: React.FC = () => {
  const p = P.rel(4);
  const kEs = p.findIndex((x, i) => i > 2 && x.w.toLowerCase().startsWith('es'));
  const palabras: [string, string][] = [
    ['JUNTAR', 'juntar'],
    ['ENTENDER', 'entender'],
    ['RESPONDER', 'responder'],
  ];
  return (
    <Fondo>
      <TituloSincronizado palabras={p.slice(0, kEs)} y={330} tam={78} peso={800} />
      {palabras.map(([txt, w], k) => (
        <Palabrota key={txt} p={p} w={w} txt={txt} top={640 + k * 190} />
      ))}
    </Fondo>
  );
};

const Palabrota: React.FC<{ p: Palabra[]; w: string; txt: string; top: number }> = ({ p, w, txt, top }) => {
  const a = useEn(p, w);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: 1080 - 60,
        textAlign: 'center',
        fontFamily,
        fontWeight: 900,
        fontSize: 140,
        letterSpacing: -4,
        color: C.blanco,
        opacity: a,
        transform: `scale(${1.3 - 0.3 * a})`,
        filter: `blur(${(1 - a) * 8}px)`,
      }}
    >
      {txt}
    </div>
  );
};

const Escena5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(5);
  const logo = useEn(p, 'existe', 0.15);
  const gratis = useEn(p, 'gratis');
  const fin = spring({ frame: frame - Math.round((p[p.length - 1].e + 0.3) * fps), fps, config: { damping: 18 } });
  return (
    <Fondo>
      <div style={{ position: 'absolute', top: 520, width: 1080 - 60, display: 'flex', justifyContent: 'center', opacity: logo, transform: `scale(${0.85 + logo * 0.15})` }}>
        <LogoCitixen alto={170} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 720,
          width: 1080 - 60,
          textAlign: 'center',
          fontFamily,
          fontWeight: 800,
          fontSize: 76,
          letterSpacing: 2,
          color: C.celeste,
          opacity: logo,
        }}
      >
        Escucha
      </div>
      <div style={{ position: 'absolute', top: 880, width: 1080 - 60, textAlign: 'center', opacity: gratis, transform: `translateY(${(1 - gratis) * 20}px)` }}>
        <Pildora texto="GRATIS PARA MUNICIPIOS" color={C.coral} relleno tam={40} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1080,
          width: 1080 - 60,
          textAlign: 'center',
          fontFamily,
          opacity: fin,
          transform: `translateY(${(1 - fin) * 16}px)`,
          color: C.blanco,
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 34, opacity: 0.85 }}>Registra tu municipio</div>
        <div style={{ fontWeight: 800, fontSize: 52, marginTop: 10 }}>panel.citixen.app</div>
      </div>
    </Fondo>
  );
};

export const R04: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <P.Audios />
    <P.Escena i={0}>
      <Escena0 />
    </P.Escena>
    <P.Escena i={1}>
      <Escena1 />
    </P.Escena>
    <P.Escena i={2}>
      <Escena2 />
    </P.Escena>
    <P.Escena i={3}>
      <Escena3 />
    </P.Escena>
    <P.Escena i={4}>
      <Escena4 />
    </P.Escena>
    <P.Escena i={5}>
      <Escena5 />
    </P.Escena>
  </AbsoluteFill>
);
