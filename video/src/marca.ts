import { loadFont } from '@remotion/google-fonts/Inter';

export const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800', '900'],
  subsets: ['latin', 'latin-ext'],
});

export const C = {
  navy: '#021B4E',
  navyMedio: '#032C7A',
  azul: '#0A3D91',
  celeste: '#3c9ece',
  coral: '#f7794e',
  tinta: '#020202',
  claro: '#e7ecf0',
  blanco: '#ffffff',
};

export const FPS = 30;
export const ANCHO = 1080;
export const ALTO = 1920;

// Zona segura de Instagram: arriba ~220 px (encabezado), abajo ~380 px (texto y botones), derecha ~140 px (íconos).
export const SEGURA = { arriba: 220, abajo: 380, izquierda: 80, derecha: 140 };
