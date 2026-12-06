import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from './marca';
import { Acento, Lamina } from './Editorial';
import { LogoCitixen } from './logo';

// Guía «De la encuesta a la escucha continua» (índice aprobado por Pablo el 6-dic; texto para su revisión).
// Páginas 1080×1350 (se leen bien en el celular). Solo afirma capacidades de verificado/capacidades.md.

const SUAVE = 'rgba(255,255,255,0.78)';

const Puntos: React.FC<{ items: [string, string][]; top: number; tam?: number }> = ({ items, top, tam = 34 }) => (
  <div style={{ position: 'absolute', left: 72, right: 72, top }}>
    {items.map(([t, d], i) => (
      <div key={t} style={{ display: 'flex', marginBottom: 34 }}>
        <div
          style={{
            flexShrink: 0,
            width: 58,
            height: 58,
            borderRadius: 29,
            border: `3px solid ${C.celeste}`,
            color: C.celeste,
            fontWeight: 800,
            fontSize: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 28,
          }}
        >
          {i + 1}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: tam, lineHeight: 1.2 }}>{t}</div>
          {d ? <div style={{ fontWeight: 500, fontSize: tam * 0.8, lineHeight: 1.35, color: SUAVE, marginTop: 8 }}>{d}</div> : null}
        </div>
      </div>
    ))}
  </div>
);

const Cierre: React.FC<{ texto: React.ReactNode; top: number }> = ({ texto, top }) => (
  <div style={{ position: 'absolute', left: 72, right: 72, top, paddingTop: 28, borderTop: `3px solid ${C.celeste}`, fontWeight: 700, fontSize: 34, lineHeight: 1.3 }}>{texto}</div>
);

const P = (n: number) => `GUÍA · ${n} / 9`;

const P1: React.FC = () => (
  <Lamina
    etiqueta="GUÍA PARA MUNICIPIOS"
    foto="feed/plaza.jpg"
    titulo={<>De la encuesta a la <Acento>escucha continua.</Acento></>}
    tam={110}
    arriba={520}
    bajada="Cómo pasar de preguntar una vez a escuchar, entender y responder todo el año."
  />
);

const P2: React.FC = () => (
  <Lamina etiqueta={P(2)} titulo={<>Por qué una encuesta al año <Acento>no alcanza.</Acento></>} tam={76} arriba={160}>
    <Puntos
      top={420}
      items={[
        ['Llega tarde.', 'Lo que pasa en la plaza en marzo se pregunta en octubre, cuando ya es otra cosa.'],
        ['Pregunta lo que el municipio cree importante.', 'No siempre lo que la gente quiere decir.'],
        ['Termina en un informe.', 'Y los vecinos casi nunca saben qué se hizo con lo que respondieron.'],
      ]}
    />
    <Cierre top={1090} texto={<>El problema no es preguntar. Es <Acento>dejar de escuchar</Acento> después.</>} />
  </Lamina>
);

const P3: React.FC = () => (
  <Lamina etiqueta={P(3)} titulo={<>Tres señales de que un municipio <Acento>no está escuchando.</Acento></>} tam={76} arriba={160}>
    <Puntos
      top={420}
      items={[
        ['Los reclamos llegan por mil canales y nadie los junta.', 'WhatsApp, correo, papel, redes: cada uno por su lado.'],
        ['Se pregunta una vez y nunca se cuenta qué se hizo.', 'La gente deja de responder cuando siente que no sirve.'],
        ['Las decisiones se explican con opiniones.', 'No con lo que dijeron los vecinos.'],
      ]}
    />
    <Cierre top={1110} texto="Si reconoces dos o más, esta guía es para tu equipo." />
  </Lamina>
);

const P4: React.FC = () => (
  <Lamina etiqueta={P(4)} titulo={<>Escuchar, entender, <Acento>responder.</Acento></>} tam={84} arriba={160}>
    <Puntos
      top={380}
      tam={36}
      items={[
        ['Escuchar', 'Abrir canales permanentes donde pasa la vida del barrio, y que participar sea fácil: sin trámites ni cuentas.'],
        ['Entender', 'Ordenar lo que llega en temas, ver acuerdos y desacuerdos, y respaldar cada conclusión con citas de lo que dijo la gente.'],
        ['Responder', 'Decidir qué se hace, registrarlo y contarlo: qué sí, qué no y por qué.'],
      ]}
    />
    <Cierre top={1130} texto={<>Los tres pasos importan. <Acento>Sin respuesta, escuchar es solo preguntar.</Acento></>} />
  </Lamina>
);

const P5: React.FC = () => (
  <Lamina etiqueta={P(5)} titulo={<>Cómo elegir los <Acento>primeros Lugares.</Acento></>} tam={84} arriba={160}>
    <Puntos
      top={380}
      tam={32}
      items={[
        ['Empieza por pocos.', 'Tres a cinco Lugares alcanzan para aprender.'],
        ['Elige donde ya hay conversación.', 'Una plaza, un centro vecinal, una calle con reclamos repetidos.'],
        ['Que cada Lugar tenga quien responda.', 'Si nadie puede actuar, mejor esperar.'],
        ['No solo el centro.', 'Suma barrios distintos para escuchar voces distintas.'],
        ['Pon el QR donde la gente se detiene.', 'Paradas, bancos, entradas: donde hay un minuto para opinar.'],
      ]}
    />
  </Lamina>
);

const P6: React.FC = () => (
  <Lamina etiqueta={P(6)} titulo={<>Cómo responderles <Acento>a los vecinos.</Acento></>} tam={84} arriba={160}>
    <div style={{ position: 'absolute', left: 72, top: 390, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: SUAVE }}>UNA BUENA RESPUESTA TIENE CUATRO PARTES</div>
    <Puntos
      top={460}
      tam={34}
      items={[
        ['Lo que escuchamos', 'Con algunas citas, para que cada uno se reconozca.'],
        ['Lo que vamos a hacer', 'Y cuándo, si se puede comprometer una fecha.'],
        ['Lo que no vamos a hacer, y por qué', 'Un «no» explicado genera más confianza que el silencio.'],
        ['Cómo seguir el avance', 'Dónde ver en qué estado está cada acción.'],
      ]}
    />
    <Cierre top={1170} texto={<>Responde aunque la respuesta sea <Acento>«todavía no».</Acento></>} />
  </Lamina>
);

const P7: React.FC = () => (
  <Lamina etiqueta={P(7)} titulo={<>Privacidad y <Acento>uso responsable de la IA.</Acento></>} tam={76} arriba={160}>
    <Puntos
      top={400}
      tam={30}
      items={[
        ['No pidas datos que no necesitas.', 'Para opinar sobre una plaza no hace falta nombre ni teléfono.'],
        ['Protege los datos personales antes de analizar.', 'Nombres y datos que alguien escriba por error no deberían llegar a ninguna herramienta.'],
        ['Deja los temas sensibles fuera de la IA externa.', 'Salud, menores y denuncias requieren otro tratamiento.'],
        ['No muestres cifras de grupos muy pequeños.', 'Con pocos aportes, alguien puede ser reconocido.'],
        ['Citixen propone; las personas deciden.', 'Toda conclusión pasa por la revisión de tu equipo.'],
      ]}
    />
  </Lamina>
);

const P8: React.FC = () => (
  <Lamina etiqueta={P(8)} titulo={<>Cómo empezar con <Acento>Citixen Escucha.</Acento></>} tam={80} arriba={160}>
    <Puntos
      top={390}
      tam={31}
      items={[
        ['Registra tu municipio gratis', 'En panel.citixen.app: dos pasos y un código por correo. Sin vencimiento.'],
        ['Verifícalo con tu correo institucional', 'Con .gob, .gov, .gub o .gouv queda verificado de forma automática.'],
        ['Crea tus Lugares', 'Cada uno con su QR para descargar. El plan gratuito incluye hasta 5.'],
        ['Los vecinos opinan sin crear cuenta', 'Escanean el QR y dejan su aporte.'],
        ['Entiende y responde', 'Citixen propone temas y tu equipo los confirma; cada hallazgo, con citas. Registras acciones y respondes.'],
      ]}
    />
  </Lamina>
);

const P9: React.FC = () => (
  <Lamina etiqueta={P(9)} arriba={240}>
    <div style={{ position: 'absolute', left: 72, right: 72, top: 240 }}>
      <div style={{ fontWeight: 400, fontSize: 76, lineHeight: 1.12, letterSpacing: -2 }}>
        Un municipio moderno <u style={{ textDecorationThickness: 4, textUnderlineOffset: 10 }}>no</u> es el que más digitaliza.
      </div>
      <div style={{ fontWeight: 800, fontSize: 86, lineHeight: 1.1, letterSpacing: -3, marginTop: 26 }}>
        Es el que <Acento>mejor responde.</Acento>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 72, right: 72, top: 820, padding: 40, border: '2px solid rgba(255,255,255,0.25)', background: 'rgba(5,11,26,0.6)' }}>
      <div style={{ fontWeight: 600, fontSize: 24, letterSpacing: 4, color: SUAVE }}>PRUEBA LA DEMO</div>
      <div style={{ fontWeight: 800, fontSize: 46, marginTop: 10 }}>panel.citixen.app/demo</div>
      <div style={{ fontWeight: 500, fontSize: 26, marginTop: 8, color: SUAVE }}>Un municipio de demostración con datos de prueba.</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 36 }}>
        <LogoCitixen alto={54} />
        <div style={{ fontWeight: 700, fontSize: 28, color: SUAVE }}>citixen.app · @citixen.app</div>
      </div>
    </div>
  </Lamina>
);

export const PAGINAS_GUIA = [P1, P2, P3, P4, P5, P6, P7, P8, P9];
export const GuiaEscucha: React.FC = () => {
  const f = useCurrentFrame();
  const Pg = PAGINAS_GUIA[Math.min(f, PAGINAS_GUIA.length - 1)];
  return <Pg />;
};
