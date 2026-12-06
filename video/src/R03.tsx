import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import tiempos from '../public/r03/tiempos.json';
import { C, fontFamily } from './marca';
import { Palabra, Subtitulos } from './componentes';
import { crearPieza, Fondo, Pildora } from './plantilla';
import { LogoCitixen } from './logo';

// R03 · Producto en acción · «Del QR al panel» (guion aprobado por Pablo el 6-dic).
// Pantallas reales capturadas de la demo pública (panel.citixen.app/demo y participa.citixen.app), 6-dic-2026.
const P = crearPieza(tiempos as { texto: string; duracion: number; palabras: Palabra[] }[], {
  pieza: 'r03',
  cola: 3.6,
  musica: { desde: 5, ganancia: 0.055 }, // «Business Technology» (MiroMaxMusic), pista fuerte: ganancia baja
});
export const DURACION_R03 = P.duracion;

const useEn = (p: Palabra[], comienzo: string, retraso = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = P.indice(p, comienzo);
  const s = k < 0 ? 0 : p[k].s;
  return spring({ frame: frame - Math.round((s - 0.05 + retraso) * fps), fps, config: { damping: 14, stiffness: 160 } });
};

// Rótulo fijo: es una demostración con datos de prueba.
export const RotuloDemo: React.FC = () => (
  <div style={{ position: 'absolute', top: 230, width: 1080 - 60, textAlign: 'center' }}>
    <span
      style={{
        fontFamily,
        fontWeight: 700,
        fontSize: 26,
        letterSpacing: 3,
        color: 'rgba(255,255,255,0.75)',
        padding: '10px 22px',
        borderRadius: 999,
        border: '2px solid rgba(255,255,255,0.3)',
      }}
    >
      DEMO CON DATOS DE PRUEBA
    </span>
  </div>
);

// Muestra una zona de una captura (coordenadas de la imagen original de 1440×812) dentro de una tarjeta,
// con un recorrido suave de una zona a otra.
export type Zona = [number, number, number, number]; // x, y, ancho, alto
export const Pantalla: React.FC<{ src: string; desde: Zona; hasta?: Zona; t0?: number; t1?: number; top: number; ancho: number; alto: number; encima?: (escala: number, z: Zona) => React.ReactNode }> = ({
  src,
  desde,
  hasta,
  t0 = 0,
  t1 = 1,
  top,
  ancho,
  alto,
  encima,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = hasta ? interpolate(frame / fps, [t0, t1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) }) : 0;
  const z = desde.map((v, i) => v + ((hasta ?? desde)[i] - v) * k) as Zona;
  const escala = Math.min(ancho / z[2], alto / z[3]);
  return (
    <div
      style={{
        position: 'absolute',
        left: (1080 - 60 - ancho) / 2,
        top,
        width: ancho,
        height: alto,
        overflow: 'hidden',
        borderRadius: 28,
        boxShadow: '0 30px 80px rgba(0,0,0,0.45)',
        background: '#e7ecf0',
      }}
    >
      <Img
        src={staticFile(src)}
        style={{ position: 'absolute', left: -z[0] * escala, top: -z[1] * escala, width: 1440 * escala, height: 812 * escala, maxWidth: 'none' }}
      />
      {encima ? <div style={{ position: 'absolute', inset: 0 }}>{encima(escala, z)}</div> : null}
    </div>
  );
};

// Escena 1: cartel con QR en la plaza; el teléfono lo enfoca y lo lee.
export const QR: React.FC<{ tam: number }> = ({ tam }) => {
  // Patrón ilustrativo (no es un código real).
  const n = 21;
  const celdas: [number, number][] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const esquina = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
      const v = esquina
        ? r % 6 === 0 || c % 6 === 0 || (r >= n - 7 && (r - (n - 7)) % 6 === 0) || (c >= n - 7 && (c - (n - 7)) % 6 === 0) || ((r % 7 >= 2 && r % 7 <= 4) && ((c % 7 >= 2 && c % 7 <= 4) || ((c - (n - 7)) >= 2 && (c - (n - 7)) <= 4)))
        : (r * 7 + c * 13 + r * c) % 5 < 2;
      if (v) celdas.push([r, c]);
    }
  const u = tam / n;
  return (
    <svg width={tam} height={tam}>
      <rect width={tam} height={tam} fill="#fff" />
      {celdas.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={c * u} y={r * u} width={u + 0.5} height={u + 0.5} fill={C.navy} />
      ))}
    </svg>
  );
};

const Escena0: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(0);
  const cartel = useEn(p, 'cartel');
  const qr = useEn(p, 'qr');
  const tel = useEn(p, 'plaza');
  const barrido = ((frame / fps) * 1.6) % 1;
  return (
    <Fondo>
      <RotuloDemo />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* plaza: suelo, árboles y un banco */}
        <rect x={0} y={1120} width={1080} height={20} fill="rgba(255,255,255,0.14)" />
        {[140, 900].map((x) => (
          <g key={x}>
            <rect x={x - 8} y={900} width={16} height={220} fill="rgba(255,255,255,0.25)" />
            <circle cx={x} cy={860} r={90} fill="rgba(120,190,140,0.28)" />
          </g>
        ))}
        <rect x={700} y={1060} width={160} height={14} rx={4} fill="rgba(255,255,255,0.3)" />
        {/* poste del cartel */}
        <rect x={532} y={860 + (1 - cartel) * 300} width={16} height={260} fill="rgba(255,255,255,0.55)" opacity={cartel} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 470 + (1 - cartel) * 300,
          width: 400,
          padding: 30,
          borderRadius: 26,
          background: C.blanco,
          opacity: cartel,
          textAlign: 'center',
          fontFamily,
          color: C.navy,
        }}
      >
        <div style={{ fontWeight: 800, fontSize: 30, lineHeight: 1.2 }}>¿Qué te parece la plaza?</div>
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center', opacity: qr, transform: `scale(${0.7 + qr * 0.3})` }}>
          <QR tam={240} />
        </div>
        <div style={{ marginTop: 14, fontWeight: 700, fontSize: 22, opacity: 0.7 }}>Escanea y opina</div>
      </div>
      {/* teléfono que enfoca el código */}
      <div
        style={{
          position: 'absolute',
          left: 346,
          top: 486 + (1 - tel) * 900,
          width: 480,
          height: 540,
          borderRadius: 56,
          border: '14px solid #0b1020',
          background: 'rgba(255,255,255,0.06)',
          opacity: tel,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ position: 'absolute', left: 60, top: 60, width: 332, height: 332, border: `5px solid ${C.celeste}`, borderRadius: 18 }} />
        <div style={{ position: 'absolute', left: 66, top: 66 + barrido * 320, width: 320, height: 4, background: C.celeste, boxShadow: `0 0 18px ${C.celeste}` }} />
      </div>
      <Subtitulos palabras={p} y={1360} tam={58} />
    </Fondo>
  );
};

// Escena 2: el formulario real en el teléfono; el texto se escribe y aparece «Sin crear cuenta».
const Escena1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(1);
  const kDeja = P.indice(p, 'deja');
  const escribe = interpolate(frame / fps, [p[kDeja].s - 0.2, p[kDeja].s + 1.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sin = useEn(p, 'sin');
  const alto = 820;
  const ancho = 590 * (alto / 680) > 900 ? 900 : 590 * (alto / 680);
  return (
    <Fondo>
      <RotuloDemo />
      <div
        style={{
          position: 'absolute',
          left: (1080 - 60 - ancho - 36) / 2,
          top: 300,
          width: ancho + 36,
          height: alto + 36,
          borderRadius: 64,
          background: '#0b1020',
          padding: 18,
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ position: 'relative', width: ancho, height: alto, borderRadius: 48, overflow: 'hidden', background: '#fff' }}>
          <Img src={staticFile('r03/formulario.jpg')} style={{ width: ancho, height: alto, objectFit: 'cover', objectPosition: 'top' }} />
          {/* tapa el texto escrito y lo va descubriendo, como si se tipeara */}
          <div
            style={{
              position: 'absolute',
              left: (470 - 425) * (ancho / 590) + escribe * 500 * (ancho / 590),
              top: (285 - 64) * (alto / 680),
              width: 520 * (ancho / 590),
              height: 50 * (alto / 680),
              background: '#fff',
            }}
          />
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1185, width: 1080 - 60, textAlign: 'center', opacity: sin, transform: `scale(${0.8 + sin * 0.2})` }}>
        <Pildora texto="SIN CREAR CUENTA" color={C.coral} relleno tam={44} />
      </div>
      <Subtitulos palabras={p} y={1310} tam={58} />
    </Fondo>
  );
};

// Escenas 3 a 6: capturas reales del panel.
const Escena2: React.FC = () => {
  const p = P.rel(2);
  const kPanel = P.indice(p, 'panel');
  return (
    <Fondo>
      <RotuloDemo />
      <Pantalla src="r03/llegada.jpg" desde={[0, 0, 1440, 812]} hasta={[852, 350, 460, 450]} t0={0.4} t1={p[kPanel].s} top={320} ancho={940} alto={920} />
      <Subtitulos palabras={p} y={1290} tam={58} />
    </Fondo>
  );
};

const Escena3y4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Esta escena cubre las frases 4 y 5; los tiempos de la 5 se pasan a esta escena.
  const p3 = P.rel(3);
  const d = P.lineas[4].inicio - P.lineas[3].inicio;
  const p4 = P.lineas[4].palabras.map((x) => ({ ...x, s: x.s + d + (P.lineas[3].inicio - P.inicioEscena(3)), e: x.e + d + (P.lineas[3].inicio - P.inicioEscena(3)) }));
  const t = frame / fps;
  const enFrase5 = t >= p4[0].s - 0.1;
  const kConf = P.indice(p3, 'confirma');
  const tConf = p3[kConf].s;
  const clic = spring({ frame: frame - Math.round(tConf * fps), fps, config: { damping: 12 } });
  const citas = [0, 1, 2].map((i) => spring({ frame: frame - Math.round((p4[0].s + 0.5 + i * 0.55) * fps), fps, config: { damping: 16 } }));
  return (
    <Fondo>
      <RotuloDemo />
      <Pantalla
        src="r03/hallazgo.jpg"
        desde={[912, 250, 400, 420]}
        hasta={[930, 440, 360, 120]}
        t0={p4[0].s - 0.2}
        t1={p4[0].s + 0.5}
        top={320}
        ancho={940}
        alto={920}
        encima={(escala, z) => (
          <>
            {/* clic en «Marcar como revisado» */}
            {!enFrase5 ? (
              <div
                style={{
                  position: 'absolute',
                  left: (952 - z[0]) * escala - 8,
                  top: (604 - z[1]) * escala - 8,
                  width: 166 * escala + 16,
                  height: 34 * escala + 16,
                  borderRadius: 16,
                  border: `5px solid ${C.celeste}`,
                  opacity: clic,
                  transform: `scale(${1.2 - 0.2 * clic})`,
                }}
              />
            ) : null}
            {/* las citas se marcan una por una */}
            {enFrase5
              ? [0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: (956 - z[0]) * escala,
                      top: (462 + i * 30 - z[1]) * escala,
                      width: 260 * escala * citas[i],
                      height: 24 * escala,
                      background: 'rgba(60,158,206,0.28)',
                      borderRadius: 6,
                    }}
                  />
                ))
              : null}
          </>
        )}
      />
      <Subtitulos palabras={enFrase5 ? p4 : p3} y={1290} tam={58} />
    </Fondo>
  );
};

const Escena5: React.FC = () => {
  const p = P.rel(5);
  const kEstado = P.indice(p, 'estado');
  return (
    <Fondo>
      <RotuloDemo />
      <Pantalla src="r03/acciones.jpg" desde={[100, 215, 560, 420]} hasta={[770, 215, 560, 420]} t0={0.6} t1={p[kEstado].s + 0.3} top={340} ancho={940} alto={820} />
      <Subtitulos palabras={p} y={1290} tam={58} />
    </Fondo>
  );
};

const Escena6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = P.rel(6);
  const logo = useEn(p, 'citixen');
  const fin = spring({ frame: frame - Math.round((p[p.length - 1].e + 0.4) * fps), fps, config: { damping: 18 } });
  return (
    <Fondo>
      <div style={{ position: 'absolute', top: 560, width: 1080 - 60, display: 'flex', justifyContent: 'center', opacity: logo, transform: `scale(${0.85 + logo * 0.15})` }}>
        <LogoCitixen alto={170} />
      </div>
      <div style={{ position: 'absolute', top: 760, width: 1080 - 60, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 76, letterSpacing: 2, color: C.celeste, opacity: logo }}>
        Escucha
      </div>
      <div style={{ position: 'absolute', top: 1000, width: 1080 - 60, textAlign: 'center', fontFamily, color: C.blanco, opacity: fin, transform: `translateY(${(1 - fin) * 16}px)` }}>
        <div style={{ fontWeight: 600, fontSize: 34, opacity: 0.85 }}>Prueba la demo</div>
        <div style={{ fontWeight: 800, fontSize: 52, marginTop: 10 }}>panel.citixen.app/demo</div>
      </div>
    </Fondo>
  );
};

export const R03: React.FC = () => (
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
    <P.Escena i={3} hasta={4}>
      <Escena3y4 />
    </P.Escena>
    <P.Escena i={5}>
      <Escena5 />
    </P.Escena>
    <P.Escena i={6}>
      <Escena6 />
    </P.Escena>
  </AbsoluteFill>
);
