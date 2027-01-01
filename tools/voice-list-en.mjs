/* Какие английские слова озвучивать: сначала слова из файла first.json (из её папок), потом уровни A1–B2,
   потом самые частые слова из песен, потом всё остальное; без целых предложений и без слов без украинского перевода.
   node tools/voice-list-en.mjs <папка для списков> [first.json] → <папка>/part1.json, part2.json … по 5000 слов */
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; const require = createRequire(import.meta.url);
globalThis.window = globalThis; globalThis.document = {getElementById: () => null, querySelector: () => null};
const js = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'js');
['en-def', 'en-forms', 'en-words-everything', 'en-merge', 'en-levels', 'en-freq'].forEach(f => require(path.join(js, f + '.js')));
const out = process.argv[2], mine = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : [];
const by = new Map(window.EW.map(w => [w.en, w]));
const fits = w => w && w.uk && !/[.!?…]["”]?$/.test(w.en) && w.en.split(/\s+/).length < 6;
const keys = mine.filter(k => by.get(k)?.uk);
for (const lv of ['A1', 'A2', 'B1', 'B2']) keys.push(...window.EW.filter(w => window.LEVELS[w.en] === lv && fits(w)).map(w => w.en));
keys.push(...window.EW.filter(w => window.FREQ[w.en] && fits(w)).sort((a, b) => window.FREQ[b.en] - window.FREQ[a.en]).map(w => w.en));
/* дальше всё остальное: C1, C2, потом слова без уровня */
for (const lv of ['C1', 'C2', undefined]) keys.push(...window.EW.filter(w => window.LEVELS[w.en] === lv && fits(w)).map(w => w.en));
const uniq = [...new Set(keys)];
fs.mkdirSync(out, {recursive: true});
for (let i = 0; i * 5000 < uniq.length; i++) fs.writeFileSync(path.join(out, `part${i + 1}.json`), JSON.stringify(uniq.slice(i * 5000, (i + 1) * 5000)));
console.log('к озвучке', uniq.length, '· из папок', mine.filter(k => by.get(k)?.uk).length, '· частей', Math.ceil(uniq.length / 5000));
