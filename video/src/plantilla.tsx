import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { FPS, fontFamily } from './marca';
import { Entrada, Palabra } from './componentes';

// Plantilla común de un Reel: línea de tiempo a partir de la locución, escenas por frase y mezcla de audio.
// Regla de mezcla (feedback de Pablo, 6-dic): la voz siempre bien por encima de la música.
// La música va unos 14 dB por debajo de la voz mientras se habla y sube 6 dB entre frases.

export type Linea = { texto: string; duracion: number; palabras: Palabra[]; inicio: number };

export type Opciones = {
  pieza: string;
  inicio?: number; // segundos antes de la primera frase
  pausa?: number; // silencio entre frases
  adelanto?: number; // el corte de imagen llega antes que la voz
  cola?: number; // segundos después de la última frase
  musica?: { desde: number; ganancia: number }; // desde: segundo de la pista donde arranca; ganancia: volumen bajo la voz
};

export const crearPieza = (tiempos: { texto: string; duracion: number; palabras: Palabra[] }[], o: Opciones) => {
  const inicio = o.inicio ?? 0.2;
  const pausa = o.pausa ?? 0.35;
  const adelanto = o.adelanto ?? 0.12;
  const cola = o.cola ?? 3;
  let t = inicio;
  const lineas: Linea[] = tiempos.map((l) => {
    // Si el texto escrito tiene tantas palabras como la transcripción, se muestran las escritas (con su puntuación).
    const escritas = l.texto.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean);
    const palabras = escritas.length === l.palabras.length ? l.palabras.map((p, k) => ({ ...p, w: escritas[k] })) : l.palabras;
    const r = { ...l, palabras, inicio: t };
    t += l.duracion + pausa;
    return r;
  });
  const ultima = lineas.length - 1;
  const finVoz = lineas[ultima].inicio + lineas[ultima].duracion;
  const duracion = Math.ceil((finVoz + cola) * FPS);
  const inicioEscena = (i: number) => (i === 0 ? 0 : lineas[i].inicio - adelanto);
  const finEscena = (i: number) => (i === ultima ? duracion / FPS : inicioEscena(i + 1));
  const rel = (i: number): Palabra[] => {
    const d = lineas[i].inicio - inicioEscena(i);
    return lineas[i].palabras.map((p) => ({ ...p, s: p.s + d, e: p.e + d }));
  };
  const indice = (p: Palabra[], comienzo: string) =>
    p.findIndex((x) => x.w.toLowerCase().replace(/[¿¡]/g, '').startsWith(comienzo.toLowerCase()));

  const Escena: React.FC<{ i: number; hasta?: number; children: React.ReactNode }> = ({ i, hasta, children }) => {
    const fin = hasta === undefined ? finEscena(i) : finEscena(hasta);
    return (
      <Sequence from={Math.round(inicioEscena(i) * FPS)} durationInFrames={Math.round((fin - inicioEscena(i)) * FPS)}>
        <Entrada>{children}</Entrada>
      </Sequence>
    );
  };

  const hablando = (seg: number) => lineas.some((l) => seg >= l.inicio - 0.15 && seg <= l.inicio + l.duracion + 0.1);
  const volumenMusica = (f: number) => {
    if (!o.musica) return 0;
    const seg = f / FPS;
    const fin = duracion / FPS;
    // Suavizado: promedio de la condición «hablando» en una ventana de 0,3 s.
    let h = 0;
    for (let k = -3; k <= 3; k++) h += hablando(seg + k * 0.05) ? 1 : 0;
    const g = o.musica.ganancia * (2 - h / 7);
    const entrada = interpolate(seg, [0, 0.5], [0, 1], { extrapolateRight: 'clamp' });
    const salida = interpolate(seg, [fin - 1.2, fin], [1, 0], { extrapolateLeft: 'clamp' });
    return g * entrada * salida;
  };

  const Audios: React.FC = () => (
    <>
      {o.musica ? (
        <Audio src={staticFile(`${o.pieza}/musica.mp3`)} trimBefore={Math.round(o.musica.desde * FPS)} volume={volumenMusica} />
      ) : null}
      {lineas.map((l, i) => (
        <Sequence key={`vo${i}`} from={Math.round(l.inicio * FPS)}>
          <Audio src={staticFile(`${o.pieza}/vo${i}.wav`)} volume={1} />
        </Sequence>
      ))}
    </>
  );

  return { lineas, ultima, finVoz, duracion, inicioEscena, finEscena, rel, indice, Escena, Audios };
};

// Rótulo tipo «etiqueta» (píldora) que aparece con un pequeño rebote.
export const Pildora: React.FC<{ texto: string; color: string; relleno?: boolean; tam?: number }> = ({ texto, color, relleno = false, tam = 38 }) => (
  <div
    style={{
      display: 'inline-block',
      padding: `${tam * 0.42}px ${tam}px`,
      borderRadius: 999,
      border: `3px solid ${color}`,
      background: relleno ? color : 'rgba(2,27,78,0.55)',
      fontFamily,
      fontWeight: 800,
      fontSize: tam,
      letterSpacing: 3,
      color: relleno && color.toLowerCase() === '#f7794e' ? '#021B4E' : '#fff', // sobre coral, texto navy (contraste AA)
    }}
  >
    {texto}
  </div>
);

export const Fondo: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #021B4E 0%, #032C7A 70%, #0A3D91 100%)' }}>{children}</AbsoluteFill>
);
