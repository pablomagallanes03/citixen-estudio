import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, fontFamily, FPS } from './marca';
import { Entrada, FondoVideo } from './componentes';
import { Fondo } from './plantilla';
import { LogoCitixen } from './logo';
import { Pantalla, QR, RotuloDemo } from './R03';
import { R } from './Feed';

// R05 · «Del QR a la obra» (guion aprobado por Pablo el 6-dic). Sin locución: el texto cuenta la historia.
// Pantallas reales de la demo (datos de prueba). Regla: el sujeto es Citixen, no la IA.

// Escenas: [inicio, fin] en segundos.
const T = {
  oscura: [0, 3.0],
  qr: [3.0, 6.2],
  escribe: [6.2, 9.6],
  mapa: [9.6, 13.6],
  ilumina: [13.6, 17.4],
  decide: [17.4, 21.0],
  obra: [21.0, 23.8],
  vecino: [23.8, 27.8],
  plaza: [27.8, 30.0],
  cierre: [30.0, 33.4],
} as const;
export const DURACION_R05 = Math.round(T.cierre[1] * FPS);

// Música: «Upbeat Corporate Optimistic Strategy» (alexrockbeat), sin voz encima: puede ir más presente.
const volumenMusica = (f: number) => {
  const t = f / FPS;
  return interpolate(t, [0, 0.6, T.cierre[1] - 1.5, T.cierre[1]], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

const Escena: React.FC<{ t: readonly [number, number]; children: React.ReactNode }> = ({ t, children }) => (
  <Sequence from={Math.round(t[0] * FPS)} durationInFrames={Math.round((t[1] - t[0]) * FPS)}>
    <Entrada>{children}</Entrada>
  </Sequence>
);

// Texto de la escena: entra palabra por palabra; la parte resaltada va en el recuadro celeste del perfil.
const Titular: React.FC<{ antes: string; resalte?: string; top?: number; tam?: number; claro?: boolean }> = ({ antes, resalte, top = 290, tam = 76 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = antes.split(' ').filter(Boolean);
  const res = resalte ? resalte.split(' ') : [];
  const aparece = (k: number) => spring({ frame: frame - 4 - k * 3, fps, config: { damping: 14, stiffness: 170 } });
  const caja = spring({ frame: frame - 4 - palabras.length * 3, fps, config: { damping: 14, stiffness: 150 } });
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 150,
        top,
        fontFamily,
        fontWeight: 900,
        fontSize: tam,
        lineHeight: 1.1,
        letterSpacing: -tam * 0.04,
        color: C.blanco,
        textShadow: '0 6px 30px rgba(2,27,78,0.6)',
      }}
    >
      {palabras.map((w, k) => {
        const a = aparece(k);
        return (
          <span key={k} style={{ display: 'inline-block', marginRight: tam * 0.24, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
            {w}
          </span>
        );
      })}
      {res.length ? (
        <span style={{ opacity: caja, display: 'inline', textShadow: 'none' }}>
          <R>{resalte}</R>
        </span>
      ) : null}
    </div>
  );
};

const Oscuridad: React.FC = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(2,27,78,0.85) 0%, rgba(2,27,78,0.2) 45%, rgba(2,27,78,0.5) 100%)' }} />;


// Plaza ilustrada (la misma en el inicio, el QR y el final): luminaria rota o encendida.
const Plaza: React.FC<{ luz: number; parpadeo?: boolean }> = ({ luz, parpadeo }) => {
  const frame = useCurrentFrame();
  const ciclo = frame % 40;
  const l = parpadeo ? ((ciclo >= 10 && ciclo <= 12) || ciclo === 17 ? 0.5 : 0.02) : luz;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      {/* edificios del fondo */}
      {[0, 150, 300, 640, 790, 940].map((x, k) => (
        <rect key={x} x={x} y={900 - (k % 3) * 80} width={130} height={520 + (k % 3) * 80} fill="rgba(255,255,255,0.05)" rx={6} />
      ))}
      {/* luz de la luminaria */}
      <defs>
        <radialGradient id="halo">
          <stop offset="0%" stopColor="rgb(255,205,130)" stopOpacity={l * 0.35} />
          <stop offset="100%" stopColor="rgb(255,205,130)" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={820} cy={1000} r={560} fill="url(#halo)" />
      <path d="M770 870 L 640 1430 L 1000 1430 L 870 870 Z" fill={`rgba(255,214,140,${l * 0.45})`} />
      <ellipse cx={820} cy={1430} rx={240} ry={34} fill={`rgba(255,214,140,${l * 0.55})`} />
      {/* suelo */}
      <rect x={0} y={1420} width={1080} height={20} fill="rgba(255,255,255,0.14)" />
      {/* árboles */}
      {[140, 400].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={1200} width={16} height={220} fill="rgba(255,255,255,0.25)" />
          <circle cx={x} cy={1160} r={90} fill={`rgba(120,190,140,${0.22 + l * 0.25})`} />
        </g>
      ))}
      {/* banco */}
      <rect x={560} y={1360} width={170} height={14} rx={4} fill={`rgba(255,255,255,${0.3 + l * 0.4})`} />
      <rect x={575} y={1374} width={10} height={46} fill="rgba(255,255,255,0.35)" />
      <rect x={705} y={1374} width={10} height={46} fill="rgba(255,255,255,0.35)" />
      {/* luminaria */}
      <rect x={814} y={880} width={12} height={540} fill="rgba(255,255,255,0.55)" />
      <rect x={780} y={856} width={80} height={26} rx={10} fill="rgba(255,255,255,0.7)" />
      <ellipse cx={820} cy={884} rx={34} ry={9} fill={`rgba(255,230,160,${0.1 + l * 0.9})`} />
      {l > 0.5 ? <circle cx={820} cy={884} r={70} fill="rgba(255,230,160,0.25)" /> : null}
    </svg>
  );
};

// 1 · La plaza oscura
const S1: React.FC = () => (
  <Fondo>
    <AbsoluteFill style={{ background: 'rgba(0,0,0,0.5)' }} />
    <Plaza luz={0} parpadeo />
    <Titular antes="La plaza está" resalte="oscura de noche." tam={92} />
  </Fondo>
);

// 2 · El cartel con QR y el teléfono que lo enfoca
const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cartel = spring({ frame: frame - 2, fps, config: { damping: 14 } });
  const tel = spring({ frame: frame - 34, fps, config: { damping: 15, stiffness: 120 } });
  const barrido = ((frame / fps) * 1.6) % 1;
  const leido = frame > 62;
  return (
    <Fondo>
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.5)' }} />
      <Plaza luz={0.02} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <rect x={532} y={1140 + (1 - cartel) * 300} width={16} height={280} fill="rgba(255,255,255,0.55)" opacity={cartel} />
      </svg>
      <div style={{ position: 'absolute', left: 340, top: 700 + (1 - cartel) * 300, width: 400, padding: 30, borderRadius: 26, background: C.blanco, opacity: cartel, textAlign: 'center', fontFamily, color: C.navy }}>
        <div style={{ fontWeight: 800, fontSize: 30, lineHeight: 1.2 }}>¿Qué te parece la plaza?</div>
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
          <QR tam={240} />
        </div>
        <div style={{ marginTop: 14, fontWeight: 700, fontSize: 22, opacity: 0.7 }}>Escanea y opina</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 346,
          top: 716 + (1 - tel) * 1100,
          width: 480,
          height: 540,
          borderRadius: 56,
          border: '14px solid #0b1020',
          background: 'rgba(255,255,255,0.06)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ position: 'absolute', left: 60, top: 60, width: 332, height: 332, border: `5px solid ${leido ? C.coral : C.celeste}`, borderRadius: 18 }} />
        {!leido ? <div style={{ position: 'absolute', left: 66, top: 66 + barrido * 320, width: 320, height: 4, background: C.celeste, boxShadow: `0 0 18px ${C.celeste}` }} /> : null}
      </div>
      <Titular antes="Un vecino ve el QR." resalte="Lo escanea." tam={80} />
    </Fondo>
  );
};

// Cursor que se mueve hasta un punto y hace clic (coordenadas de la tarjeta, en píxeles).
const Cursor: React.FC<{ desde: [number, number]; hasta: [number, number]; t0: number; t1: number }> = ({ desde, hasta, t0, t1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < t0 - 0.2) return null;
  const k = interpolate(t, [t0, t1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3) });
  const x = desde[0] + (hasta[0] - desde[0]) * k;
  const y = desde[1] + (hasta[1] - desde[1]) * k;
  const dc = t - (t1 + 0.1);
  const onda = dc > 0 && dc < 0.6 ? dc / 0.6 : 0;
  const pulsa = dc > 0 && dc < 0.15 ? 0.85 : 1;
  return (
    <>
      {onda > 0 ? (
        <div style={{ position: 'absolute', left: hasta[0] - 70 * onda, top: hasta[1] - 70 * onda, width: 140 * onda, height: 140 * onda, borderRadius: '50%', border: `5px solid ${C.coral}`, opacity: 1 - onda }} />
      ) : null}
      <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: 'absolute', left: x - 6, top: y - 4, transform: `scale(${pulsa})`, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.45))' }}>
        <path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.5 L12 13.5 L19 13.5 Z" fill="#fff" stroke="#021B4E" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Anillo: React.FC<{ x: number; y: number; w: number; h: number; desde: number; color?: string }> = ({ x, y, w, h, desde, color = C.celeste }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - Math.round(desde * fps), fps, config: { damping: 12 } });
  return <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: w + 16, height: h + 16, borderRadius: 14, border: `5px solid ${color}`, opacity: a, transform: `scale(${1.15 - 0.15 * a})` }} />;
};

// 3 · El formulario real de la plaza (sin la línea con el nombre del municipio), que se escribe solo
const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const escribe = interpolate(frame / fps, [0.6, 2.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ancho = 700;
  const e = ancho / 590;
  const alto = 578 * e;
  return (
    <Fondo>
      <RotuloDemo />
      <div style={{ position: 'absolute', left: (1080 - 60 - ancho - 36) / 2, top: 640, width: ancho + 36, height: alto + 36, borderRadius: 64, background: '#0b1020', padding: 18, boxShadow: '0 30px 80px rgba(0,0,0,0.5)' }}>
        <div style={{ position: 'relative', width: ancho, height: alto, borderRadius: 48, overflow: 'hidden', background: '#fff' }}>
          <Img src={staticFile('r05/formulario-plaza.jpg')} style={{ position: 'absolute', left: -425 * e, top: -152 * e, width: 1440 * e, maxWidth: 'none' }} />
          <div style={{ position: 'absolute', left: (470 - 425) * e + escribe * 500 * e, top: (282 - 152) * e, width: 520 * e, height: 30 * e, background: '#fff' }} />
        </div>
      </div>
      <Titular antes="Escribe lo que pasa." resalte="Sin crear cuenta." tam={80} top={330} />
    </Fondo>
  );
};

// 4 · El mapa de Lugares: se acerca a la plaza y el cursor la abre
const S4: React.FC = () => (
  <Fondo>
    <RotuloDemo />
    <Pantalla
      src="r05/mapa.jpg"
      desde={[84, 172, 1356, 640]}
      hasta={[690, 420, 420, 330]}
      t0={0.3}
      t1={2.0}
      top={640}
      ancho={940}
      alto={740}
      encima={(escala, z) => <Cursor desde={[860, 720]} hasta={[(893 - z[0]) * escala, (575 - z[1]) * escala]} t0={2.1} t1={2.8} />}
    />
    <Titular antes="El aporte llega al municipio," resalte="a su mapa de Lugares." tam={74} top={300} />
  </Fondo>
);

// 5 · Filtro «Iluminación»: cada Lugar muestra cuántas veces se habla del tema; la plaza encabeza con 15
const S5: React.FC = () => (
  <Fondo>
    <RotuloDemo />
    <Pantalla src="r05/mapa-iluminacion.jpg" desde={[1098, 186, 330, 34]} top={600} ancho={620} alto={64} />
    <Pantalla
      src="r05/mapa-iluminacion.jpg"
      desde={[690, 420, 420, 330]}
      top={700}
      ancho={940}
      alto={740}
      encima={(escala, z) => <Anillo x={(902 - z[0]) * escala} y={(550 - z[1]) * escala} w={24 * escala} h={22 * escala} desde={0.9} color={C.coral} />}
    />
    <Titular antes="Citixen junta los aportes:" resalte="lo que más se repite es la iluminación." tam={68} top={290} />
  </Fondo>
);

// 6 · La ficha de la plaza: el tema y la acción registrada
const S6: React.FC = () => (
  <Fondo>
    <RotuloDemo />
    <Pantalla
      src="r05/ficha-temas.jpg"
      desde={[930, 318, 500, 280]}
      top={640}
      ancho={940}
      alto={526}
      encima={(escala, z) => (
        <>
          <Anillo x={(940 - z[0]) * escala} y={(342 - z[1]) * escala} w={476 * escala} h={34 * escala} desde={0.5} />
          <Anillo x={(940 - z[0]) * escala} y={(546 - z[1]) * escala} w={476 * escala} h={22 * escala} desde={1.7} color={C.coral} />
        </>
      )}
    />
    <Titular antes="El municipio decide qué hacer" resalte="y lo registra." tam={72} top={300} />
  </Fondo>
);

// 7 · La obra
const S7: React.FC = () => (
  <AbsoluteFill>
    <FondoVideo src="r05/obra.mp4" desde={1} zoom={[1.06, 1.14]} oscuro={0.3} />
    <Oscuridad />
    <Titular antes="Se hace" resalte="la obra." tam={100} />
  </AbsoluteFill>
);

// 8 · Lo que ve el vecino en la página pública de su plaza: la obra en ejecución y la novedad
const S8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nov = spring({ frame: frame - Math.round(1.5 * fps), fps, config: { damping: 14 } });
  return (
    <Fondo>
      <RotuloDemo />
      <Pantalla src="r05/publico-obra.jpg" desde={[330, 400, 790, 232]} top={620} ancho={940} alto={276} />
      <div style={{ position: 'absolute', left: 0, top: 960 + (1 - nov) * 60, width: 1080, opacity: nov }}>
        <div style={{ position: 'absolute', left: 40, top: -20, fontFamily, fontWeight: 800, fontSize: 24, letterSpacing: 3, color: C.celeste }}>NOVEDAD</div>
        <Pantalla src="r05/publico-historial.jpg" desde={[330, 405, 790, 70]} top={20} ancho={940} alto={84} />
      </div>
      <Titular antes="Y cada vecino lo ve" resalte="en la página de su plaza." tam={76} top={300} />
    </Fondo>
  );
};

// 9 · La misma plaza, ahora iluminada
const S9b: React.FC = () => {
  const frame = useCurrentFrame();
  const enciende = interpolate(frame, [4, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Fondo>
      <Plaza luz={enciende} />
      <Titular antes="La plaza," resalte="iluminada." tam={100} />
    </Fondo>
  );
};

// 9 · Cierre
const S9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 16 } });
  const pasos = ['ESCUCHAR', 'ENTENDER', 'RESPONDER'];
  const fin = spring({ frame: frame - 30, fps, config: { damping: 18 } });
  return (
    <Fondo>
      <div style={{ position: 'absolute', top: 500, width: 1080 - 60, display: 'flex', justifyContent: 'center', opacity: a, transform: `scale(${0.85 + a * 0.15})` }}>
        <LogoCitixen alto={160} />
      </div>
      <div style={{ position: 'absolute', top: 690, width: 1080 - 60, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 72, color: C.celeste, opacity: a }}>Escucha</div>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <line x1={160} y1={960} x2={880} y2={960} stroke="rgba(255,255,255,0.3)" strokeWidth={4} strokeDasharray="12 14" />
      </svg>
      {pasos.map((p, i) => {
        const s = spring({ frame: frame - 10 - i * 6, fps, config: { damping: 12 } });
        return (
          <div key={p} style={{ position: 'absolute', left: 160 + i * 360 - 70, top: 890, width: 140, textAlign: 'center', opacity: s, transform: `scale(${0.6 + 0.4 * s})` }}>
            <div style={{ width: 140, height: 140, borderRadius: 70, background: i === 2 ? C.blanco : 'transparent', border: `4px solid ${C.blanco}`, margin: '0 auto' }} />
            <div style={{ marginTop: 14, fontFamily, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: 'rgba(255,255,255,0.85)' }}>{p}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', top: 1170, width: 1080 - 60, textAlign: 'center', fontFamily, color: C.blanco, opacity: fin, transform: `translateY(${(1 - fin) * 16}px)` }}>
        <div style={{ fontWeight: 600, fontSize: 34, opacity: 0.85 }}>Prueba la demo</div>
        <div style={{ marginTop: 18 }}>
          <span style={{ padding: '18px 36px', borderRadius: 999, background: C.coral, color: '#021B4E', fontWeight: 800, fontSize: 44 }}>panel.citixen.app/demo</span>
        </div>
      </div>
    </Fondo>
  );
};

export const R05: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <Audio src={staticFile('r05/musica.mp3')} trimBefore={Math.round(17 * FPS)} volume={volumenMusica} />
    <Escena t={T.oscura}><S1 /></Escena>
    <Escena t={T.qr}><S2 /></Escena>
    <Escena t={T.escribe}><S3 /></Escena>
    <Escena t={T.mapa}><S4 /></Escena>
    <Escena t={T.ilumina}><S5 /></Escena>
    <Escena t={T.decide}><S6 /></Escena>
    <Escena t={T.obra}><S7 /></Escena>
    <Escena t={T.vecino}><S8 /></Escena>
    <Escena t={T.plaza}><S9b /></Escena>
    <Escena t={T.cierre}><S9 /></Escena>
  </AbsoluteFill>
);
