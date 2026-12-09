import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, fontFamily, FPS } from './marca';
import { Fondo } from './plantilla';
import { LogoCitixen } from './logo';
import { QR } from './R03';
import { R } from './Feed';

// R06 · «Del QR a la obra», versión 2 (pedido de Pablo, 8-dic): tomas reales gratuitas (Pexels) para la gente y la
// ciudad, e ilustraciones animadas del producto (más claras que las capturas). Sin locución. Sujeto: Citixen, no la IA.

const T = {
  oscura: [0.0, 3.4],
  escanea: [3.4, 7.4],
  escribe: [7.4, 11.3],
  llega: [11.3, 15.3],
  junta: [15.3, 23.3],
  decide: [23.3, 27.2],
  obra: [27.2, 30.4],
  vecino: [30.4, 34.6],
  iluminada: [34.6, 38.0],
  cierre: [38.0, 41.8],
} as const;
export const DURACION_R06 = Math.round(T.cierre[1] * FPS);

const volumenMusica = (f: number) =>
  interpolate(f / FPS, [0, 0.6, T.cierre[1] - 1.5, T.cierre[1]], [0, 0.55, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

// Entrada suave: fundido de 12 cuadros y un leve acercamiento (Pablo pidió transiciones más lentas, 8-dic).
const EntradaSuave: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const z = interpolate(frame, [0, 18], [1.03, 1], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${z})` }}>{children}</AbsoluteFill>;
};

const Escena: React.FC<{ t: readonly [number, number]; children: React.ReactNode }> = ({ t, children }) => (
  <Sequence from={Math.round(t[0] * FPS)} durationInFrames={Math.round((t[1] - t[0]) * FPS) + 12}>
    <EntradaSuave>{children}</EntradaSuave>
  </Sequence>
);

const Titular: React.FC<{ antes: string; resalte?: string; top?: number; tam?: number }> = ({ antes, resalte, top = 290, tam = 78 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = antes.split(' ').filter(Boolean);
  const caja = spring({ frame: frame - 8 - palabras.length * 4, fps, config: { damping: 16, stiffness: 110 } });
  return (
    <div style={{ position: 'absolute', left: 72, right: 150, top, fontFamily, fontWeight: 900, fontSize: tam, lineHeight: 1.1, letterSpacing: -tam * 0.04, color: C.blanco, textShadow: '0 6px 30px rgba(2,27,78,0.7)' }}>
      {palabras.map((w, k) => {
        const a = spring({ frame: frame - 8 - k * 4, fps, config: { damping: 16, stiffness: 120 } });
        return (
          <span key={k} style={{ display: 'inline-block', marginRight: tam * 0.24, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
            {w}
          </span>
        );
      })}
      {resalte ? (
        <span style={{ opacity: caja, textShadow: 'none' }}>
          <R>{resalte}</R>
        </span>
      ) : null}
    </div>
  );
};

// Video real a pantalla completa, con degradado para que el texto se lea.
// abajo: el video entra a lo ancho apoyado abajo (no recorta los costados) y arriba queda una copia desenfocada.
const Toma: React.FC<{ src: string; desde?: number; brillo?: number; zoom?: [number, number]; abajo?: boolean }> = ({ src, desde = 0, brillo = 1, zoom = [1.03, 1.1], abajo = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], zoom);
  const esImagen = /\.(png|jpe?g)$/i.test(src);
  const v = (estilo: React.CSSProperties) =>
    esImagen ? <Img src={staticFile(src)} style={estilo} /> : <OffthreadVideo src={staticFile(src)} muted trimBefore={Math.round(desde * fps)} style={estilo} />;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      {abajo ? (
        <>
          <AbsoluteFill style={{ filter: `blur(40px) brightness(${0.55 * brillo})`, transform: 'scale(1.2)' }}>{v({ width: '100%', height: '100%', objectFit: 'cover' })}</AbsoluteFill>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1440, transform: `scale(${z})`, transformOrigin: '55% 62%', filter: `brightness(${brillo})`, maskImage: 'linear-gradient(180deg, transparent 0, #000 140px)', WebkitMaskImage: 'linear-gradient(180deg, transparent 0, #000 140px)' }}>
            {v({ width: '100%', height: '100%', objectFit: 'cover' })}
          </div>
        </>
      ) : (
        <AbsoluteFill style={{ transform: `scale(${z})`, filter: `brightness(${brillo})` }}>
          {v({ width: '100%', height: '100%', objectFit: 'cover' })}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(2,27,78,0.8) 0%, rgba(2,27,78,0.15) 38%, rgba(2,27,78,0) 60%, rgba(2,27,78,0.5) 100%)' }} />
    </AbsoluteFill>
  );
};

// Teléfono ilustrado (marco) para las pantallas dibujadas.
const Telefono: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; rot?: number }> = ({ x, y, w, h, children, rot = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 64, background: '#0b1020', padding: 16, boxShadow: '0 40px 90px rgba(0,0,0,0.5)', transform: `rotate(${rot}deg)` }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 50, overflow: 'hidden', background: '#F4F7FB', fontFamily }}>{children}</div>
  </div>
);

// ───── Escenas ─────

// 1 · La plaza oscura: la misma toma de la luminaria del final, muy oscura y con la luz que falla.
const S1: React.FC = () => {
  const frame = useCurrentFrame();
  const ciclo = frame % 36;
  const falla = (ciclo >= 9 && ciclo <= 10) || ciclo === 15 ? 0.85 : 0.38;
  return (
    <AbsoluteFill>
      <Toma src="r06/luminaria.mp4" brillo={falla} zoom={[1.12, 1.18]} />
      <Titular antes="La plaza está" resalte="oscura de noche." tam={92} />
    </AbsoluteFill>
  );
};

// 2 · La vecina levanta el teléfono (toma real) y después el primer plano dibujado del escáner leyendo el QR.
const S2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const corte = Math.round(2.0 * fps);
  const t = (frame - corte) / fps;
  const leido = t > 1.0;
  const ok = spring({ frame: frame - corte - Math.round(1.0 * fps), fps, config: { damping: 13 } });
  const barrido = (t * 1.8) % 1;
  return (
    <AbsoluteFill>
      {frame < corte ? (
        <Toma src="r06/escanea-plaza.png" abajo zoom={[1.0, 1.22]} />
      ) : (
        <Fondo>
          <Telefono x={190} y={560} w={640} h={1160}>
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #6b7f99 0%, #2b3b55 60%, #1a2438 100%)' }} />
            <div style={{ position: 'absolute', left: 120, top: 300, width: 368, padding: 24, borderRadius: 22, background: '#fff', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: 24, color: C.navy }}>¿Qué te parece la plaza?</div>
              <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center' }}>
                <QR tam={260} />
              </div>
            </div>
            {/* esquinas de la mira */}
            {[
              [90, 270, 0],
              [518, 270, 90],
              [518, 720, 180],
              [90, 720, 270],
            ].map(([x, y, r]) => (
              <svg key={`${x}-${y}`} width={60} height={60} style={{ position: 'absolute', left: (x as number) - 30, top: (y as number) - 30, transform: `rotate(${r}deg)` }}>
                <path d="M6 40 L6 6 L40 6" stroke={leido ? C.coral : '#fff'} strokeWidth={8} fill="none" strokeLinecap="round" />
              </svg>
            ))}
            {!leido ? <div style={{ position: 'absolute', left: 96, top: 276 + barrido * 440, width: 416, height: 5, background: C.celeste, boxShadow: `0 0 20px ${C.celeste}` }} /> : null}
            <div
              style={{
                position: 'absolute',
                left: 40,
                right: 40,
                top: 860,
                padding: '22px 26px',
                borderRadius: 24,
                background: '#fff',
                fontWeight: 700,
                fontSize: 28,
                color: C.navy,
                opacity: ok,
                transform: `translateY(${(1 - ok) * 40}px)`,
                boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
              }}
            >
              Abrir «Plaza 25 de Mayo»
              <div style={{ fontWeight: 500, fontSize: 20, opacity: 0.6, marginTop: 4 }}>participa.citixen.app</div>
            </div>
          </Telefono>
        </Fondo>
      )}
      <Titular antes="Una vecina ve el QR." resalte="Lo escanea." tam={82} />
    </AbsoluteFill>
  );
};

// 3 · Escribe en el banco (toma real) con la tarjeta del formulario ilustrada escribiéndose.
const S3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const texto = 'De noche la plaza queda muy oscura. Faltan luces en el sendero.';
  const n = Math.round(interpolate(frame / fps, [0.5, 2.6], [0, texto.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const a = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  const enviado = frame / fps > 2.9;
  return (
    <AbsoluteFill>
      <Toma src="r06/banco.mp4" desde={0.5} zoom={[1.04, 1.1]} />
      <div style={{ position: 'absolute', left: 90, right: 160, top: 1080, padding: '30px 34px', borderRadius: 32, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', fontFamily, opacity: a, transform: `translateY(${(1 - a) * 60}px)` }}>
        <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 2, color: C.celeste }}>PLAZA 25 DE MAYO</div>
        <div style={{ fontWeight: 700, fontSize: 30, color: C.navy, marginTop: 8 }}>¿Qué te parece la plaza?</div>
        <div style={{ marginTop: 16, padding: '18px 20px', borderRadius: 18, border: '2px solid #d6dde8', minHeight: 110, fontWeight: 500, fontSize: 28, lineHeight: 1.35, color: '#1d2b45' }}>
          {texto.slice(0, n)}
          {!enviado ? <span style={{ opacity: frame % 20 < 10 ? 1 : 0 }}>|</span> : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
          <span style={{ fontWeight: 600, fontSize: 22, color: '#5b6b85' }}>Sin cuenta ni nombre</span>
          <span style={{ padding: '14px 30px', borderRadius: 999, background: enviado ? C.coral : '#0A3D91', color: enviado ? '#021B4E' : '#fff', fontWeight: 800, fontSize: 26 }}>{enviado ? 'Enviado ✓' : 'Enviar'}</span>
        </div>
      </div>
      <Titular antes="Escribe lo que pasa." resalte="Sin crear cuenta." tam={82} />
    </AbsoluteFill>
  );
};

// Mapa ilustrado de una ciudad con Lugares.
const PINES: [number, number, string][] = [
  [180, 230, C.celeste],
  [700, 180, C.celeste],
  [300, 520, C.coral],
  [760, 560, C.celeste],
  [560, 690, C.celeste],
  [150, 700, C.celeste],
];
const PLAZA: [number, number] = [470, 410];

const Mapa: React.FC<{ children?: React.ReactNode; atenuar?: number }> = ({ children, atenuar = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: 'absolute', left: 80, top: 600, width: 920, height: 860, borderRadius: 44, overflow: 'hidden', background: '#E8EEF6', boxShadow: '0 40px 90px rgba(0,0,0,0.45)' }}>
      <svg width={920} height={860} style={{ position: 'absolute' }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={40 + i * 75} x2={920} y2={10 + i * 75} stroke="#fff" strokeWidth={i % 3 === 0 ? 14 : 7} />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={30 + i * 82} y1={0} x2={60 + i * 82} y2={860} stroke="#fff" strokeWidth={i % 4 === 0 ? 14 : 7} />
        ))}
        <path d="M-20 120 C 200 60, 260 260, 420 220 S 700 80, 940 200" stroke="#9cc9e6" strokeWidth={34} fill="none" strokeLinecap="round" />
        <rect x={400} y={350} width={150} height={120} rx={14} fill="#bfe3c4" />
        <rect x={640} y={650} width={120} height={90} rx={14} fill="#bfe3c4" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - atenuar * 0.5 }}>
        {PINES.map(([x, y, col], i) => {
          const a = spring({ frame: frame - 2 - i * 3, fps, config: { damping: 12 } });
          return (
            <div key={i} style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: 30, background: col, border: '5px solid #fff', boxShadow: '0 6px 16px rgba(0,0,0,0.25)', transform: `scale(${a})` }} />
          );
        })}
      </div>
      {children}
    </div>
  );
};

// 4 · El aporte vuela al mapa y entra en la plaza.
const S4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vuelo = interpolate(frame / fps, [0.8, 1.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - Math.pow(1 - x, 3) });
  const llego = frame / fps > 1.95;
  const pulso = llego ? ((frame / fps - 1.95) * 1.4) % 1 : 0;
  const pin = spring({ frame: frame - 4, fps, config: { damping: 11 } });
  const n = llego ? 15 : 14;
  const bx = 600 + (PLAZA[0] + 80 - 600) * vuelo;
  const by = 520 + (PLAZA[1] + 600 - 520) * vuelo;
  return (
    <Fondo>
      <Mapa>
        {llego ? <div style={{ position: 'absolute', left: PLAZA[0] - 50 - pulso * 60, top: PLAZA[1] - 50 - pulso * 60, width: 100 + pulso * 120, height: 100 + pulso * 120, borderRadius: '50%', border: `5px solid ${C.coral}`, opacity: 1 - pulso }} /> : null}
        <div style={{ position: 'absolute', left: PLAZA[0] - 44, top: PLAZA[1] - 44, width: 88, height: 88, borderRadius: 44, background: '#0A3D91', border: '6px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.3)', transform: `scale(${pin})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={40} height={40} viewBox="0 0 24 24" fill="#fff">
            <path d="M12 2 C7 2 4 6 4 10 c0 5 8 12 8 12 s8-7 8-12 c0-4-3-8-8-8z m0 11 a3 3 0 1 1 0-6 a3 3 0 0 1 0 6z" />
          </svg>
        </div>
        <div style={{ position: 'absolute', left: PLAZA[0] + 26, top: PLAZA[1] - 62, minWidth: 46, height: 46, padding: '0 10px', borderRadius: 23, background: C.coral, color: '#021B4E', fontFamily, fontWeight: 900, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${llego ? 1.1 : 1})` }}>{n}</div>
        <div style={{ position: 'absolute', left: PLAZA[0] - 120, top: PLAZA[1] + 56, width: 240, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 26, color: '#021B4E' }}>Plaza 25 de Mayo</div>
      </Mapa>
      {vuelo < 1 ? (
        <div style={{ position: 'absolute', left: bx - 160 * (1 - vuelo * 0.7), top: by - 40, width: 320 * (1 - vuelo * 0.7), padding: 16, borderRadius: 20, background: '#fff', fontFamily, fontWeight: 600, fontSize: 22 * (1 - vuelo * 0.6), color: C.navy, boxShadow: '0 12px 30px rgba(0,0,0,0.3)', opacity: 1 - vuelo * 0.6 }}>
          «De noche la plaza queda muy oscura»
        </div>
      ) : null}
      <Titular antes="El aporte llega al municipio," resalte="a su mapa de Lugares." tam={74} />
    </Fondo>
  );
};

// 5 · Citixen junta los aportes y el tema aparece.
const S5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const citas = ['«No hay luz en el sendero»', '«Faroles quemados»', '«De noche no se ve nada»', '«Las luminarias no prenden»', '«Da miedo pasar de noche»', '«Falta iluminación»'];
  const posiciones: [number, number][] = [
    [90, 640],
    [560, 600],
    [120, 1010],
    [560, 1060],
    [80, 1300],
    [600, 1330],
  ];
  // Pablo (9-dic): los aportes llegan de a uno y se dejan leer; recién después se juntan en el tema.
  const LLEGA = 0.4, CADA = 0.7, JUNTA = LLEGA + citas.length * CADA + 0.8;
  const junta = interpolate(frame / fps, [JUNTA, JUNTA + 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x });
  const tarjeta = spring({ frame: frame - Math.round((JUNTA + 0.8) * fps), fps, config: { damping: 12 } });
  const ok = spring({ frame: frame - Math.round((JUNTA + 1.6) * fps), fps, config: { damping: 12 } });
  const titulo1 = interpolate(frame / fps, [JUNTA - 0.2, JUNTA + 0.2], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const recibidos = citas.filter((_, i) => frame / fps >= LLEGA + i * CADA).length;
  return (
    <Fondo>
      {citas.map((c, i) => {
        const a = spring({ frame: frame - Math.round((LLEGA + i * CADA) * fps), fps, config: { damping: 15, stiffness: 120 } });
        const [x, y] = posiciones[i];
        const cx = x + (330 - x) * junta;
        const cy = y + (950 - y) * junta + (1 - a) * 160;
        return (
          <div key={c} style={{ position: 'absolute', left: cx, top: cy, padding: '18px 26px', borderRadius: 22, background: '#fff', fontFamily, fontWeight: 600, fontSize: 32, color: C.navy, opacity: a * (1 - junta), transform: `scale(${(0.85 + a * 0.15) * (1 - junta * 0.5)})`, boxShadow: '0 10px 26px rgba(0,0,0,0.3)' }}>
            {c}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 72, top: 1660, fontFamily, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: C.blanco, opacity: (recibidos > 0 ? 1 : 0) * (1 - junta) }}>
        +{recibidos} {recibidos === 1 ? 'APORTE NUEVO' : 'APORTES NUEVOS'}
      </div>
      <div style={{ position: 'absolute', left: 140, right: 200, top: 820, padding: 40, borderRadius: 36, background: '#fff', fontFamily, opacity: tarjeta, transform: `scale(${0.7 + tarjeta * 0.3})`, boxShadow: '0 30px 70px rgba(0,0,0,0.45)' }}>
        <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: 3, color: C.celeste }}>TEMA</div>
        <div style={{ fontWeight: 900, fontSize: 70, color: '#021B4E', letterSpacing: -2 }}>Iluminación</div>
        <div style={{ fontWeight: 600, fontSize: 30, color: '#5b6b85', marginTop: 6 }}>15 aportes · Plaza 25 de Mayo</div>
        <div style={{ marginTop: 22, height: 18, borderRadius: 9, background: '#e5ebf3' }}>
          <div style={{ width: `${tarjeta * 100}%`, height: 18, borderRadius: 9, background: '#0A3D91' }} />
        </div>
        <div style={{ marginTop: 26, display: 'inline-flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 999, background: 'rgba(60,158,206,0.15)', color: '#0A3D91', fontWeight: 800, fontSize: 26, opacity: ok, transform: `scale(${0.8 + ok * 0.2})` }}>
          ✓ Confirmado por el equipo
        </div>
      </div>
      <div style={{ opacity: titulo1 }}>
        <Titular antes="Llegan más aportes" resalte="de otros vecinos." tam={80} />
      </div>
      <Sequence from={Math.round(JUNTA * fps)} layout="none">
        <Titular antes="Citixen junta los aportes:" resalte="lo que más se repite es la iluminación." tam={68} />
      </Sequence>
    </Fondo>
  );
};

// 6 · La acción registrada avanza de estado.
const S6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pasos = ['Por decidir', 'Prevista', 'En ejecución'];
  const actual = frame / fps < 1.0 ? 0 : frame / fps < 2.0 ? 1 : 2;
  const a = spring({ frame: frame - 3, fps, config: { damping: 14 } });
  return (
    <Fondo>
      <div style={{ position: 'absolute', left: 90, right: 150, top: 720, padding: 44, borderRadius: 36, background: '#fff', fontFamily, opacity: a, transform: `translateY(${(1 - a) * 50}px)`, boxShadow: '0 30px 70px rgba(0,0,0,0.45)' }}>
        <div style={{ fontWeight: 800, fontSize: 24, letterSpacing: 3, color: C.celeste }}>ACCIÓN · PLAZA 25 DE MAYO</div>
        <div style={{ fontWeight: 900, fontSize: 56, lineHeight: 1.1, color: '#021B4E', marginTop: 10, letterSpacing: -1.5 }}>Recambio de luminarias LED</div>
        <div style={{ fontWeight: 600, fontSize: 28, color: '#5b6b85', marginTop: 10 }}>Responde a 15 aportes sobre iluminación</div>
        <div style={{ position: 'relative', marginTop: 50, height: 120 }}>
          <div style={{ position: 'absolute', left: 30, right: 30, top: 28, height: 6, background: '#e5ebf3' }} />
          <div style={{ position: 'absolute', left: 30, top: 28, height: 6, width: `${(actual / 2) * 100 - 6}%`, background: '#0A3D91' }} />
          {pasos.map((p, i) => (
            <div key={p} style={{ position: 'absolute', left: `${i * 50}%`, transform: 'translateX(-0%)', width: 220, marginLeft: i === 0 ? 0 : i === 1 ? -110 : -220, textAlign: i === 0 ? 'left' : i === 1 ? 'center' : 'right' }}>
              <div style={{ display: 'inline-block', width: 62, height: 62, borderRadius: 31, background: i <= actual ? (i === 2 ? C.coral : '#0A3D91') : '#fff', border: `5px solid ${i <= actual ? (i === 2 ? C.coral : '#0A3D91') : '#cdd6e3'}` }} />
              <div style={{ fontWeight: i === actual ? 900 : 600, fontSize: 26, color: i === actual ? '#021B4E' : '#8a97ab', marginTop: 8 }}>{p}</div>
            </div>
          ))}
        </div>
      </div>
      <Titular antes="El municipio decide qué hacer" resalte="y lo registra." tam={74} />
    </Fondo>
  );
};

// 7 · La obra (toma real)
const S7: React.FC = () => (
  <AbsoluteFill>
    <Toma src="r06/obra.mp4" desde={0.5} zoom={[1.04, 1.1]} />
    <Titular antes="Se hace" resalte="la obra." tam={100} />
  </AbsoluteFill>
);

// 8 · La página pública de la plaza en el teléfono, con la novedad que llega.
const S8: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tel = spring({ frame: frame - 2, fps, config: { damping: 15 } });
  const nov = spring({ frame: frame - Math.round(1.4 * fps), fps, config: { damping: 13 } });
  const barra = interpolate(frame / fps, [0.6, 2.2], [0.35, 0.7], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Fondo>
      <div style={{ opacity: tel, transform: `translateY(${(1 - tel) * 120}px)` }}>
        <Telefono x={200} y={760} w={620} h={800}>
          <div style={{ padding: '70px 40px 0' }}>
            <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: 3, color: '#5b6b85' }}>ESPACIO PÚBLICO</div>
            <div style={{ fontWeight: 900, fontSize: 46, color: '#021B4E', letterSpacing: -1.5, marginTop: 6 }}>Plaza 25 de Mayo</div>
            <div style={{ marginTop: 34, fontWeight: 800, fontSize: 26, color: '#021B4E' }}>Qué se está haciendo</div>
            <div style={{ marginTop: 16, padding: 24, borderRadius: 22, background: '#fff', boxShadow: '0 6px 18px rgba(2,27,78,0.08)' }}>
              <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: 2, color: '#5b6b85' }}>OBRA MUNICIPAL</div>
              <div style={{ fontWeight: 800, fontSize: 28, color: '#021B4E', marginTop: 6 }}>Alumbrado LED</div>
              <span style={{ display: 'inline-block', marginTop: 12, padding: '6px 16px', borderRadius: 999, background: 'rgba(247,121,78,0.18)', color: '#b8471f', fontWeight: 800, fontSize: 20 }}>En ejecución</span>
              <div style={{ marginTop: 18, height: 12, borderRadius: 6, background: '#e5ebf3' }}>
                <div style={{ width: `${barra * 100}%`, height: 12, borderRadius: 6, background: '#0A3D91' }} />
              </div>
            </div>
            <div style={{ marginTop: 30, fontWeight: 800, fontSize: 26, color: '#021B4E' }}>Lo que respondió el municipio</div>
            <div style={{ marginTop: 14, fontWeight: 500, fontSize: 24, lineHeight: 1.4, color: '#33435f' }}>«Escuchamos que la falta de luz es lo que más preocupa de noche.»</div>
          </div>
        </Telefono>
      </div>
      <div style={{ position: 'absolute', left: 150, right: 190, top: 600 - (1 - nov) * 120, padding: '22px 28px', borderRadius: 26, background: '#fff', fontFamily, opacity: nov, boxShadow: '0 20px 50px rgba(0,0,0,0.4)', display: 'flex', gap: 18, alignItems: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: '#0A3D91', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 28 }}>c</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 22, color: C.celeste, letterSpacing: 2 }}>NOVEDAD</div>
          <div style={{ fontWeight: 700, fontSize: 26, color: '#021B4E', lineHeight: 1.25 }}>Llegaron las primeras 12 luminarias LED</div>
        </div>
      </div>
      <Titular antes="Y cada vecino lo ve" resalte="en la página de su plaza." tam={76} />
    </Fondo>
  );
};

// 9 · La plaza iluminada: plaza de noche con faroles encendidos y gente (Pablo pidió una toma que se vea iluminada, 8-dic).
const S9: React.FC = () => {
  const frame = useCurrentFrame();
  const enciende = interpolate(frame, [0, 14], [0.4, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Toma src="r06/plaza-iluminada.mp4" desde={0.2} brillo={enciende} zoom={[1.04, 1.1]} />
      <Titular antes="La plaza," resalte="iluminada." tam={100} />
    </AbsoluteFill>
  );
};

// 10 · Cierre
const S10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 2, fps, config: { damping: 16 } });
  const fin = spring({ frame: frame - 60, fps, config: { damping: 18 } });
  return (
    <Fondo>
      <div style={{ position: 'absolute', top: 500, width: 1080 - 60, display: 'flex', justifyContent: 'center', opacity: a, transform: `scale(${0.85 + a * 0.15})` }}>
        <LogoCitixen alto={160} />
      </div>
      <div style={{ position: 'absolute', top: 690, width: 1080 - 60, textAlign: 'center', fontFamily, fontWeight: 800, fontSize: 72, color: C.celeste, opacity: a }}>Escucha</div>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <line x1={160} y1={960} x2={880} y2={960} stroke="rgba(255,255,255,0.3)" strokeWidth={4} strokeDasharray="12 14" />
      </svg>
      {['ESCUCHAR', 'ENTENDER', 'RESPONDER'].map((p, i) => {
        const s2 = spring({ frame: frame - 10 - i * 6, fps, config: { damping: 12 } });
        const lleno = spring({ frame: frame - 26 - i * 10, fps, config: { damping: 14 } });
        const icono = lleno > 0.5 ? '#021B4E' : '#fff';
        return (
          <div key={p} style={{ position: 'absolute', left: 160 + i * 360 - 70, top: 890, width: 140, textAlign: 'center', opacity: s2, transform: `scale(${0.6 + 0.4 * s2})` }}>
            <div style={{ width: 140, height: 140, borderRadius: 70, background: `rgba(255,255,255,${lleno})`, border: `4px solid ${C.blanco}`, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width={60} height={60} viewBox="0 0 56 56" fill="none" stroke={icono} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
                {i === 0 && <path d="M10 14 h36 a4 4 0 0 1 4 4 v16 a4 4 0 0 1 -4 4 h-20 l-10 9 v-9 h-6 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4z" />}
                {i === 1 && (
                  <>
                    <circle cx={24} cy={24} r={13} />
                    <path d="M34 34 L46 46" />
                  </>
                )}
                {i === 2 && <path d="M12 29 L23 40 L44 17" />}
              </svg>
            </div>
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

export const R06: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.navy }}>
    <Audio src={staticFile('r06/musica.mp3')} trimBefore={Math.round(17 * FPS)} volume={volumenMusica} />
    <Escena t={T.oscura}><S1 /></Escena>
    <Escena t={T.escanea}><S2 /></Escena>
    <Escena t={T.escribe}><S3 /></Escena>
    <Escena t={T.llega}><S4 /></Escena>
    <Escena t={T.junta}><S5 /></Escena>
    <Escena t={T.decide}><S6 /></Escena>
    <Escena t={T.obra}><S7 /></Escena>
    <Escena t={T.vecino}><S8 /></Escena>
    <Escena t={T.iluminada}><S9 /></Escena>
    <Escena t={T.cierre}><S10 /></Escena>
  </AbsoluteFill>
);
