import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { C, fontFamily } from './marca';
import { LogoCitixen } from './logo';

// Sistema visual del feed de Instagram (pedido de Pablo, 6-dic: «un estilo así», con referencia a un perfil
// de producto con cabecera fija, títulos enormes con recuadro de resalte, fondos que alternan y un elemento firma).
// Elemento firma de Citixen: el recorrido ESCUCHAR → ENTENDER → RESPONDER (tres círculos unidos por una línea punteada).
// 1080×1350. Coral: como máximo dos usos por pieza.

export const ANCHO_F = 1080;
export const ALTO_F = 1350;

type Fondo = 'noche' | 'navy' | 'claro';
const FONDOS: Record<Fondo, { bg: string; texto: string; suave: string; linea: string }> = {
  noche: { bg: '#021B4E', texto: '#ffffff', suave: 'rgba(255,255,255,0.78)', linea: 'rgba(255,255,255,0.16)' },
  navy: { bg: '#0A3D91', texto: '#ffffff', suave: 'rgba(255,255,255,0.82)', linea: 'rgba(255,255,255,0.2)' },
  claro: { bg: '#E4EEF6', texto: '#021B4E', suave: 'rgba(2,27,78,0.75)', linea: 'rgba(10,61,145,0.18)' },
};

// Recuadro de resalte para la frase clave.
export const R: React.FC<{ children: React.ReactNode; coral?: boolean }> = ({ children, coral }) => (
  <span
    style={{
      // Solo la franja central de cada línea: si el recuadro ocupa la línea completa, tapa las letras que
      // bajan de la línea de arriba (y, p, g, j, comas). Pablo lo detectó en el celular el 6-dic.
      background: `linear-gradient(to bottom, transparent 15%, ${coral ? C.coral : C.celeste} 15%, ${coral ? C.coral : C.celeste} 91%, transparent 91%)`,
      color: '#021B4E',
      padding: '0 0.14em',
      borderRadius: '0.12em',
      boxDecorationBreak: 'clone',
      WebkitBoxDecorationBreak: 'clone',
    }}
  >
    {children}
  </span>
);

const IconoPaso: React.FC<{ tipo: 0 | 1 | 2; color: string }> = ({ tipo, color }) => (
  <svg width={56} height={56} viewBox="0 0 56 56" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {tipo === 0 && <path d="M10 14 h36 a4 4 0 0 1 4 4 v16 a4 4 0 0 1 -4 4 h-20 l-10 9 v-9 h-6 a4 4 0 0 1 -4 -4 v-16 a4 4 0 0 1 4 -4z" />}
    {tipo === 1 && (
      <>
        <circle cx={24} cy={24} r={13} />
        <path d="M34 34 L46 46" />
      </>
    )}
    {tipo === 2 && <path d="M12 29 L23 40 L44 17" />}
  </svg>
);

// Elemento firma: tres pasos; «llenos» indica cuántos están completos (como un sello).
export const Recorrido: React.FC<{ fondo: Fondo; llenos?: number; rotulos?: boolean }> = ({ fondo, llenos = 3, rotulos = true }) => {
  const f = FONDOS[fondo];
  const xs = [190, 540, 890];
  return (
    <div style={{ position: 'absolute', left: 0, top: 1100, width: 1080, height: 200 }}>
      <svg width={1080} height={200} style={{ position: 'absolute' }}>
        <line x1={0} y1={70} x2={1080} y2={70} stroke={f.linea} strokeWidth={5} strokeDasharray="14 16" />
      </svg>
      {xs.map((x, i) => {
        const lleno = i < llenos;
        const fill = lleno ? (fondo === 'claro' ? '#0A3D91' : C.blanco) : 'transparent';
        const icono = lleno ? (fondo === 'claro' ? C.blanco : '#021B4E') : fondo === 'claro' ? '#0A3D91' : C.blanco;
        return (
          <div key={x} style={{ position: 'absolute', left: x - 70, top: 0, width: 140, textAlign: 'center' }}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: 70,
                background: fill,
                border: lleno ? 'none' : `4px solid ${f.linea.replace(/0\.\d+\)/, '0.6)')}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: lleno ? '0 10px 30px rgba(0,0,0,0.18)' : undefined,
              }}
            >
              <IconoPaso tipo={i as 0 | 1 | 2} color={icono} />
            </div>
            {rotulos ? (
              <div style={{ marginTop: 10, fontFamily, fontWeight: 800, fontSize: 20, letterSpacing: 3, color: f.suave }}>{['ESCUCHAR', 'ENTENDER', 'RESPONDER'][i]}</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

// Aros punteados de fondo (rutas), parte del lenguaje visual.
const Aros: React.FC<{ fondo: Fondo }> = ({ fondo }) => (
  <svg width={1080} height={1350} style={{ position: 'absolute' }}>
    <circle cx={1010} cy={120} r={330} fill="none" stroke={FONDOS[fondo].linea} strokeWidth={22} strokeDasharray="38 30" />
    <circle cx={-60} cy={980} r={260} fill="none" stroke={FONDOS[fondo].linea} strokeWidth={16} strokeDasharray="30 26" />
  </svg>
);

const Cabecera: React.FC<{ fondo: Fondo; carrusel?: boolean; sobreFoto?: boolean }> = ({ fondo, carrusel, sobreFoto }) => {
  const oscuro = fondo !== 'claro' || sobreFoto;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 56,
          top: 52,
          padding: oscuro ? 0 : '12px 20px',
          borderRadius: 16,
          background: oscuro ? 'transparent' : '#021B4E',
        }}
      >
        <LogoCitixen alto={oscuro ? 50 : 40} />
      </div>
      {carrusel ? (
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', right: 56, top: 50 }}>
          <rect x={6} y={14} width={38} height={44} rx={8} fill="none" stroke={oscuro ? C.blanco : '#021B4E'} strokeWidth={5} />
          <path d="M18 6 h32 a8 8 0 0 1 8 8 v34" fill="none" stroke={oscuro ? C.blanco : '#021B4E'} strokeWidth={5} strokeLinecap="round" />
        </svg>
      ) : null}
    </>
  );
};

export type Pieza = {
  fondo: Fondo;
  foto?: string; // ruta dentro de public/
  focoFoto?: string; // object-position
  filtroFoto?: string; // filtro CSS de la foto (p. ej. desaturar, estilo editorial)
  telefono?: { src: string; ancho?: number; posicion?: string };
  captura?: { src: string; zona: [number, number, number, number]; anchoImg?: number };
  ceja?: string;
  titulo?: React.ReactNode;
  tam?: number;
  texto?: React.ReactNode;
  recorrido?: number; // cuántos pasos llenos; sin valor = no se muestra
  pie?: React.ReactNode;
  carrusel?: boolean;
  contador?: string;
  extra?: React.ReactNode;
  arriba?: number; // posición vertical del bloque de texto
};

export const Publicacion: React.FC<{ p: Pieza }> = ({ p }) => {
  const f = FONDOS[p.fondo];
  const conFoto = Boolean(p.foto);
  const colorTexto = conFoto ? C.blanco : f.texto;
  return (
    <AbsoluteFill style={{ background: f.bg, fontFamily, color: colorTexto, overflow: 'hidden' }}>
      {conFoto ? (
        <>
          <Img src={staticFile(p.foto as string)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.focoFoto ?? 'center', filter: p.filtroFoto }} />
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(2,27,78,0.55) 0%, rgba(2,27,78,0.1) 30%, rgba(2,27,78,0.55) 55%, rgba(2,27,78,0.96) 100%)' }} />
        </>
      ) : (
        <Aros fondo={p.fondo} />
      )}
      <Cabecera fondo={p.fondo} carrusel={p.carrusel} sobreFoto={conFoto} />
      {p.telefono ? <Telefono {...p.telefono} /> : null}
      {p.captura ? <Captura {...p.captura} /> : null}
      <div style={{ position: 'absolute', left: 72, right: 72, top: p.arriba ?? (conFoto ? 700 : 250) }}>
        {p.ceja ? (
          conFoto ? (
            <span style={{ display: 'inline-block', padding: '10px 20px', borderRadius: 999, background: C.celeste, color: '#021B4E', fontWeight: 800, fontSize: 26, letterSpacing: 4 }}>{p.ceja}</span>
          ) : (
            <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 5, color: p.fondo === 'claro' ? '#0A3D91' : C.celeste }}>{p.ceja}</div>
          )
        ) : null}
        {p.titulo ? (
          <div style={{ marginTop: 22, fontWeight: 900, fontSize: p.tam ?? 112, lineHeight: 1.1, letterSpacing: -(p.tam ?? 112) * 0.045 }}>{p.titulo}</div>
        ) : null}
        {p.texto ? <div style={{ marginTop: 30, fontWeight: 500, fontSize: 36, lineHeight: 1.3, color: conFoto ? 'rgba(255,255,255,0.9)' : f.suave }}>{p.texto}</div> : null}
        {p.extra}
      </div>
      {p.recorrido !== undefined ? <Recorrido fondo={conFoto ? 'noche' : p.fondo} llenos={p.recorrido} /> : null}
      {p.pie ? <div style={{ position: 'absolute', left: 72, bottom: 60, fontWeight: 800, fontSize: 32 }}>{p.pie}</div> : null}
      {p.contador ? (
        <div style={{ position: 'absolute', right: 72, bottom: p.recorrido !== undefined ? 24 : 62, fontWeight: 700, fontSize: 22, letterSpacing: 3, opacity: 0.55 }}>{p.contador}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// Teléfono con una captura real del producto.
const Telefono: React.FC<{ src: string; ancho?: number; posicion?: string }> = ({ src, ancho = 500, posicion = 'top' }) => {
  const alto = ancho * 1.95;
  return (
    <div
      style={{
        position: 'absolute',
        left: 1080 - ancho - 30,
        top: 700,
        width: ancho,
        height: alto,
        borderRadius: 70,
        background: '#0b1020',
        padding: 18,
        boxShadow: '0 40px 90px rgba(0,0,0,0.45)',
        transform: 'rotate(-4deg)',
      }}
    >
      <div style={{ width: '100%', height: '100%', borderRadius: 54, overflow: 'hidden', background: '#fff' }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: posicion }} />
      </div>
    </div>
  );
};

// Captura de pantalla del panel en una tarjeta (zona en coordenadas de la imagen original).
const Captura: React.FC<{ src: string; zona: [number, number, number, number]; anchoImg?: number }> = ({ src, zona, anchoImg = 1440 }) => {
  const ancho = 936;
  const escala = ancho / zona[2];
  const alto = Math.min(500, zona[3] * escala);
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        top: 600,
        width: ancho,
        height: alto,
        borderRadius: 26,
        overflow: 'hidden',
        background: '#e7ecf0',
        boxShadow: '0 30px 70px rgba(0,0,0,0.35)',
      }}
    >
      <Img src={staticFile(src)} style={{ position: 'absolute', left: -zona[0] * escala, top: -zona[1] * escala, width: anchoImg * escala, maxWidth: 'none' }} />
      <div style={{ position: 'absolute', right: 14, top: 14, padding: '8px 16px', borderRadius: 999, background: 'rgba(2,27,78,0.88)', fontWeight: 700, fontSize: 18, letterSpacing: 2, color: C.blanco }}>
        DEMO CON DATOS DE PRUEBA
      </div>
    </div>
  );
};

const Meses: React.FC<{ fondo: Fondo }> = ({ fondo }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginTop: 50 }}>
    {['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'].map((m, k) => (
      <div
        key={m}
        style={{
          height: 110,
          borderRadius: 18,
          border: `3px solid ${FONDOS[fondo].linea}`,
          background: k === 9 ? C.celeste : 'transparent',
          color: k === 9 ? '#021B4E' : FONDOS[fondo].suave,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 800,
          fontSize: 28,
          letterSpacing: 2,
        }}
      >
        {m}
      </div>
    ))}
  </div>
);

// ───────────────────────── Semana 1 (textos aprobados por Pablo el 6-dic) ─────────────────────────

export const SEMANA1: Record<string, Pieza[]> = {
  // Tres publicaciones fijadas que forman un conjunto.
  fijada1: [{ fondo: 'noche', ceja: 'CITIXEN', titulo: <>Tu ciudad.<br />Tu voz.<br /><R>Tu decisión.</R></>, tam: 150, arriba: 300, recorrido: 3 }],
  fijada2: [
    {
      fondo: 'noche',
      foto: 'feed/plaza.jpg',
      ceja: 'QUÉ ES CITIXEN',
      titulo: <>Ayudamos a los municipios a escuchar a sus vecinos <R>todo el año.</R></>,
      tam: 84,
      texto: 'Juntar lo que dice la gente, entenderlo y responder.',
      arriba: 700,
    },
  ],
  fijada3: [
    {
      fondo: 'claro',
      ceja: 'QUÉ VAS A ENCONTRAR AQUÍ',
      titulo: <>Historias, debates y herramientas para <R>ciudades que escuchan.</R></>,
      tam: 100,
      texto: 'Síguenos y súmate a la conversación.',
      recorrido: 1,
    },
  ],
  pregunta: [
    {
      fondo: 'noche',
      foto: 'feed/baches.jpg',
      focoFoto: 'center 70%',
      ceja: 'PREGUNTA DE LA SEMANA',
      titulo: <>Si pudieras arreglar <R coral>UNA</R> sola cosa de tu cuadra, ¿cuál sería?</>,
      tam: 88,
      texto: 'Te leemos en los comentarios.',
      arriba: 640,
    },
  ],
  presupuesto: [
    { fondo: 'noche', foto: 'feed/porto-alegre.jpg', carrusel: true, ceja: 'PRESUPUESTO PARTICIPATIVO', titulo: <>Qué es y por qué <R>casi nunca alcanza.</R></>, tam: 100, texto: 'En 6 láminas →', arriba: 700 },
    { fondo: 'navy', carrusel: true, ceja: 'QUÉ ES', titulo: <>Los vecinos deciden en qué se invierte <R>una parte del presupuesto</R> público.</>, tam: 92, texto: 'No es una encuesta de opinión: lo que se vota se presupuesta.', contador: '2 / 6' },
    { fondo: 'claro', carrusel: true, ceja: 'DE DÓNDE VIENE', titulo: <><span style={{ fontSize: 250, color: C.coral, letterSpacing: -12 }}>1989</span><br />Porto Alegre, Brasil.</>, tam: 96, texto: 'La ciudad abrió asambleas barrio por barrio para decidir juntos en qué gastar.', arriba: 200, contador: '3 / 6' },
    { fondo: 'noche', carrusel: true, ceja: 'QUÉ LOGRÓ', titulo: <>Las prioridades de los barrios empezaron a <R>marcar dónde se invertía.</R></>, tam: 92, texto: 'La idea cruzó fronteras: hoy se usa en miles de ciudades del mundo.', recorrido: 2, contador: '4 / 6' },
    { fondo: 'navy', carrusel: true, ceja: 'SU LÍMITE', titulo: <>Una votación <R>al año.</R></>, tam: 112, texto: 'Y después, poca información sobre qué pasó con lo votado.', extra: <Meses fondo="navy" />, contador: '5 / 6' },
    { fondo: 'claro', carrusel: true, ceja: 'LA PREGUNTA', titulo: <>¿Y si los vecinos pudieran participar <R>todo el año</R>, y ver qué se hizo con lo que dijeron?</>, tam: 84, texto: 'Te leemos en los comentarios.', recorrido: 3, contador: '6 / 6' },
  ],
  frase: [{ fondo: 'navy', titulo: <>Escuchar no es preguntar.<br /><br />Es <R>juntar, entender y responder.</R></>, tam: 112, arriba: 330 }],
  municipio: [
    { fondo: 'navy', carrusel: true, ceja: 'CITIXEN ESCUCHA', titulo: <>Escuchar a tu ciudad, <R>paso a paso.</R></>, tam: 100, texto: 'Cómo empieza un municipio →', arriba: 230, telefono: { src: 'r03/formulario.jpg', ancho: 430 } },
    { fondo: 'claro', carrusel: true, ceja: 'PASO 1 · REGISTRO GRATIS', titulo: <>Entra a <R>panel.citixen.app</R> y registra tu municipio.</>, tam: 92, texto: 'Dos pasos y un código que llega por correo. Gratis y sin vencimiento.', recorrido: 1, contador: '2 / 7' },
    { fondo: 'noche', carrusel: true, ceja: 'PASO 2 · VERIFICACIÓN', titulo: <>Con un correo institucional, el municipio <R>queda verificado solo.</R></>, tam: 88, texto: 'Correos .gob, .gov, .gub o .gouv. Si no, el equipo de Citixen lo revisa.', recorrido: 1, contador: '3 / 7' },
    { fondo: 'navy', carrusel: true, ceja: 'PASO 3 · CREA UN LUGAR', titulo: <>Una plaza, un centro vecinal, <R>una calle.</R></>, tam: 76, texto: 'Cada Lugar tiene su QR. El plan gratuito incluye hasta 5.', arriba: 190, captura: { src: 'r03/lugares.jpg', zona: [84, 103, 1356, 709] }, contador: '4 / 7' },
    { fondo: 'claro', carrusel: true, ceja: 'PASO 4 · LOS VECINOS OPINAN', titulo: <>Escanean el QR y <R>dejan su aporte.</R></>, tam: 84, texto: 'Sin crear cuenta y sin dar su nombre.', arriba: 230, telefono: { src: 'r03/formulario.jpg', ancho: 400 }, contador: '5 / 7' },
    { fondo: 'noche', carrusel: true, ceja: 'PASO 5 · ENTIENDE Y RESPONDE', titulo: <>Citixen propone temas; <R>tu equipo los confirma.</R></>, tam: 72, texto: 'Cada hallazgo, con citas textuales.', arriba: 190, captura: { src: 'r03/hallazgo.jpg', zona: [912, 248, 400, 300] }, contador: '6 / 7' },
    { fondo: 'navy', carrusel: true, ceja: 'EMPIEZA HOY', titulo: <>Prueba la demo o <R>registra tu municipio.</R></>, tam: 100, texto: 'panel.citixen.app', recorrido: 3, extra: <div style={{ marginTop: 40 }}><span style={{ padding: '18px 36px', borderRadius: 999, background: C.coral, color: '#021B4E', fontWeight: 800, fontSize: 34, letterSpacing: 2 }}>GRATIS PARA MUNICIPIOS</span></div>, contador: '7 / 7' },
  ],
  mito: [
    {
      fondo: 'claro',
      arriba: 230,
      extra: (
        <>
          <span style={{ padding: '10px 24px', borderRadius: 999, background: '#021B4E', color: C.blanco, fontWeight: 800, fontSize: 28, letterSpacing: 4 }}>MITO</span>
          <div style={{ marginTop: 26, fontWeight: 900, fontSize: 80, lineHeight: 1.04, letterSpacing: -3, color: 'rgba(2,27,78,0.45)', textDecoration: 'line-through', textDecorationThickness: 6 }}>
            Participar es votar cada cuatro años.
          </div>
          <div style={{ height: 60 }} />
          <span style={{ padding: '10px 24px', borderRadius: 999, background: C.celeste, color: '#021B4E', fontWeight: 800, fontSize: 28, letterSpacing: 4 }}>REALIDAD</span>
          <div style={{ marginTop: 26, fontWeight: 900, fontSize: 80, lineHeight: 1.1, letterSpacing: -3 }}>
            También es opinar sobre tu plaza, tu calle o tu barrio, <R>y saber qué se hizo con eso.</R>
          </div>
        </>
      ),
    },
  ],
};

const Serie: React.FC<{ piezas: Pieza[] }> = ({ piezas }) => {
  const f = useCurrentFrame();
  return <Publicacion p={piezas[Math.min(f, piezas.length - 1)]} />;
};

export const crearSerie = (clave: string): React.FC => {
  const C1: React.FC = () => <Serie piezas={SEMANA1[clave]} />;
  return C1;
};

// Portada de Reel (1080×1920). La grilla del perfil muestra el centro en 3:4 (1080×1440, de y=240 a y=1680):
// todo lo importante va dentro de esa zona.
export const PortadaReel: React.FC<{ foto: string; ceja: string; titulo: React.ReactNode; tam?: number }> = ({ foto, ceja, titulo, tam = 120 }) => (
  <AbsoluteFill style={{ background: '#021B4E', fontFamily, color: C.blanco }}>
    <Img src={staticFile(foto)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(2,27,78,0.6) 0%, rgba(2,27,78,0.15) 30%, rgba(2,27,78,0.6) 55%, rgba(2,27,78,0.97) 85%)' }} />
    <div style={{ position: 'absolute', left: 72, top: 290 }}>
      <LogoCitixen alto={56} />
    </div>
    <div style={{ position: 'absolute', left: 72, right: 72, top: 1020 }}>
      <span style={{ display: 'inline-block', padding: '10px 20px', borderRadius: 999, background: C.celeste, color: '#021B4E', fontWeight: 800, fontSize: 28, letterSpacing: 4 }}>{ceja}</span>
      <div style={{ marginTop: 24, fontWeight: 900, fontSize: tam, lineHeight: 1.1, letterSpacing: -tam * 0.045 }}>{titulo}</div>
    </div>
  </AbsoluteFill>
);

export const PortadaR01: React.FC = () => (
  <PortadaReel
    foto="feed/porto-alegre.jpg"
    ceja="HISTORIA · 1989"
    titulo={<>Una ciudad hizo algo <R>impensado.</R></>}
    tam={118}
  />
);

export const PortadaR06: React.FC = () => (
  <PortadaReel foto="r06/escanea-plaza.png" ceja="CÓMO FUNCIONA" titulo={<>Del QR <R>a la obra.</R></>} tam={124} />
);

// ───────── Carrusel «Digitalizar trámites no es modernizar el Estado» en el estilo del perfil (6-dic) ─────────
// Textos aprobados por Pablo; el llamado final va a la demo porque la guía quedó para más adelante.

const tinta = (claro: boolean) => (claro ? '#021B4E' : '#ffffff');
const borde = (claro: boolean) => (claro ? 'rgba(2,27,78,0.35)' : 'rgba(255,255,255,0.4)');

const CajaF: React.FC<{ claro?: boolean; acento?: boolean; children: React.ReactNode; alto?: number; ancho?: number | string }> = ({ claro = false, acento, children, alto = 110, ancho = '100%' }) => (
  <div
    style={{
      width: ancho,
      height: alto,
      borderRadius: 22,
      border: `3px solid ${acento ? C.celeste : borde(claro)}`,
      background: acento ? (claro ? 'rgba(60,158,206,0.18)' : 'rgba(60,158,206,0.22)') : claro ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.06)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 26px',
      fontWeight: 700,
      fontSize: 30,
      lineHeight: 1.2,
      color: tinta(claro),
      boxSizing: 'border-box',
    }}
  >
    {children}
  </div>
);

const DiagramaCaja: React.FC = () => (
  <div style={{ position: 'relative', marginTop: 60, height: 560 }}>
    {['Formulario web', 'Chatbot', 'Correo'].map((t, i) => (
      <div key={t} style={{ position: 'absolute', left: 0, top: i * 140 }}>
        <CajaF ancho={330} alto={100}>
          {t}
        </CajaF>
      </div>
    ))}
    <svg width={936} height={560} style={{ position: 'absolute' }}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M330 ${50 + i * 140} L 560 190`} stroke="rgba(255,255,255,0.5)" strokeWidth={4} fill="none" />
      ))}
      <path d="M760 290 C 760 520, 300 540, 150 470" stroke={C.celeste} strokeWidth={4} strokeDasharray="12 12" fill="none" />
      <g transform="translate(470 520)">
        <circle r={28} fill="#0A3D91" stroke={C.celeste} strokeWidth={4} />
        <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke={C.celeste} strokeWidth={5} strokeLinecap="round" />
      </g>
    </svg>
    <div
      style={{
        position: 'absolute',
        left: 570,
        top: 90,
        width: 366,
        height: 200,
        borderRadius: 22,
        background: '#021B4E',
        border: '3px solid rgba(255,255,255,0.4)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255,255,255,0.8)',
        fontWeight: 900,
        fontSize: 70,
      }}
    >
      ¿?<div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 3 }}>CAJA CERRADA</div>
    </div>
  </div>
);

const TablaHoy: React.FC = () => {
  const filas: [string, string][] = [
    ['Una encuesta al año', 'Lugares abiertos todo el año, cada uno con su QR'],
    ['Respuestas que nadie lee', 'Citixen propone temas y el equipo los confirma'],
    ['Conclusiones sin respaldo', 'Cada hallazgo, con citas textuales'],
    ['Nadie sabe qué pasó', 'Acciones con estado y respuesta a los vecinos'],
  ];
  return (
    <div style={{ marginTop: 44 }}>
      <div style={{ display: 'flex', fontWeight: 800, fontSize: 22, letterSpacing: 4, marginBottom: 16 }}>
        <div style={{ width: 380, color: 'rgba(2,27,78,0.6)' }}>HOY</div>
        <div style={{ color: '#0A3D91' }}>CÓMO DEBERÍA SER</div>
      </div>
      {filas.map(([a, b]) => (
        <div key={a} style={{ display: 'flex', alignItems: 'center', marginBottom: 22 }}>
          <CajaF claro ancho={330} alto={130}>
            <span style={{ fontWeight: 600, opacity: 0.75 }}>{a}</span>
          </CajaF>
          <svg width={50} height={30} style={{ margin: '0 0 0 0' }}>
            <path d="M6 15 L40 15 M40 15 l-12 -9 M40 15 l-12 9" stroke="#0A3D91" strokeWidth={4} fill="none" strokeLinecap="round" />
          </svg>
          <CajaF claro acento ancho={556} alto={130}>
            {b}
          </CajaF>
        </div>
      ))}
    </div>
  );
};

const Flujo: React.FC = () => {
  const pasos: [string, string][] = [
    ['Aporte', 'En el QR del Lugar, sin crear cuenta'],
    ['Temas', 'Citixen propone; el equipo confirma'],
    ['Hallazgos', 'Con citas textuales de los vecinos'],
    ['Acción', 'Con estado y seguimiento'],
    ['Respuesta', 'A quienes participaron'],
  ];
  return (
    <div style={{ marginTop: 44 }}>
      {pasos.map(([t, d], i) => (
        <React.Fragment key={t}>
          <CajaF acento={i === 4} alto={112}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span style={{ fontWeight: 900, fontSize: 40 }}>{t}</span>
              <span style={{ fontWeight: 500, fontSize: 27, opacity: 0.8 }}>{d}</span>
            </div>
          </CajaF>
          {i < 4 ? (
            <svg width={936} height={42}>
              <path d="M468 4 L468 34 M468 36 l-10 -12 M468 36 l10 -12" stroke="rgba(255,255,255,0.6)" strokeWidth={4} fill="none" strokeLinecap="round" />
            </svg>
          ) : null}
        </React.Fragment>
      ))}
    </div>
  );
};

const CitasHallazgo: React.FC = () => {
  const citas = ['«De noche la plaza queda muy oscura»', '«Faltan luces en el sendero»', '«Los faroles están quemados»', '«No se ve nada después de las 8»'];
  return (
    <div style={{ position: 'relative', marginTop: 50, height: 640 }}>
      {citas.map((c, i) => (
        <div
          key={c}
          style={{
            position: 'absolute',
            left: (i % 2) * 40,
            top: i * 92,
            padding: '14px 24px',
            borderRadius: 18,
            background: 'rgba(255,255,255,0.1)',
            border: '2px solid rgba(255,255,255,0.3)',
            fontStyle: 'italic',
            fontWeight: 500,
            fontSize: 28,
            color: 'rgba(255,255,255,0.85)',
            transform: `rotate(${[-1.5, 1, -0.5, 1.5][i]}deg)`,
          }}
        >
          {c}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 520, top: 330, width: 416, padding: 28, borderRadius: 24, background: C.blanco, color: '#021B4E' }}>
        <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: 3, color: '#0A3D91' }}>HALLAZGO · ILUMINACIÓN</div>
        <div style={{ fontWeight: 800, fontSize: 32, lineHeight: 1.22, marginTop: 10 }}>Los vecinos señalan que la plaza queda oscura de noche.</div>
        <div style={{ fontWeight: 600, fontSize: 22, marginTop: 10, opacity: 0.7 }}>Con las citas que lo respaldan</div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 600, fontWeight: 600, fontSize: 22, color: 'rgba(255,255,255,0.55)' }}>Ejemplo ilustrativo</div>
    </div>
  );
};

export const DIGITALIZAR: Pieza[] = [
  {
    fondo: 'noche',
    foto: 'feed/plaza.jpg',
    carrusel: true,
    ceja: 'ANÁLISIS',
    titulo: <>Digitalizar trámites <R>no es modernizar el Estado.</R></>,
    tam: 104,
    texto: 'Un municipio moderno se mide por cómo escucha y qué hace con lo que oye.',
    arriba: 620,
  },
  { fondo: 'navy', carrusel: true, ceja: 'EL MODELO DE SIEMPRE', titulo: <>Todo en línea. <R>Y nadie escucha.</R></>, tam: 92, arriba: 190, extra: <DiagramaCaja />, contador: '2 / 7' },
  { fondo: 'claro', carrusel: true, ceja: '¿QUÉ PROPONEMOS?', titulo: <>Escuchar <R>todo el año.</R></>, tam: 100, arriba: 190, extra: <TablaHoy />, contador: '3 / 7' },
  { fondo: 'noche', carrusel: true, ceja: 'CÓMO FUNCIONA', titulo: <>Del aporte <R>a la respuesta.</R></>, tam: 96, arriba: 190, extra: <Flujo />, contador: '4 / 7' },
  { fondo: 'navy', carrusel: true, ceja: '¿PARA QUÉ SIRVE?', titulo: <>Una opinión es una anécdota. <R>Cien opiniones con citas son evidencia.</R></>, tam: 70, arriba: 190, extra: <CitasHallazgo />, contador: '5 / 7' },
  {
    fondo: 'claro',
    carrusel: true,
    ceja: 'CONCLUSIÓN',
    titulo: <>Un municipio moderno no es el que más digitaliza. Es el que <R>mejor responde.</R></>,
    tam: 92,
    arriba: 260,
    recorrido: 3,
    contador: '6 / 7',
  },
  {
    fondo: 'navy',
    carrusel: true,
    ceja: 'PARA MUNICIPIOS',
    titulo: <>¿Trabajas en un municipio? <R>Prueba la demo.</R></>,
    tam: 96,
    arriba: 300,
    texto: 'Un municipio de demostración con datos de prueba, para recorrer Citixen Escucha de punta a punta.',
    extra: (
      <div style={{ marginTop: 50 }}>
        <span style={{ padding: '20px 40px', borderRadius: 999, background: C.coral, color: '#021B4E', fontWeight: 800, fontSize: 40 }}>panel.citixen.app/demo</span>
      </div>
    ),
    recorrido: 3,
    contador: '7 / 7',
  },
];

export const CarruselDigitalizarFeed: React.FC = () => {
  const f = useCurrentFrame();
  return <Publicacion p={DIGITALIZAR[Math.min(f, DIGITALIZAR.length - 1)]} />;
};

// ───────── Carrusel «Digitalizar trámites…» v2 (9-dic): Pablo vio el contenido confuso y vacío.
// Una idea fuerte por lámina, con un párrafo que la explique; portada, conclusión y cierre se mantienen.

const AntesAhora: React.FC = () => {
  const filas: [string, string, boolean][] = [
    ['ANTES', 'Una fila de 40 minutos para dejar un reclamo.', false],
    ['AHORA', 'Un formulario en línea de 2 minutos.', false],
    ['LO QUE NO CAMBIÓ', 'Nadie sabe qué piensa el barrio, ni qué pasó con el reclamo.', true],
  ];
  return (
    <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {filas.map(([e, t, a]) => (
        <div key={e} style={{ padding: '24px 30px', borderRadius: 24, border: `3px solid ${a ? C.celeste : 'rgba(255,255,255,0.35)'}`, background: a ? 'rgba(60,158,206,0.22)' : 'rgba(255,255,255,0.06)' }}>
          <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 4, color: C.celeste }}>{e}</div>
          <div style={{ fontWeight: a ? 800 : 600, fontSize: 34, lineHeight: 1.25, marginTop: 6 }}>{t}</div>
        </div>
      ))}
    </div>
  );
};

const DosColumnas: React.FC = () => {
  const col = (titulo: string, items: string[], acento: boolean) => (
    <div style={{ flex: 1, padding: '40px 30px 46px', borderRadius: 26, border: `3px solid ${acento ? '#0A3D91' : 'rgba(2,27,78,0.3)'}`, background: acento ? '#0A3D91' : 'rgba(255,255,255,0.6)', color: acento ? '#fff' : '#021B4E' }}>
      <div style={{ fontWeight: 900, fontSize: 32, letterSpacing: 3, color: acento ? C.celeste : '#0A3D91' }}>{titulo}</div>
      {items.map((t) => (
        <div key={t} style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25, marginTop: 34, paddingLeft: 28, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 0, top: 18, width: 13, height: 13, borderRadius: 7, background: acento ? C.celeste : '#0A3D91' }} />
          {t}
        </div>
      ))}
    </div>
  );
  return (
    <div style={{ marginTop: 56, display: 'flex', gap: 24 }}>
      {col('DIGITALIZAR', ['Pedir turno en línea', 'Reclamar por formulario', 'Pagar con QR'], false)}
      {col('MODERNIZAR', ['Saber qué pide cada barrio', 'Decidir con evidencia', 'Contar qué se hizo y por qué'], true)}
    </div>
  );
};

const ReclamoPerdido: React.FC = () => (
  <div style={{ marginTop: 50 }}>
    <div style={{ display: 'inline-block', padding: '26px 32px', borderRadius: 24, background: '#fff', color: '#021B4E', boxShadow: '0 20px 50px rgba(0,0,0,0.35)' }}>
      <div style={{ fontWeight: 800, fontSize: 22, letterSpacing: 3, color: '#0A3D91' }}>RECLAMO N.º 48213</div>
      <div style={{ fontWeight: 800, fontSize: 40, marginTop: 8 }}>«La plaza está oscura de noche»</div>
      <div style={{ fontWeight: 700, fontSize: 26, marginTop: 10, color: '#2e7d4f' }}>✓ Recibido</div>
    </div>
    <div style={{ fontWeight: 700, fontSize: 38, marginTop: 26, opacity: 0.85 }}>…y nunca más supo nada.</div>
    <div style={{ marginTop: 50, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {['Web', 'WhatsApp', 'Correo', 'Redes', 'Mostrador'].map((c) => (
        <span key={c} style={{ padding: '12px 24px', borderRadius: 999, border: '3px solid rgba(255,255,255,0.35)', fontWeight: 700, fontSize: 32 }}>{c}</span>
      ))}
    </div>
    <div style={{ fontWeight: 800, fontSize: 42, lineHeight: 1.25, marginTop: 30 }}>
      Cien vecinos dicen lo mismo por cinco canales. <span style={{ color: C.celeste }}>Nadie ve que es el mismo problema.</span>
    </div>
  </div>
);

const TresCosas: React.FC = () => {
  const filas: [0 | 1 | 2, string, string][] = [
    [0, 'Escucha', 'Todo el año, donde pasa la vida del barrio. No una encuesta cada tanto.'],
    [1, 'Entiende', 'Junta lo que se repite y lo respalda con las palabras de la gente.'],
    [2, 'Responde', 'Cuenta qué se hace, qué no y por qué. Aunque la respuesta sea «todavía no».'],
  ];
  return (
    <div style={{ marginTop: 70, display: 'flex', flexDirection: 'column', gap: 52 }}>
      {filas.map(([i, t, d]) => (
        <div key={t} style={{ display: 'flex', gap: 30, alignItems: 'flex-start' }}>
          <div style={{ flexShrink: 0, width: 104, height: 104, borderRadius: 52, background: C.celeste, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconoPaso tipo={i} color="#021B4E" />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: -1.5 }}>{t}</div>
            <div style={{ fontWeight: 500, fontSize: 36, lineHeight: 1.3, marginTop: 8, opacity: 0.85 }}>{d}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const CierreDemo: React.FC = () => (
  <div style={{ marginTop: 70, paddingTop: 50, borderTop: '3px solid rgba(2,27,78,0.25)' }}>
    <div style={{ fontWeight: 800, fontSize: 28, letterSpacing: 5, color: '#0A3D91' }}>¿TRABAJAS EN UN MUNICIPIO?</div>
    <div style={{ fontWeight: 600, fontSize: 36, lineHeight: 1.3, marginTop: 16, color: 'rgba(2,27,78,0.8)' }}>
      Recorre Citixen Escucha en un municipio de demostración con datos de prueba.
    </div>
    <div style={{ marginTop: 40 }}>
      <span style={{ padding: '20px 40px', borderRadius: 999, background: C.coral, color: '#021B4E', fontWeight: 800, fontSize: 42 }}>panel.citixen.app/demo</span>
    </div>
  </div>
);

// 5 láminas (Pablo pidió menos, 9-dic): portada, diferencia, ejemplo, propuesta y conclusión con la demo.
export const DIGITALIZAR2: Pieza[] = [
  DIGITALIZAR[0],
  { fondo: 'claro', carrusel: true, ceja: 'LA DIFERENCIA', titulo: <>Digitalizar es hacer lo mismo, más rápido. <R>Modernizar es hacer algo distinto.</R></>, tam: 80, arriba: 200, extra: <DosColumnas />, contador: '2 / 5' },
  { fondo: 'noche', carrusel: true, ceja: 'UN EJEMPLO', titulo: <>El reclamo entra digital… <R>y se pierde igual.</R></>, tam: 92, arriba: 200, extra: <ReclamoPerdido />, contador: '3 / 5' },
  { fondo: 'navy', carrusel: true, ceja: 'LA PROPUESTA', titulo: <>Un Estado moderno <R>hace tres cosas.</R></>, tam: 100, arriba: 200, extra: <TresCosas />, contador: '4 / 5' },
  {
    fondo: 'claro',
    carrusel: true,
    ceja: 'CONCLUSIÓN',
    titulo: <>Un municipio moderno no es el que más digitaliza. Es el que <R>mejor responde.</R></>,
    tam: 84,
    arriba: 200,
    extra: <CierreDemo />,
    contador: '5 / 5',
  },
];

export const CarruselDigitalizar2: React.FC = () => {
  const f = useCurrentFrame();
  return <Publicacion p={DIGITALIZAR2[Math.min(f, DIGITALIZAR2.length - 1)]} />;
};

// ───────── v3 (9-dic): Pablo: «muy de cajas, mucho texto, la idea no convence». Editorial: fotos desaturadas,
// una frase por lámina, sin recuadros. Arco: la fila desapareció → el reclamo llega y no pasa nada → qué es modernizar.
const DESATURAR = 'grayscale(0.75) contrast(1.05) brightness(0.9)';
export const DIGITALIZAR3: Pieza[] = [
  { ...DIGITALIZAR[0], filtroFoto: DESATURAR },
  {
    fondo: 'noche',
    foto: 'feed/sala-espera.jpg',
    filtroFoto: DESATURAR,
    carrusel: true,
    titulo: <>La fila <R>desapareció.</R></>,
    tam: 128,
    texto: 'Hoy el trámite se hace desde el teléfono. Bien.',
    arriba: 860,
    contador: '2 / 5',
  },
  {
    fondo: 'noche',
    foto: 'feed/mujer-celular.jpg',
    filtroFoto: DESATURAR,
    focoFoto: 'center 30%',
    carrusel: true,
    titulo: <>El reclamo llegó. <R>¿Y después?</R></>,
    tam: 112,
    texto: '«Recibido. Número 48213.» Y nunca más supo nada.',
    arriba: 800,
    contador: '3 / 5',
  },
  {
    fondo: 'navy',
    carrusel: true,
    titulo: <>Modernizar no es cambiar el papel por una pantalla. Es <R>escuchar, entender y responder.</R></>,
    tam: 86,
    arriba: 230,
    recorrido: 3,
    contador: '4 / 5',
  },
  {
    fondo: 'claro',
    carrusel: true,
    titulo: <>Un municipio moderno no es el que más digitaliza. Es el que <R>mejor responde.</R></>,
    tam: 96,
    arriba: 400,
    extra: (
      <div style={{ marginTop: 90, fontWeight: 700, fontSize: 34, color: 'rgba(2,27,78,0.75)' }}>
        Pruébalo con datos de prueba: <span style={{ color: '#021B4E', fontWeight: 900, borderBottom: `5px solid ${C.coral}` }}>panel.citixen.app/demo</span>
      </div>
    ),
    contador: '5 / 5',
  },
];

export const CarruselDigitalizar3: React.FC = () => {
  const f = useCurrentFrame();
  return <Publicacion p={DIGITALIZAR3[Math.min(f, DIGITALIZAR3.length - 1)]} />;
};
