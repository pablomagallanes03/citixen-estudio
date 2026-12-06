import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import { C, fontFamily, SEGURA } from './marca';

export type Palabra = { w: string; s: number; e: number };

// Fondo de video a pantalla completa con empuje lento y gradación navy.
export const FondoVideo: React.FC<{ src: string; desde?: number; zoom?: [number, number]; oscuro?: number; desenfoque?: number }> = ({
  src,
  desde = 0,
  zoom = [1.04, 1.14],
  oscuro = 0.55,
  desenfoque = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], zoom, { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: C.navy, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, filter: desenfoque ? `blur(${desenfoque}px)` : undefined }}>
        <OffthreadVideo
          src={staticFile(src)}
          muted
          trimBefore={Math.round(desde * fps)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(2,27,78,${oscuro + 0.15}) 0%, rgba(2,27,78,${oscuro - 0.2}) 38%, rgba(2,27,78,${oscuro - 0.1}) 60%, rgba(2,27,78,${Math.min(oscuro + 0.35, 0.95)}) 100%)`,
        }}
      />
      <Grano />
    </AbsoluteFill>
  );
};

// Grano fílmico sutil: evita el aspecto «plano» de las tomas de archivo.
export const Grano: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame % 6;
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width="100%" height="100%">
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Entrada de escena: golpe de zoom corto (6 cuadros) en vez de un fundido lento.
export const Entrada: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 7], [1.07, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const o = interpolate(frame, [0, 3], [0, 1], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ transform: `scale(${s})`, opacity: o }}>{children}</AbsoluteFill>;
};

// Subtítulos tipo karaoke: grupos cortos, palabra actual en celeste.
export const Subtitulos: React.FC<{ palabras: Palabra[]; y?: number; tam?: number }> = ({ palabras, y = 1180, tam = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const grupos: Palabra[][] = [];
  let actual: Palabra[] = [];
  let largo = 0;
  // Grupos de hasta 24 letras; se corta en la puntuación y, si el corte deja palabras
  // de enlace («les», «a», «de»…) al final, esas pasan al grupo siguiente.
  const enlace = /^(a|al|de|del|el|la|los|las|les|en|y|o|que|se|por|para|sus|su|un|una|con|lo)$/i;
  for (const p of palabras) {
    const ultima = actual[actual.length - 1];
    if (actual.length && /[.,:;?…]$/.test(ultima.w)) {
      grupos.push(actual);
      actual = [];
      largo = 0;
    } else if (actual.length && largo + p.w.length > 24) {
      const pasan: Palabra[] = [];
      while (actual.length > 1 && enlace.test(actual[actual.length - 1].w)) pasan.unshift(actual.pop() as Palabra);
      grupos.push(actual);
      actual = pasan;
      largo = pasan.reduce((n, x) => n + x.w.length + 1, 0);
    }
    actual.push(p);
    largo += p.w.length + 1;
  }
  if (actual.length) grupos.push(actual);
  const idx = grupos.findIndex((g, i) => t >= g[0].s - 0.05 && (i === grupos.length - 1 || t < grupos[i + 1][0].s - 0.05));
  if (idx < 0) return null;
  const g = grupos[idx];
  const inicio = Math.round((g[0].s - 0.05) * fps);
  const sp = spring({ frame: frame - inicio, fps, config: { damping: 14, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingLeft: SEGURA.izquierda, paddingRight: SEGURA.derecha }}>
      <div
        style={{
          position: 'absolute',
          top: y,
          width: 1080 - SEGURA.izquierda - SEGURA.derecha,
          left: SEGURA.izquierda,
          textAlign: 'center',
          fontFamily,
          fontWeight: 800,
          fontSize: tam,
          lineHeight: 1.12,
          letterSpacing: -1,
          color: C.blanco,
          transform: `translateY(${(1 - sp) * 24}px) scale(${0.94 + sp * 0.06})`,
          opacity: sp,
          textShadow: '0 4px 24px rgba(2,27,78,0.65)',
        }}
      >
        {g.map((p, i) => {
          // Una sola palabra resaltada: la última que ya empezó (y mientras dure, con un pequeño margen).
          const actual = g.reduce((k, x, j) => (t >= x.s - 0.03 ? j : k), -1);
          const activa = i === actual && t < p.e + 0.25;
          return (
            <span key={i} style={{ color: activa ? C.celeste : C.blanco, transition: 'none' }}>
              {p.w}
              {i < g.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Título que aparece palabra por palabra, sincronizado con la voz.
export const TituloSincronizado: React.FC<{
  palabras: Palabra[];
  y: number;
  tam: number;
  peso?: number;
  resaltar?: string[];
  colorResalte?: string;
  alinear?: 'center' | 'left';
}> = ({ palabras, y, tam, peso = 900, resaltar = [], colorResalte = C.coral, alinear = 'center' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: SEGURA.izquierda,
        width: 1080 - SEGURA.izquierda - SEGURA.derecha,
        textAlign: alinear,
        fontFamily,
        fontWeight: peso,
        fontSize: tam,
        lineHeight: 1.04,
        letterSpacing: -tam * 0.035,
        color: C.blanco,
      }}
    >
      {palabras.map((p, i) => {
        const f0 = Math.round((p.s - 0.04) * fps);
        const sp = spring({ frame: frame - f0, fps, config: { damping: 15, stiffness: 160 } });
        const limpia = p.w.replace(/[¿?.,:;¡!]/g, '').toLowerCase();
        const res = resaltar.includes(limpia);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: tam * 0.24,
              opacity: sp,
              transform: `translateY(${(1 - sp) * tam * 0.35}px)`,
              filter: `blur(${(1 - sp) * 8}px)`,
              color: res ? colorResalte : C.blanco,
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

export const Sobrelinea: React.FC<{ texto: string; y: number; desde?: number }> = ({ texto, y, desde = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: frame - Math.round(desde * fps), fps, config: { damping: 20 } });
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 0,
        width: 1080,
        textAlign: 'center',
        fontFamily,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 8,
        color: C.celeste,
        opacity: sp,
        transform: `translateY(${(1 - sp) * 12}px)`,
      }}
    >
      <span style={{ display: 'inline-block', width: 56 * sp, height: 2, background: C.celeste, verticalAlign: 'middle', marginRight: 20 }} />
      {texto}
      <span style={{ display: 'inline-block', width: 56 * sp, height: 2, background: C.celeste, verticalAlign: 'middle', marginLeft: 20 }} />
    </div>
  );
};

// Remate de la pregunta final («todo el año?»): cada palabra cae desde más grande (golpe seco) sincronizada con la voz;
// con el golpe final, el bloque late una vez.
export const Remate: React.FC<{ palabras: Palabra[]; y: number; tam: number; golpe: number }> = ({ palabras, y, tam, golpe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const late = golpe >= 0 ? 1 + 0.08 * Math.exp(-golpe / 5) * Math.cos(golpe * 0.9) : 1;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 0,
        width: 1080 - 60,
        textAlign: 'center',
        fontFamily,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1,
        letterSpacing: -tam * 0.04,
        color: C.coral,
        transform: `scale(${late})`,
        textShadow: '0 8px 40px rgba(2,27,78,0.55)',
      }}
    >
      {palabras.map((p, i) => {
        const f0 = Math.round((p.s - 0.03) * fps);
        const sp = spring({ frame: frame - f0, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: i < palabras.length - 1 ? tam * 0.22 : 0,
              opacity: Math.min(1, sp * 1.6),
              transform: `scale(${1.9 - 0.9 * sp})`,
              filter: `blur(${Math.max(0, 1 - sp) * 10}px)`,
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

