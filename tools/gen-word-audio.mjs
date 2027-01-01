/* Озвучка слов: один mp3 на слово = немецкое (с артиклем) или английское слово + главный перевод по-украински; в каталоге длина каждой части,
   поэтому плеер играет их по отдельности. Файлы лежат ВНЕ этого репозитория: ../jane-school-audio/
   Запуск:  node tools/gen-word-audio.mjs de tools/voice-test-20.json   (JSON: список слов). Нужны ~/voices/speak и ffmpeg. */
import fs from 'fs'; import path from 'path'; import os from 'os'; import crypto from 'crypto'; import {execFileSync} from 'child_process';
import {createRequire} from 'module'; const require = createRequire(import.meta.url);
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), SPEAK = path.join(os.homedir(), 'voices/speak');
const L = process.argv[2], CACHE = path.join(os.homedir(), 'Library/Caches/jane-voice/wav-cache');
if (L !== 'de' && L !== 'en') throw new Error('первый аргумент: de или en');
const RATE = 24000, KBPS = 48, SPEED = 0.85, VOICE = {de: 'victoria', en: 'af_heart', ua: 'holos-26'};
/* постоянный битрейт без заголовков: такие файлы можно склеивать байт к байту прямо в браузере */
const MP3 = ['-ac', '1', '-ar', String(RATE), '-c:a', 'libmp3lame', '-b:a', KBPS + 'k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3'];
const hash = (s, n = 16) => crypto.createHash('sha1').update(s).digest('hex').slice(0, n);

globalThis.window = globalThis; globalThis.document = {getElementById: () => null, querySelector: () => null};
const load = f => { const p = path.join(ROOT, 'js', f + '.js'); if (fs.existsSync(p)) require(p); };
(L === 'de' ? ['de-emoji', 'de-def', 'de-words-all', 'de-forms', 'de-verbs', 'de-notes', 'leb-words', 'dict-merge'] : ['en-def', 'en-forms', 'en-words-everything', 'en-merge']).forEach(load);
const W = L === 'de' ? window.DW : window.EW;

const SHORT = [['Akk', 'Akkusativ'], ['Dat', 'Dativ'], ['Gen', 'Genitiv'], ['Nom', 'Nominativ'], ['Pl', 'Plural'], ['Sg', 'Singular'], ['ugs', 'umgangssprachlich'], ['usw', 'und so weiter'], ['bzw', 'beziehungsweise'],
  ['jmdn', 'jemanden'], ['jmdm', 'jemandem'], ['jmd', 'jemand'], ['jdn', 'jemanden'], ['jdm', 'jemandem'], ['jds', 'jemandes'], ['etw', 'etwas'], ['sth', 'something'], ['sb', 'somebody']];
function say(s) {
  s = String(s || '').replace(/z\. ?B\./g, 'zum Beispiel').replace(/\+ ?A(?!\p{L})/gu, 'plus Akkusativ').replace(/\+ ?D(?!\p{L})/gu, 'plus Dativ');
  for (const [a, b] of SHORT) s = s.replace(new RegExp('(?<!\\p{L})' + a + '(\\.|(?!\\p{L}))', 'gu'), b);
  return s.replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/[()«»„“"]/g, ' ').replace(/ \+ /g, ' plus ').replace(/\s*[·\/|;→]\s*/g, ', ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
}
/* [немецкое слово, первый (главный) перевод] */
function segments(w) {
  /* в английском словаре украинский перевод в поле uk (ru там русский, его не берём), в немецком в поле ru */
  const word = say(L === 'de' ? w.de.split(/, (?=[-¨–])/)[0] : w.en), tr = String((L === 'de' ? w.ru : w.uk) || '').replace(/\([^)]*\)/g, ' ');
  const main = say(tr.split(word.split(' ').length > 3 ? /;/ : /[,;\/]/)[0]);
  return [word, main === '—' ? '' : main];
}

const keys = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')), by = new Map(W.map(w => [w[L], w]));
const unknown = keys.filter(k => !by.has(k)); if (unknown.length) console.log('нет таких слов:', unknown.join(' | '));
const OUT = path.join(ROOT, '..', 'jane-school-audio'), catalogue = path.join(OUT, `voice-words-${L}.js`);
let done = {}; if (fs.existsSync(catalogue)) { require(catalogue); done = window.VOICE_WORDS || {}; }
fs.mkdirSync(path.join(OUT, L), {recursive: true}); fs.mkdirSync(CACHE, {recursive: true});

const todo = [];
for (const k of keys.filter(k => by.has(k))) {
  const seg = segments(by.get(k)); if (!seg[0] || !seg[1]) { console.log('нет перевода:', k); continue; }
  const file = hash(JSON.stringify([SPEED, VOICE[L], VOICE.ua, seg]));
  if (!done[k] || done[k][0] !== file || !fs.existsSync(path.join(OUT, L, file + '.mp3'))) todo.push({k, seg, file});
}
console.log('слов', keys.length, '· записать', todo.length);

const t0 = Date.now(), LANG = [L, 'ua'], clip = (lang, text) => path.join(CACHE, hash(JSON.stringify([VOICE[lang], SPEED, text])) + '.mp3');
LANG.forEach((lang, n) => {
  const jobs = {};
  todo.forEach(t => { const x = t.seg[n]; if (!fs.existsSync(clip(lang, x))) jobs[path.basename(clip(lang, x), '.mp3')] = x; });
  if (!Object.keys(jobs).length) return;
  const f = path.join(CACHE, lang + '-todo.json'); fs.writeFileSync(f, JSON.stringify(jobs));
  execFileSync(SPEAK, [lang, '--jobs', f, CACHE, '--voice', VOICE[lang], '--speed', String(SPEED)], {stdio: ['ignore', 'ignore', 'inherit']});
});

const ff = (args, input) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args], {input, maxBuffer: 1e8});
/* тишину по краям убираем, громкость выравниваем */
function part(file) {
  const b = ff(['-i', file, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', '-ar', String(RATE), '-ac', '1', '-f', 's16le', 'pipe:1']);
  let sum = 0, n = 0, peak = 0; for (let i = 0; i + 1 < b.length; i += 2) { const a = Math.abs(b.readInt16LE(i)) / 32768; peak = Math.max(peak, a); if (a > 0.01) { sum += a * a; n++; } }
  const gain = Math.min(0.155 / Math.sqrt(sum / n || 1), 0.89 / (peak || 1)), out = Buffer.alloc(b.length);
  for (let i = 0; i + 1 < b.length; i += 2) out.writeInt16LE(Math.round(b.readInt16LE(i) * gain), i);
  return ff(['-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0', ...MP3, 'pipe:1'], out);
}
for (const t of todo) try {
  const [first, ua] = LANG.map((l, n) => part(clip(l, t.seg[n])));
  fs.writeFileSync(path.join(OUT, L, t.file + '.mp3'), Buffer.concat([first, ua])); done[t.k] = [t.file, first.length, first.length + ua.length];
} catch (e) { console.log('не получилось:', t.k, String(e.message).slice(0, 80)); }
const silence = path.join(OUT, 'silence.mp3');
if (!fs.existsSync(silence)) ff(['-f', 'lavfi', '-i', `anullsrc=r=${RATE}:cl=mono`, '-t', '0.12', ...MP3, silence]);
/* удаляем только записи, на которые больше не ссылается ни одно слово */
const used = new Set(Object.values(done).map(x => x[0] + '.mp3'));
fs.readdirSync(path.join(OUT, L)).filter(f => !used.has(f)).forEach(f => fs.rmSync(path.join(OUT, L, f)));
fs.writeFileSync(catalogue, `/* Создано tools/gen-word-audio.mjs, не править. слово: [файл, байт части на изучаемом языке, байт всего] */\nwindow.VOICE_BPS=${KBPS * 125};\nwindow.VOICE_WORDS=${JSON.stringify(done)};\n`);
const sizes = Object.values(done).map(x => x[2]), total = sizes.reduce((a, x) => a + x, 0);
console.log('слов', sizes.length, '· всего байт', total, '· среднее', Math.round(total / sizes.length), '· мин', Math.min(...sizes), '· макс', Math.max(...sizes), '· время', Math.round((Date.now() - t0) / 1000), 'с');
