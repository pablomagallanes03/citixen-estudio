# Citixen Estudio

Plantilla de video de Citixen (Remotion) y render automático en GitHub Actions para los Reels de @citixen.app.

- `video/src/`: composiciones (una por pieza: R01, R02…) y componentes de marca.
- `video/public/<pieza>/`: guion, locución y tiempos. Las tomas y la música se descargan al renderizar (`video/fuentes.json`).
- `config/musica.json`: biblioteca de música de Pixabay Music (solo pistas sin Content ID).
- Render: Actions → «Render de pieza» → pieza y composición. El video queda como artefacto.
- Vista previa local: `cd video && npx remotion studio`.

Las tomas y la música provienen de Pixabay (Licencia de contenido de Pixabay). Remotion se usa bajo su licencia gratuita para equipos pequeños.
