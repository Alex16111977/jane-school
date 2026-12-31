/* Какие немецкие слова озвучивать: уровни из аргумента (по умолчанию A1,A2,B1,B2), без целых предложений,
   стран и народов и специальных медицинских терминов.
   node tools/voice-list-de.mjs <папка для списков> [A1,A2,B1,B2] → <папка>/part1.json, part2.json … по 5000 слов */
import fs from 'fs'; import path from 'path'; import {createRequire} from 'module'; const require = createRequire(import.meta.url);
globalThis.window = globalThis; globalThis.document = {getElementById: () => null, querySelector: () => null};
const js = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'js');
['de-words-all', 'leb-words', 'dict-merge', 'de-levels'].forEach(f => require(path.join(js, f + '.js')));
const out = process.argv[2], levels = (process.argv[3] || 'A1,A2,B1,B2').split(',');
const NATION = /\b(Germany|German|France|French|England|English|Britain|British|Austrian?|Swiss|Switzerland|Italy|Italian|Spain|Spanish|Poland|Polish|Turkey|Turkish|Greece|Greek|China|Chinese|Japan|Japanese|America|American|USA|Europe|European|Asia|Asian|Africa|African|Arab(ic)?|Ukraine|Ukrainian|Dutch|Netherlands|Belgian?|Danish|Denmark|Swedish|Sweden|Norwegian|Norway|Finnish|Finland|Czech|Hungar\w+|Roman(ia|ian)|Bulgarian?|Croatian?|Serbian?|Portug\w+|Indian?|Mexic\w+|Canad\w+|Austral\w+|Brazil\w*|Egypt\w*|Israel\w*|Iran\w*|Iraq\w*|Syrian?|Afghan\w*|Korean?|Vietnam\w*|Thai\w*)\b/;
const MEDIC = /(itis|ose|pathie|pathikus|ämie|tomie|skopie|karzinom|sarkom|ektomie|logie|iatrie|zyt|zyten|enzym|hormon|syndrom|neuron|synapse|arterie|vene|kortex)(e|n|s)?$/i;
const why = {предложения: [], нации: [], медицина: []}, keys = [];
for (const lv of levels) for (const w of window.DW) {
  if (window.LEVELS[w.de] !== lv) continue;
  const head = w.de.split(/, (?=[-¨–])/)[0];
  if (/[.!?…]["“«»]?$/.test(head) || head.split(/\s+/).length >= 6) why.предложения.push(head);
  else if (NATION.test(w.en || '')) why.нации.push(head);
  else if (w.g === 'gesund' && !/^A/.test(lv) && MEDIC.test(head) && !/Diagnose/.test(head)) why.медицина.push(head);
  else keys.push(w.de);
}
const uniq = [...new Set(keys)];
fs.mkdirSync(out, {recursive: true});
for (let i = 0; i * 5000 < uniq.length; i++) fs.writeFileSync(path.join(out, `part${i + 1}.json`), JSON.stringify(uniq.slice(i * 5000, (i + 1) * 5000)));
console.log('к озвучке', uniq.length, '· частей', Math.ceil(uniq.length / 5000));
for (const [k, v] of Object.entries(why)) console.log('пропущено', k, v.length, ':', v.filter((x, i) => i % Math.ceil(v.length / 12 || 1) === 0).join(' | '));
