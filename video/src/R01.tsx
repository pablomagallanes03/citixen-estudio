import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import tiempos from '../public/r01/tiempos.json';
import { C, fontFamily, FPS } from './marca';
import { Entrada, FondoVideo, Grano, Palabra, Remate, Sobrelinea, Subtitulos, TituloSincronizado } from './componentes';

// Línea de tiempo: cada frase de la voz arranca 0,3 s después de la anterior.
const INICIO = 0.15;
const PAUSA = 0.3;
const ADELANTO = 0.15; // el corte de imagen llega un instante antes que la voz
export const lineas = (() => {
  let t = INICIO;
  return (tiempos as { texto: string; duracion: number; palabras: Palabra[] }[]).map((l) => {
    // Si el texto escrito tiene la misma cantidad de palabras que la transcripción, se muestran las palabras
    // escritas (con su puntuación: «¿?», comas) y los tiempos de la transcripción.
    const escritas = l.texto.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean);
    const palabras = escritas.length === l.palabras.length ? l.palabras.map((p, k) => ({ ...p, w: escritas[k] })) : l.palabras;
    const r = { ...l, palabras, inicio: t };
    t += l.duracion + PAUSA;
    return r;
  });
})();
const FIN_VOZ = lineas[6].inicio + lineas[6].duracion;
export const DURACION_R01 = Math.ceil((FIN_VOZ + 3.4) * FPS);

// Música: «Best Dramatic Music» (Pixabay #136824). Su entrada orquestal (32,6 s de la pista) se alinea con
// el GOLPE, que llega apenas termina la pregunta. Entre «silencio» y el golpe, la música calla.
const ENTRADA_ORQUESTA = 32.6;
const GOLPE = FIN_VOZ + 0.08;
const RECORTE_MUSICA = ENTRADA_ORQUESTA - GOLPE;
const SILENCIO = (() => {
  const p = lineas[5].palabras.find((x) => x.w.toLowerCase().startsWith('silencio')) as Palabra;
  return lineas[5].inicio + p.s;
})();
const volumenMusica = (f: number) => {
  const t = f / FPS;
  const fin = DURACION_R01 / FPS;
  if (t < SILENCIO) return interpolate(t, [0, 0.4], [0, 0.7], { extrapolateRight: 'clamp' });
  if (t < GOLPE - 0.02) return interpolate(t, [SILENCIO, SILENCIO + 0.25], [0.7, 0], { extrapolateRight: 'clamp' });
  return interpolate(t, [GOLPE - 0.02, GOLPE, fin - 1.0, fin], [0, 0.85, 0.85, 0], { extrapolateRight: 'clamp' });
};

const inicioEscena = (i: number) => (i === 0 ? 0 : lineas[i].inicio - ADELANTO);
const finEscena = (i: number) => (i === 6 ? DURACION_R01 / FPS : inicioEscena(i + 1));
// Palabras de la frase i con tiempos relativos al inicio de su escena.
const rel = (i: number): Palabra[] => {
  const d = lineas[i].inicio - inicioEscena(i);
  return lineas[i].palabras.map((p) => ({ ...p, s: p.s + d, e: p.e + d }));
};

const Escena: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <Sequence from={Math.round(inicioEscena(i) * FPS)} durationInFrames={Math.round((finEscena(i) - inicioEscena(i)) * FPS)}>
    <Entrada>{children}</Entrada>
  </Sequence>
);

// Escena 1: «1989» gigante sobre el atardecer de Porto Alegre.
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = rel(0);
  const sp = spring({ frame: frame - 2, fps, config: { damping: 12, stiffness: 120 } });
  const sube = interpolate(frame, [Math.round(p[1].e * fps) + 4, Math.round(p[1].e * fps) + 16], [0, -150], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill>
      <FondoVideo src="r01/poa-atardecer.mp4" desde={2} zoom={[1.1, 1.22]} oscuro={0.5} />
      <div
        style={{
          position: 'absolute',
          top: 560 + sube,
          width: 1080,
          textAlign: 'center',
          fontFamily,
          fontWeight: 900,
          fontSize: 320,
          letterSpacing: -14,
          color: C.coral,
          transform: `scale(${1.35 - 0.35 * sp})`,
          opacity: sp,
          filter: `blur(${(1 - sp) * 18}px)`,
        }}
      >
        1989
      </div>
      <TituloSincronizado palabras={p.slice(2)} y={900} tam={84} />
    </AbsoluteFill>
  );
};

// Escena 3: mapa de barrios que se encienden uno a uno.
const Barrios: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const cols = 4;
  const filas = 5;
  const w = 176;
  const h = 128;
  const gap = 24;
  const x0 = (1080 - (cols * w + (cols - 1) * gap)) / 2 - 30;
  const y0 = 360;
  const total = cols * filas;
  const orden = [6, 1, 13, 9, 18, 3, 11, 15, 0, 7, 16, 4, 10, 19, 2, 12, 8, 17, 5, 14];
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.navy} 0%, ${C.navyMedio} 55%, ${C.azul} 100%)` }}>
      <Sobrelinea texto="ASAMBLEAS VECINALES" y={250} desde={0.1} />
      {Array.from({ length: total }).map((_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        const turno = orden.indexOf(k);
        const fEnc = Math.round(((0.25 + (turno / total) * 2.9) * fps));
        const enc = spring({ frame: frame - fEnc, fps, config: { damping: 18 } });
        const puntos = Math.round(interpolate(frame, [fEnc, fEnc + 40], [0, 9], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x0 + c * (w + gap) + (r % 2) * 30,
              top: y0 + r * (h + gap),
              width: w,
              height: h,
              borderRadius: 16,
              border: `2px solid rgba(60,158,206,${0.25 + enc * 0.6})`,
              background: `rgba(60,158,206,${enc * 0.22})`,
            }}
          >
            {Array.from({ length: puntos }).map((__, d) => (
              <div
                key={d}
                style={{
                  position: 'absolute',
                  left: 18 + ((d * 53 + k * 17) % (w - 44)),
                  top: 16 + ((d * 37 + k * 29) % (h - 40)),
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  background: C.blanco,
                  opacity: 0.9,
                }}
              />
            ))}
          </div>
        );
      })}
      <Subtitulos palabras={rel(2)} y={1180} />
      <Grano />
    </AbsoluteFill>
  );
};

// Escena 6: el calendario con una sola votación al año, y después silencio.
const Calendario: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = rel(5);
  const iVot = p.findIndex((x) => x.w.toLowerCase().startsWith('votaci'));
  const iSil = p.findIndex((x) => x.w.toLowerCase().startsWith('silencio'));
  const iDes = p.findIndex((x) => x.w.toLowerCase().startsWith('despu'));
  const fVot = Math.round(p[iVot].s * fps);
  const fDes = Math.round(p[iDes].s * fps);
  const fSil = Math.round(p[iSil].s * fps);
  const meses = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const apagado = interpolate(frame, [fDes, fDes + 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const encendida = spring({ frame: frame - fVot, fps, config: { damping: 12 } });
  const silencio = spring({ frame: frame - fSil, fps, config: { damping: 30 } });
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <div style={{ opacity: apagado }}>
        <TituloSincronizado palabras={p.slice(0, iVot - 1)} y={300} tam={78} />
        {meses.map((m, k) => {
          const c = k % 4;
          const r = Math.floor(k / 4);
          const es = k === 9;
          const apar = spring({ frame: frame - 4 - k * 2, fps, config: { damping: 18 } });
          return (
            <div
              key={m}
              style={{
                position: 'absolute',
                left: 120 + c * 205,
                top: 620 + r * 205,
                width: 180,
                height: 180,
                borderRadius: 20,
                border: `2px solid rgba(255,255,255,0.18)`,
                background: es ? `rgba(255,255,255,${encendida})` : 'rgba(255,255,255,0.04)',
                transform: `scale(${0.85 + apar * 0.15 + (es ? encendida * 0.06 : 0)})`,
                opacity: apar,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily,
                fontWeight: 800,
                fontSize: 40,
                letterSpacing: 2,
                color: es && encendida > 0.5 ? C.navy : 'rgba(255,255,255,0.55)',
              }}
            >
              {m}
            </div>
          );
        })}
        <TituloSincronizado palabras={p.slice(iVot - 1, iDes - 1)} y={1290} tam={64} peso={800} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 860,
          width: 1080,
          textAlign: 'center',
          fontFamily,
          fontWeight: 500,
          fontSize: 72,
          letterSpacing: 2,
          color: 'rgba(255,255,255,0.85)',
          opacity: silencio,
          filter: `blur(${(1 - silencio) * 10}px)`,
        }}
      >
        y después, silencio.
      </div>
    </AbsoluteFill>
  );
};

// Escena 7: la pregunta. La primera mitad se arma en blanco; «todo el año?» entra grande en coral,
// palabra por palabra, y al terminar la voz llega el golpe: destello, sacudida y la orquesta.
const Pregunta: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = rel(6);
  const iTodo = p.findIndex((x) => x.w.toLowerCase().startsWith('todo'));
  const fGolpe = Math.round((GOLPE - inicioEscena(6)) * fps);
  const dg = frame - fGolpe;
  const destello = interpolate(dg, [0, 2, 12], [0, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sacudida = dg >= 0 && dg < 10 ? (1 - dg / 10) * 14 : 0;
  const sx = Math.sin(dg * 2.7) * sacudida;
  const sy = Math.cos(dg * 3.3) * sacudida * 0.6;
  const empuje = interpolate(dg, [0, 40], [1.06, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const atenuar = interpolate(dg, [0, 14], [1, 0.55], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const firma = spring({ frame: dg - 14, fps, config: { damping: 20 } });
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
      <AbsoluteFill style={{ transform: `scale(${dg >= 0 ? empuje : 1})` }}>
        <FondoVideo src="r01/plaza.mp4" desde={1} zoom={[1.15, 1.22]} oscuro={dg >= 0 ? 0.55 : 0.78} desenfoque={dg >= 0 ? 3 : 7} />
      </AbsoluteFill>
      <div style={{ opacity: atenuar }}>
        <TituloSincronizado palabras={p.slice(0, iTodo)} y={430} tam={80} peso={800} />
      </div>
      <Remate palabras={p.slice(iTodo)} y={760} tam={132} golpe={dg} />
      <AbsoluteFill style={{ background: C.blanco, opacity: destello, mixBlendMode: 'overlay' }} />
      <div style={{ position: 'absolute', top: 1260, width: 1080, textAlign: 'center', opacity: firma, transform: `translateY(${(1 - firma) * 16}px)` }}>
        <div style={{ fontFamily, fontWeight: 600, fontSize: 32, color: 'rgba(255,255,255,0.8)', letterSpacing: 1 }}>Los comentarios están abiertos</div>
        <div style={{ fontFamily, fontWeight: 800, fontSize: 46, color: C.blanco, marginTop: 14 }}>@citixen.app</div>
      </div>
    </AbsoluteFill>
  );
};

export const R01: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy }}>
      <Audio src={staticFile('r01/musica.mp3')} trimBefore={Math.round(RECORTE_MUSICA * FPS)} volume={volumenMusica} />
      {lineas.map((l, i) => (
        <Sequence key={`vo${i}`} from={Math.round(l.inicio * FPS)}>
          <Audio src={staticFile(`r01/vo${i}.wav`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={Math.round(GOLPE * FPS)}>
        <Audio src={staticFile('r01/impacto.wav')} volume={0.9} />
      </Sequence>

      <Escena i={0}>
        <Gancho />
      </Escena>
      <Escena i={1}>
        <FondoVideo src="r01/poa-orla.mp4" desde={4} zoom={[1.05, 1.16]} />
        <Sobrelinea texto="PORTO ALEGRE · BRASIL" y={300} desde={0.2} />
        <Subtitulos palabras={rel(1)} />
      </Escena>
      <Escena i={2}>
        <Barrios />
      </Escena>
      <Escena i={3}>
        <FondoVideo src="r01/obra.mp4" desde={3} zoom={[1.08, 1.18]} />
        <Subtitulos palabras={rel(3)} />
      </Escena>
      <Escena i={4}>
        <FondoVideo src="r01/ciudad-latina.mp4" desde={6} zoom={[1.04, 1.15]} />
        <Subtitulos palabras={rel(4)} />
      </Escena>
      <Escena i={5}>
        <Calendario />
      </Escena>
      <Escena i={6}>
        <Pregunta />
      </Escena>
    </AbsoluteFill>
  );
};
