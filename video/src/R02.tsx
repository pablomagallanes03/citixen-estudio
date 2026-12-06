import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import tiempos from '../public/r02/tiempos.json';
import { C, fontFamily, FPS } from './marca';
import { Entrada, FondoVideo, Grano, Palabra, Remate, Sobrelinea, Subtitulos, TituloSincronizado } from './componentes';

// R02 · Debate: «¿Dejarías que los vecinos decidan el 1 % de los impuestos?»
const INICIO = 0.15;
const PAUSA = 0.3;
const ADELANTO = 0.15;
const lineas = (() => {
  let t = INICIO;
  return (tiempos as { texto: string; duracion: number; palabras: Palabra[] }[]).map((l) => {
    const escritas = l.texto.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean);
    const palabras = escritas.length === l.palabras.length ? l.palabras.map((p, k) => ({ ...p, w: escritas[k] })) : l.palabras;
    const r = { ...l, palabras, inicio: t };
    t += l.duracion + PAUSA;
    return r;
  });
})();
const ULTIMA = lineas.length - 1;
const FIN_VOZ = lineas[ULTIMA].inicio + lineas[ULTIMA].duracion;
export const DURACION_R02 = Math.ceil((FIN_VOZ + 3.8) * FPS);

// Música: «Suspense Short» (Pixabay #636375). Tiene un vacío natural y una entrada fuerte a los 50,0 s,
// que se alinea con el GOLPE. La pregunta se escucha sin música.
const ENTRADA_MUSICA = 50.0;
const GOLPE = FIN_VOZ + 0.08;
const RECORTE_MUSICA = ENTRADA_MUSICA - GOLPE;
const CALLA = lineas[ULTIMA].inicio - 0.2;
const volumenMusica = (f: number) => {
  const t = f / FPS;
  const fin = DURACION_R02 / FPS;
  if (t < CALLA) return interpolate(t, [0, 0.3], [0, 0.75], { extrapolateRight: 'clamp' });
  if (t < GOLPE - 0.02) return interpolate(t, [CALLA, CALLA + 0.25], [0.75, 0], { extrapolateRight: 'clamp' });
  return interpolate(t, [GOLPE - 0.02, GOLPE, fin - 1.0, fin], [0, 0.85, 0.85, 0], { extrapolateRight: 'clamp' });
};

const inicioEscena = (i: number) => (i === 0 ? 0 : lineas[i].inicio - ADELANTO);
const finEscena = (i: number) => (i === ULTIMA ? DURACION_R02 / FPS : inicioEscena(i + 1));
const rel = (i: number): Palabra[] => {
  const d = lineas[i].inicio - inicioEscena(i);
  return lineas[i].palabras.map((p) => ({ ...p, s: p.s + d, e: p.e + d }));
};
const indice = (p: Palabra[], inicio: string) => p.findIndex((x) => x.w.toLowerCase().replace(/[¿¡]/g, '').startsWith(inicio));

const Escena: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <Sequence from={Math.round(inicioEscena(i) * FPS)} durationInFrames={Math.round((finEscena(i) - inicioEscena(i)) * FPS)}>
    <Entrada>{children}</Entrada>
  </Sequence>
);

// Cuadrícula de 100 puntos: uno se enciende en coral (el 1 %).
const Cien: React.FC<{ y: number; desde: number; destacado?: number }> = ({ y, desde, destacado = 55 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lado = 10;
  const paso = 62;
  const x0 = (1080 - (lado - 1) * paso) / 2 - 30;
  const fDest = Math.round((desde + 0.9) * fps);
  const dest = spring({ frame: frame - fDest, fps, config: { damping: 10, stiffness: 140 } });
  return (
    <>
      {Array.from({ length: lado * lado }).map((_, k) => {
        const c = k % lado;
        const r = Math.floor(k / lado);
        const ap = spring({ frame: frame - Math.round(desde * fps) - (c + r) * 0.8, fps, config: { damping: 18 } });
        const es = k === destacado;
        const tam = es ? 22 + dest * 26 : 22;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x0 + c * paso - tam / 2,
              top: y + r * paso - tam / 2,
              width: tam,
              height: tam,
              borderRadius: tam / 2,
              background: es && dest > 0.05 ? C.coral : 'rgba(255,255,255,0.32)',
              opacity: ap,
              transform: `scale(${0.4 + ap * 0.6})`,
              boxShadow: es ? `0 0 ${dest * 40}px rgba(247,121,78,0.8)` : undefined,
            }}
          />
        );
      })}
    </>
  );
};

// Escena 1: la ciudad de noche, «1 %» y la cuadrícula de cien.
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - 2, fps, config: { damping: 12, stiffness: 130 } });
  return (
    <AbsoluteFill>
      <FondoVideo src="r02/ciudad-noche.mp4" desde={1} zoom={[1.12, 1.22]} oscuro={0.62} />
      <div
        style={{
          position: 'absolute',
          top: 250,
          width: 1080 - 60,
          textAlign: 'center',
          fontFamily,
          fontWeight: 900,
          fontSize: 230,
          letterSpacing: -10,
          color: C.blanco,
          transform: `scale(${1.3 - 0.3 * sp})`,
          opacity: sp,
          filter: `blur(${(1 - sp) * 16}px)`,
        }}
      >
        1 %
      </div>
      <Cien y={580} desde={0.15} />
      <Subtitulos palabras={rel(0)} y={1250} tam={60} />
    </AbsoluteFill>
  );
};

// Escenas 2 y 3: las dos posturas. El rótulo identifica el lado; la frase clave entra grande.
const Postura: React.FC<{ i: number; rotulo: string; src: string; desde: number; clave: string; resaltar: string[] }> = ({
  i,
  rotulo,
  src,
  desde,
  clave,
  resaltar,
}) => {
  const p = rel(i);
  const k = indice(p, clave);
  return (
    <AbsoluteFill>
      <FondoVideo src={src} desde={desde} zoom={[1.06, 1.16]} oscuro={0.6} />
      <Sobrelinea texto={rotulo} y={300} desde={0.05} />
      <Subtitulos palabras={p.slice(0, k)} y={430} tam={56} />
      <TituloSincronizado palabras={p.slice(k)} y={820} tam={104} resaltar={resaltar} colorResalte={C.celeste} />
    </AbsoluteFill>
  );
};

// Escena 4: la duda. Cien puntos encendidos («todos») y al final quedan solo unos pocos («los de siempre»).
const Duda: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = rel(3);
  const fTodos = Math.round(p[indice(p, 'todos')].s * fps);
  const fSiempre = Math.round(p[indice(p, 'siempre')].s * fps);
  const quedan = new Set([12, 13, 22, 23, 24, 33]);
  const lado = 10;
  const paso = 62;
  const x0 = (1080 - (lado - 1) * paso) / 2 - 30;
  const y0 = 560;
  return (
    <AbsoluteFill>
      <FondoVideo src="r02/sillas.mp4" desde={1} zoom={[1.05, 1.12]} oscuro={0.8} />
      {Array.from({ length: lado * lado }).map((_, k) => {
        const c = k % lado;
        const r = Math.floor(k / lado);
        const enc = spring({ frame: frame - fTodos - (c + r) * 0.6, fps, config: { damping: 16 } });
        const apaga = quedan.has(k) ? 0 : interpolate(frame, [fSiempre + (k % 7), fSiempre + 10 + (k % 7)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const luz = enc * (1 - apaga * 0.85);
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x0 + c * paso - 11,
              top: y0 + r * paso - 11,
              width: 22,
              height: 22,
              borderRadius: 11,
              background: `rgba(255,255,255,${0.18 + luz * 0.82})`,
              boxShadow: quedan.has(k) && apaga === 0 ? `0 0 ${enc * 18}px rgba(60,158,206,0.9)` : undefined,
            }}
          />
        );
      })}
      <Subtitulos palabras={p} y={1250} tam={60} />
      <Grano />
    </AbsoluteFill>
  );
};

// Escena 5: la pregunta en seco, el remate «ese 1 %?» y, con el golpe, las dos posturas para comentar.
const Pregunta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = rel(ULTIMA);
  const iEse = indice(p, 'ese');
  const iUno = indice(p, 'uno');
  const remate: Palabra[] = [
    { ...p[iEse] },
    { w: '1 %?', s: p[iUno].s, e: p[p.length - 1].e },
  ];
  const fGolpe = Math.round((GOLPE - inicioEscena(ULTIMA)) * fps);
  const dg = frame - fGolpe;
  const destello = interpolate(dg, [0, 2, 12], [0, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sacudida = dg >= 0 && dg < 10 ? (1 - dg / 10) * 14 : 0;
  const empuje = interpolate(dg, [0, 40], [1.06, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const atenuar = interpolate(dg, [0, 14], [1, 0.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pildoras = spring({ frame: dg - 10, fps, config: { damping: 16 } });
  const firma = spring({ frame: dg - 24, fps, config: { damping: 20 } });
  const pildora = (texto: string, borde: string) => (
    <div
      style={{
        padding: '18px 38px',
        borderRadius: 999,
        border: `3px solid ${borde}`,
        fontFamily,
        fontWeight: 800,
        fontSize: 38,
        letterSpacing: 3,
        color: C.blanco,
        background: 'rgba(2,27,78,0.55)',
      }}
    >
      {texto}
    </div>
  );
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(dg * 2.7) * sacudida}px, ${Math.cos(dg * 3.3) * sacudida * 0.6}px)` }}>
      <AbsoluteFill style={{ transform: `scale(${dg >= 0 ? empuje : 1})` }}>
        <FondoVideo src="r02/multitud.mp4" desde={1} zoom={[1.15, 1.22]} oscuro={dg >= 0 ? 0.74 : 0.86} desenfoque={dg >= 0 ? 4 : 8} />
      </AbsoluteFill>
      <div style={{ opacity: atenuar }}>
        <TituloSincronizado palabras={p.slice(0, iEse)} y={400} tam={78} peso={800} />
      </div>
      <Remate palabras={remate} y={720} tam={170} golpe={dg} />
      <div
        style={{
          position: 'absolute',
          top: 1000,
          width: 1080 - 60,
          display: 'flex',
          justifyContent: 'center',
          gap: 28,
          opacity: pildoras,
          transform: `translateY(${(1 - pildoras) * 30}px)`,
        }}
      >
        {pildora('A FAVOR', C.celeste)}
        {pildora('EN CONTRA', 'rgba(255,255,255,0.75)')}
      </div>
      <AbsoluteFill style={{ background: C.blanco, opacity: destello, mixBlendMode: 'overlay' }} />
      <div style={{ position: 'absolute', top: 1260, width: 1080 - 60, textAlign: 'center', opacity: firma, transform: `translateY(${(1 - firma) * 16}px)` }}>
        <div style={{ fontFamily, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.85)', letterSpacing: 1 }}>Comenta tu postura</div>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 46, color: C.blanco, marginTop: 14 }}>@citixen.app</div>
      </div>
    </AbsoluteFill>
  );
};

export const R02: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <Audio src={staticFile('r02/musica.mp3')} trimBefore={Math.round(RECORTE_MUSICA * FPS)} volume={volumenMusica} />
    {lineas.map((l, i) => (
      <Sequence key={`vo${i}`} from={Math.round(l.inicio * FPS)}>
        <Audio src={staticFile(`r02/vo${i}.wav`)} volume={1} />
      </Sequence>
    ))}
    <Sequence from={Math.round(GOLPE * FPS)}>
      <Audio src={staticFile('r01/impacto.wav')} volume={0.9} />
    </Sequence>

    <Escena i={0}>
      <Gancho />
    </Escena>
    <Escena i={1}>
      <Postura i={1} rotulo="A FAVOR" src="r02/moneda.mp4" desde={2} clave="quien" resaltar={['decide']} />
    </Escena>
    <Escena i={2}>
      <Postura i={2} rotulo="EN CONTRA" src="r02/planos.mp4" desde={3} clave="técnicos" resaltar={['votos']} />
    </Escena>
    <Escena i={3}>
      <Duda />
    </Escena>
    <Escena i={4}>
      <Pregunta />
    </Escena>
  </AbsoluteFill>
);
