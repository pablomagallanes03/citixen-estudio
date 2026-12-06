"""Genera la locución de una pieza: python3 scripts/voz.py r03 <alias-de-voz> [tomas]

Lee video/public/<pieza>/lineas.json (una frase por elemento; puede llevar etiquetas de Fish Audio entre
corchetes) y deja vo<i>.wav + tiempos.json. Por cada frase pide varias tomas y elige:
  - preguntas (terminan en «?»): la que más sube el tono al final;
  - afirmaciones: la que no sube al final y tiene la duración más cercana a la mediana.
Toda toma elegida se transcribe y se compara con el texto: si no coincide, se descarta.
"""
import difflib, json, os, re, subprocess, sys, urllib.request
import numpy as np

pieza, alias = sys.argv[1], sys.argv[2]
TOMAS = int(sys.argv[3]) if len(sys.argv) > 3 else 4
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = f'{RAIZ}/video/public/{pieza}'
TMP = f'{DIR}/.tomas'
os.makedirs(TMP, exist_ok=True)
KEY = os.environ['FISH_AUDIO_API_KEY']
voces = json.load(open(f'{RAIZ}/config/voces.json'))['voces']
VOZ = next(v['id'] for v in voces if v['alias'] == alias)


def tts(texto, destino):
    body = json.dumps({'text': texto, 'format': 'wav', 'normalize': True, 'reference_id': VOZ}).encode()
    req = urllib.request.Request('https://api.fish.audio/v1/tts', data=body, headers={
        'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'model': 's2-pro'})
    open(destino, 'wb').write(urllib.request.urlopen(req, timeout=180).read())


def asr(ruta):
    out = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.fish.audio/v1/asr', '-H', 'Authorization: Bearer ' + KEY,
                          '-F', f'audio=@{ruta}', '--form-string', 'language=es', '--form-string', 'ignore_timestamps=false'],
                         capture_output=True, text=True).stdout
    return json.loads(out)


def muestras(ruta, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def subida(ruta):
    x = muestras(ruta); sr = 16000; hop, win = 160, 640; f0 = []
    rms = np.sqrt(np.mean(x ** 2))
    for i in range(0, len(x) - win, hop):
        fr = x[i:i + win] * np.hanning(win)
        if np.sqrt(np.mean(fr ** 2)) < rms * 0.5: f0.append(np.nan); continue
        ac = np.correlate(fr, fr, 'full')[win - 1:]
        lo, hi = sr // 400, sr // 70
        lag = lo + np.argmax(ac[lo:hi])
        f0.append(sr / lag if ac[lag] > 0.45 * ac[0] else np.nan)
    f0 = np.array(f0); v = np.where(~np.isnan(f0))[0]
    if len(v) < 10: return 1.0
    return float(np.nanpercentile(f0[v[-int(len(v) * 0.12):]], 80) / np.nanmedian(f0))


def duracion(ruta):
    return len(muestras(ruta)) / 16000


def normal(t):
    t = re.sub(r'\[[^\]]*\]', '', t).lower()
    t = t.replace('1%', 'uno por ciento').replace('%', ' por ciento')
    return re.sub(r'[^a-záéíóúñü0-9 ]', ' ', t).split()


lineas = json.load(open(f'{DIR}/lineas.json'))
tiempos = []
for i, texto in enumerate(lineas):
    limpio = re.sub(r'\[[^\]]*\]\s*', '', texto).strip()
    pregunta = limpio.endswith('?')
    n = TOMAS + (2 if pregunta else 0)
    cand = []
    for k in range(n):
        r = f'{TMP}/l{i}-{k}.wav'
        tts(texto, r)
        cand.append({'ruta': r, 'sube': subida(r), 'dur': duracion(r)})
    med = float(np.median([c['dur'] for c in cand]))
    if pregunta:
        cand.sort(key=lambda c: -c['sube'])
    else:
        cand.sort(key=lambda c: (c['sube'] > 1.15, abs(c['dur'] - med)))
    elegida = None
    for c in cand:
        a = asr(c['ruta'])
        parecido = difflib.SequenceMatcher(None, normal(limpio), normal(a['text'])).ratio()
        if parecido >= 0.85:
            elegida, trans = c, a
            break
        print(f'  descartada l{i}: «{a["text"]}» ({parecido:.2f})')
    if not elegida:
        sys.exit(f'Ninguna toma de la frase {i} coincide con el texto.')
    dst = f'{DIR}/vo{i}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', elegida['ruta'], '-ac', '1', '-ar', '44100', dst], check=True)
    tiempos.append({'texto': limpio, 'duracion': round(duracion(dst), 3),
                    'palabras': [{'w': s['text'], 's': round(s['start'], 3), 'e': round(s['end'], 3)} for s in trans['segments']]})
    print(f'{i} {"?" if pregunta else "."} subida x{elegida["sube"]:.2f} {elegida["dur"]:.1f}s «{trans["text"]}»', flush=True)

json.dump(tiempos, open(f'{DIR}/tiempos.json', 'w'), ensure_ascii=False, indent=1)
