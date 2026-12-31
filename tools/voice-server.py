#!/usr/bin/env python3
"""Помощник озвучки для словарей: принимает слова со страницы, озвучивает их командой ~/voices/speak
и отдаёт mp3. Работает только на этом компьютере (127.0.0.1). Готовые файлы хранятся в ~/Library/Caches/jane-voice."""
import hashlib, json, os, re, subprocess, sys, tempfile, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8791
SPEAK = os.path.expanduser('~/voices/speak')
CACHE = os.path.expanduser('~/Library/Caches/jane-voice')
VOICES = {'de': ('victoria', 'martin'), 'en': ('af_heart', 'bf_emma', 'am_michael'), 'ua': ('holos-26', 'filatov')}
ALLOWED = re.compile(r'^(null|https?://(localhost|127\.0\.0\.1)(:\d+)?|https://[\w-]+\.github\.io)$', re.I)
LOCK = threading.Lock()  # модель тяжёлая: по одному запуску за раз


def generate(items, speed=1.0):
    """items: [{lang, voice, text}] → имена файлов в том же порядке"""
    names, todo = [], {}
    for it in items:
        lang, voice, text = it['lang'], it['voice'], ' '.join(str(it['text']).split())[:400]
        if voice not in VOICES[lang] or not re.search(r'\w', text):
            names.append(None)
            continue
        name = hashlib.sha1(('%s|%s|%s%s' % (lang, voice, text, '' if speed == 1 else '|%s' % speed)).encode()).hexdigest()[:20]
        names.append(name + '.mp3')
        if not os.path.isfile(os.path.join(CACHE, name + '.mp3')):
            todo.setdefault((lang, voice), {})[name] = text
    for (lang, voice), texts in todo.items():
        with tempfile.TemporaryDirectory() as tmp:
            jobs = os.path.join(tmp, 'jobs.json')
            json.dump(texts, open(jobs, 'w', encoding='utf8'), ensure_ascii=False)
            subprocess.run([SPEAK, lang, '--jobs', jobs, CACHE, '--voice', voice, '--speed', str(speed)], check=True)
    return names


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + list(args), check=True)


def seconds(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True)
    return float(out.stdout)


def track(words, minutes, speed=1.0, pause=2.0):
    """words: [[{lang, voice, text}, …], …] → один сплошной mp3 на minutes минут (слова по кругу).
    Один файл играет и с погасшим экраном, потому что странице не нужно ничего переключать."""
    total, used, parts = minutes * 60, 0.0, []
    with tempfile.TemporaryDirectory() as tmp:
        gap = os.path.join(tmp, 'gap.wav')
        ffmpeg('-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(pause), gap)
        big = os.path.join(tmp, 'big.wav')  # между словами пауза вдвое длиннее
        ffmpeg('-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', str(pause), big)
        wavs, ready = {}, []
        for start in range(0, len(words), 12):  # озвучиваем только столько слов, сколько помещается
            chunk = words[start:start + 12]
            names = generate([i for w in chunk for i in w], speed)
            n = 0
            for w in chunk:
                clips = []
                for name in names[n:n + len(w)]:
                    if name and name not in wavs:
                        wav = os.path.join(tmp, name[:-4] + '.wav')
                        ffmpeg('-i', os.path.join(CACHE, name), '-ar', '24000', '-ac', '1', wav)
                        wavs[name] = (wav, seconds(wav))
                    if name:
                        clips.append(name)
                n += len(w)
                if clips:
                    ready.append(clips)
            if sum(wavs[c][1] + pause for w in ready for c in w) + pause * len(ready) >= total:
                break
        if not ready:
            raise ValueError('нечего озвучивать')
        i = 0
        while used < total:
            for c in ready[i % len(ready)]:
                parts += [wavs[c][0], gap]
                used += wavs[c][1] + pause
            parts.append(big)
            used += pause
            i += 1
        listing = os.path.join(tmp, 'list.txt')
        with open(listing, 'w') as f:
            f.writelines("file '%s'\n" % p for p in parts)
        name = 'track-' + hashlib.sha1(json.dumps([words, minutes, speed, pause], sort_keys=True).encode()).hexdigest()[:20] + '.mp3'
        ffmpeg('-f', 'concat', '-safe', '0', '-i', listing, '-b:a', '64k', os.path.join(CACHE, name))
    return name


class Handler(BaseHTTPRequestHandler):
    def send(self, code, body=b'', ctype='application/json'):
        self.send_response(code)
        origin = self.headers.get('Origin')
        if origin and ALLOWED.match(origin):
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Access-Control-Allow-Headers', 'Content-Type')
            self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def ok_origin(self):
        origin = self.headers.get('Origin')
        return not origin or bool(ALLOWED.match(origin))

    def do_OPTIONS(self):
        self.send(204 if self.ok_origin() else 403)

    def do_GET(self):
        if self.path == '/ping':
            return self.send(200, b'{"ok":true}')
        m = re.match(r'^/track/(track-[0-9a-f]{20}\.mp3)(\?dl=1)?$', self.path)
        path = m and os.path.join(CACHE, m.group(1))
        if not path or not os.path.isfile(path):
            return self.send(404)
        data = open(path, 'rb').read()
        # перемотка: плеер просит кусок файла
        r = re.match(r'bytes=(\d*)-(\d*)$', self.headers.get('Range', ''))
        a, b = 0, len(data) - 1
        if r and (r.group(1) or r.group(2)):
            if r.group(1):
                a, b = int(r.group(1)), min(int(r.group(2) or b), b)
            else:
                a = max(0, len(data) - int(r.group(2)))
        self.send_response(206 if r else 200)
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(b - a + 1))
        if r:
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (a, b, len(data)))
        if m.group(2):
            self.send_header('Content-Disposition', 'attachment; filename="moi-slova.mp3"')
        self.end_headers()
        try:
            self.wfile.write(data[a:b + 1])
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        if self.path != '/track' or not self.ok_origin() or 'application/json' not in self.headers.get('Content-Type', ''):
            return self.send(403)
        try:
            n = int(self.headers.get('Content-Length', 0))
            req = json.loads(self.rfile.read(min(n, 2000000)))
            minutes = min(max(int(req['minutes']), 1), 60)
            with LOCK:
                speed = min(max(float(req.get('speed', 1)), 0.5), 2.0)
                pause = min(max(float(req.get('pause', 2)), 0.5), 6.0)
                name = track([w[:12] for w in req['words'][:600]], minutes, speed, pause)
            self.send(200, json.dumps({'file': name}).encode())
        except Exception as e:
            print('Ошибка:', e, file=sys.stderr)
            self.send(500, json.dumps({'error': str(e)}).encode())

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    if not os.path.isfile(SPEAK):
        sys.exit('Не найдена озвучка: ' + SPEAK)
    os.makedirs(CACHE, exist_ok=True)
    print('Помощник озвучки работает. Не закрывай это окно, пока слушаешь.')
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
