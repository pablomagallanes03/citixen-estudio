import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import tiempos from '../public/r02b/tiempos.json';
import { C, fontFamily } from './marca';
import { FondoVideo, Palabra, Sobrelinea, Subtitulos, TituloSincronizado } from './componentes';
import { crearPieza, Fondo, Pildora } from './plantilla';

// R02 v2 · Debate · «¿Qué se arregla primero?» (guion aprobado por Pablo el 6-dic)
const P = crearPieza(tiempos as { texto: string; duracion: number; palabras: Palabra[] }[], {
  pieza: 'r02b',
  musica: { desde: 10, ganancia: 0.16 }, // «Long Day» (PurrpleCat), piano tranquilo
});
export const DURACION_R02B = P.duracion;

const seg = (f: number, fps: number) => f / fps;
const E = 1.25; // escala de la ilustración

// La cuadra ilustrada: bache en la calle, luminaria que parpadea y se apaga, plaza descuidada.
// Se mantiene durante las frases 1 y 2. En «una sola», un selector recorre los tres problemas.
const Cuadra: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = seg(frame, fps);
  const p0 = P.rel(0);
  const ts = (i: number) => p0[i].s;
  const iBache = P.indice(p0, 'bache');
  const iLum = P.indice(p0, 'luminaria');
  const iPlaza = P.indice(p0, 'plaza');
  // Tiempos de la frase 2 relativos al inicio de esta escena (que empieza en 0).
  const p1 = P.lineas[1].palabras.map((x) => ({ ...x, s: x.s + P.lineas[1].inicio, e: x.e + P.lineas[1].inicio }));
  const tUna = p1[P.indice(p1, 'una')].s;
  const aparece = (s: number) => spring({ frame: frame - Math.round((s - 0.05) * fps), fps, config: { damping: 13, stiffness: 170 } });
  const aB = aparece(ts(iBache));
  const aL = aparece(ts(iLum));
  const aP = aparece(ts(iPlaza));
  // Luminaria: parpadea al nombrarla y queda apagada.
  const dl = t - ts(iLum);
  const luz = dl < 0 ? 0.9 : dl < 0.9 ? (Math.sin(dl * 40) > 0.2 ? 0.9 : 0.1) : 0.06;
  // Selector: recorre los tres problemas desde «una sola» y queda sobre los tres con un «?».
  const ds = t - tUna;
  const objetivos = [250, 540, 820];
  const paso = Math.floor(Math.max(0, ds) / 0.22);
  const sel = ds < 0 ? -1 : paso < 6 ? paso % 3 : 3;
  const atenuar = (k: number) => (sel < 0 || sel === 3 ? 1 : sel === k ? 1 : 0.35);
  const pregunta = spring({ frame: frame - Math.round((tUna + 6 * 0.22) * fps), fps, config: { damping: 11 } });
  const rotulo = (txt: string, x: number, a: number, k: number) => (
    <div
      style={{
        position: 'absolute',
        left: 540 + (x - 540) * E - 160,
        width: 320,
        top: 860 + (1040 - 800) * E,
        textAlign: 'center',
        opacity: a * atenuar(k),
        transform: `translateY(${(1 - a) * 20}px) scale(${0.8 + a * 0.2})`,
        fontFamily,
        fontWeight: 800,
        fontSize: 34,
        lineHeight: 1.15,
        letterSpacing: 2,
        color: C.blanco,
      }}
    >
      {txt}
    </div>
  );
  return (
    <Fondo>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g transform={`translate(${540 - 540 * E} ${860 - 800 * E}) scale(${E})`}>
        {/* edificios del fondo */}
        {[60, 190, 330, 470, 610, 740, 880].map((x, k) => (
          <rect key={x} x={x} y={560 - (k % 3) * 70} width={120} height={300 + (k % 3) * 70} fill="rgba(255,255,255,0.05)" rx={6} />
        ))}
        {/* vereda y calle */}
        <rect x={0} y={860} width={1080} height={40} fill="rgba(255,255,255,0.16)" />
        <rect x={0} y={900} width={1080} height={120} fill="rgba(0,0,0,0.28)" />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <rect key={k} x={40 + k * 180} y={956} width={90} height={8} fill="rgba(255,255,255,0.25)" rx={4} />
        ))}
        {/* bache */}
        <g opacity={aB * atenuar(0)} transform={`translate(250 958) scale(${0.6 + aB * 0.4})`}>
          <ellipse cx={0} cy={0} rx={95} ry={26} fill="#0b0f1a" />
          <ellipse cx={0} cy={-4} rx={80} ry={16} fill="#05070d" />
          <path d="M-95 0 L-130 -14 M90 4 L135 18 M20 22 L35 40 M-30 -24 L-45 -40" stroke="#0b0f1a" strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(120 -10)">
            <path d="M-22 0 L22 0 L8 -70 L-8 -70 Z" fill={C.coral} />
            <rect x={-16} y={-44} width={32} height={10} fill="#fff" />
            <rect x={-30} y={-4} width={60} height={8} rx={3} fill={C.coral} />
          </g>
        </g>
        {/* luminaria */}
        <g opacity={0.35 + 0.65 * aL * atenuar(1)}>
          <rect x={534} y={500} width={12} height={360} fill="rgba(255,255,255,0.55)" />
          <path d="M540 500 Q540 470 600 470 L630 470" stroke="rgba(255,255,255,0.55)" strokeWidth={12} fill="none" />
          <rect x={600} y={470} width={70} height={22} rx={8} fill="rgba(255,255,255,0.7)" />
          <path d={`M605 492 L665 492 L740 860 L530 860 Z`} fill={`rgba(255,220,140,${luz * 0.35})`} />
          <ellipse cx={635} cy={494} rx={30} ry={8} fill={`rgba(255,230,160,${luz})`} />
        </g>
        {/* plaza: árbol seco y banco roto */}
        <g opacity={aP * atenuar(2)} transform={`translate(820 860) scale(${0.6 + aP * 0.4})`}>
          <rect x={-110} y={-6} width={220} height={10} fill="rgba(120,160,90,0.35)" />
          <rect x={-6} y={-230} width={12} height={230} fill="#6b4f3a" />
          <path d="M0 -150 L-60 -210 M0 -180 L50 -240 M0 -120 L45 -160 M-60 -210 L-80 -235" stroke="#6b4f3a" strokeWidth={8} strokeLinecap="round" />
          <rect x={-100} y={-48} width={70} height={10} fill="rgba(255,255,255,0.5)" transform="rotate(-8 -65 -43)" />
          <rect x={-20} y={-44} width={80} height={10} fill="rgba(255,255,255,0.5)" />
          <rect x={-90} y={-40} width={8} height={40} fill="rgba(255,255,255,0.5)" />
          <rect x={50} y={-36} width={8} height={36} fill="rgba(255,255,255,0.5)" />
        </g>
        {/* selector */}
        {sel >= 0 && sel < 3 ? (
          <rect x={objetivos[sel] - 140} y={430} width={280} height={720} rx={30} fill="none" stroke={C.celeste} strokeWidth={6} />
        ) : null}
        </g>
      </svg>
      {rotulo('BACHE', 250, aB, 0)}
      {rotulo('LUMINARIA\nROTA'.replace('\n', ' '), 540, aL, 1)}
      {rotulo('PLAZA ABANDONADA', 820, aP, 2)}
      <div
        style={{
          position: 'absolute',
          top: 240,
          width: 1080 - 60,
          textAlign: 'center',
          fontFamily,
          fontWeight: 900,
          fontSize: 150,
          color: C.coral,
          opacity: pregunta,
          transform: `scale(${1.5 - 0.5 * pregunta})`,
        }}
      >
        ¿?
      </div>
      <Subtitulos palabras={t < P.lineas[1].inicio - 0.1 ? P.rel(0) : p1} y={1300} tam={60} />
    </Fondo>
  );
};

const QuienElige: React.FC = () => {
  const p = P.rel(2);
  return (
    <Fondo>
      <TituloSincronizado palabras={p} y={620} tam={110} resaltar={['quién']} colorResalte={C.celeste} />
    </Fondo>
  );
};

const Postura: React.FC<{ i: number; rotulo: string; src: string; desde: number }> = ({ i, rotulo, src, desde }) => (
  <AbsoluteFill>
    <FondoVideo src={src} desde={desde} zoom={[1.04, 1.12]} oscuro={0.5} />
    <div style={{ position: 'absolute', top: 300, width: 1080 - 60, textAlign: 'center' }}>
      <Pildora texto={rotulo} color={C.celeste} relleno tam={44} />
    </div>
    <Subtitulos palabras={P.rel(i)} y={1180} tam={62} />
  </AbsoluteFill>
);

const Pregunta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(P.ultima);
  const op = (w: string) => {
    const k = P.indice(p, w);
    return spring({ frame: frame - Math.round((p[k].s - 0.05) * fps), fps, config: { damping: 12, stiffness: 180 } });
  };
  const opciones: [string, number][] = [
    ['TÉCNICOS', op('técnicos')],
    ['VECINOS', op('vecinos')],
    ['LOS DOS', op('dos')],
  ];
  const fin = spring({ frame: frame - Math.round((p[p.length - 1].e + 0.4) * fps), fps, config: { damping: 18 } });
  return (
    <Fondo>
      <TituloSincronizado palabras={p.slice(0, 2)} y={330} tam={100} />
      {opciones.map(([txt, a], k) => (
        <div
          key={txt}
          style={{
            position: 'absolute',
            top: 560 + k * 150,
            width: 1080 - 60,
            textAlign: 'center',
            opacity: a,
            transform: `translateY(${(1 - a) * 30}px) scale(${0.9 + a * 0.1})`,
          }}
        >
          <Pildora texto={txt} color={C.celeste} relleno={k === 2} tam={46} />
        </div>
      ))}
      <div style={{ position: 'absolute', top: 1130, width: 1080 - 60, textAlign: 'center', opacity: fin, transform: `translateY(${(1 - fin) * 16}px)` }}>
        <div style={{ fontFamily, fontWeight: 600, fontSize: 34, color: 'rgba(255,255,255,0.85)' }}>Comenta tu respuesta</div>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 48, color: C.blanco, marginTop: 14 }}>@citixen.app</div>
      </div>
    </Fondo>
  );
};

export const R02b: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <P.Audios />
    <P.Escena i={0} hasta={1}>
      <Cuadra />
    </P.Escena>
    <P.Escena i={2}>
      <QuienElige />
    </P.Escena>
    <P.Escena i={3}>
      <Postura i={3} rotulo="LOS TÉCNICOS" src="r02b/obra.mp4" desde={0.5} />
    </P.Escena>
    <P.Escena i={4}>
      <Postura i={4} rotulo="LOS VECINOS" src="r02b/vecinos.mp4" desde={2} />
    </P.Escena>
    <P.Escena i={5}>
      <Pregunta />
    </P.Escena>
  </AbsoluteFill>
);
