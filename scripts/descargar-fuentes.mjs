// Descarga las tomas y la música de Pixabay de una pieza: node scripts/descargar-fuentes.mjs r01
import fs from 'node:fs';
const pieza = process.argv[2];
const key = process.env.PIXABAY_API_KEY;
if (!key) throw new Error('Falta PIXABAY_API_KEY');
const fuentes = JSON.parse(fs.readFileSync('video/fuentes.json', 'utf8'))[pieza];
const dir = `video/public/${pieza}`;
fs.mkdirSync(dir, { recursive: true });
const creditos = [];
const biblioteca = JSON.parse(fs.readFileSync('config/musica.json', 'utf8')).pistas;
for (const [nombre, id] of Object.entries(fuentes)) {
  if (nombre === 'musica') {
    // Pista de la biblioteca de Pixabay Music (config/musica.json).
    const m = biblioteca[id];
    const buf = Buffer.from(await (await fetch(`https://cdn.pixabay.com/audio/${m.src}`, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://pixabay.com/' } })).arrayBuffer());
    fs.writeFileSync(`${dir}/musica.mp3`, buf);
    creditos.push(`música: Pixabay Music #${m.id} «${m.nombre}» por ${m.autor}`);
    console.log(`música ${id} ${(buf.length / 1e6).toFixed(1)} MB`);
    continue;
  }
  const r = await fetch(`https://pixabay.com/api/videos/?key=${key}&id=${id}`);
  const hit = (await r.json()).hits[0];
  const v = hit.videos.large?.url ? hit.videos.large : hit.videos.medium;
  const buf = Buffer.from(await (await fetch(v.url)).arrayBuffer());
  fs.writeFileSync(`${dir}/${nombre}.mp4`, buf);
  creditos.push(`${nombre}: Pixabay #${id} por ${hit.user}`);
  console.log(`${nombre} ${v.width}x${v.height} ${(buf.length / 1e6).toFixed(1)} MB`);
}
fs.writeFileSync(`${dir}/creditos.txt`, creditos.join('\n') + '\n');
