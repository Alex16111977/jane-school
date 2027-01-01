/* Собирает js/ko-words.js: ВСЕ слова и фразы из проекта ../jane-korea (только чтение, там ничего не меняется).
   Переводы, примеры, чтение и смайлики берутся как есть, ничего не добавляется. Запуск: node tools/build-ko-words.mjs [--report] */
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..'), K = path.join(ROOT, '..', 'jane-korea');
globalThis.window = globalThis; await import(path.join(ROOT, 'js/ko-forms.js'));
const read = f => fs.readFileSync(path.join(K, f), 'utf8'), LV = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const pages = []; (function walk(d) { for (const e of fs.readdirSync(path.join(K, d), {withFileTypes: true})) {
  if (/^(\.|en$|en 2$|audio$|images$|tools$|css$|rules$|node_modules$)/.test(e.name) || / 2(\.|$)/.test(e.name) || /backup|NEW|temp|test-progress/.test(e.name)) continue;
  const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(html|js)$/.test(e.name)) pages.push(p); } })('');
const ent = s => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&rarr;/g, '→').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = s => ent(String(s == null ? '' : s).replace(/<(button|svg|script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const HAN = /[가-힣ㄱ-ㅎㅏ-ㅣ]/, CYR = /[а-яё]/i;

/* уровень: папка level_N; страницы словаря — по тому, на какой странице уровня они стоят; старые уроки — по подписи «N급 Уровень» */
const vocabLevel = {};
const lessonLevel = {};
for (let n = 6; n; n--) { const t = read(`level_${n}/index.html`); for (const m of t.matchAll(/(lesson_\d+_[a-z_]+)/g)) lessonLevel[m[1]] = n; }
for (let n = 6; n; n--) for (const m of read(`level_${n}/index.html`).matchAll(/vocabulary\/([a-z_0-9]+)\//g)) vocabLevel[m[1]] = n;
function level(f, t) {
  let m = f.match(/^level_(\d)/) || f.match(/^level-(\d)/); if (m) return +m[1];
  m = f.match(/^vocabulary\/([^/]+)/);
  if (m) { if (vocabLevel[m[1]]) return vocabLevel[m[1]]; const own = t.match(/level_(\d)/); return own ? +own[1] : 1; }
  if (/^lesson_/.test(f)) { if (lessonLevel[f.split('/')[0]]) return lessonLevel[f.split('/')[0]]; m = t.match(/lessons-index[^>]*>[^<]*?([1-6])급/) || t.match(/([1-6])급/); return m ? +m[1] : 0; }
  return 0;
}
const title = t => text((t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || t.match(/<title>([\s\S]*?)<\/title>/) || [])[1]).replace(/^Урок(?: \d+)?:\s*/, '').replace(/([^\s\p{L}\d]+ )Урок \d+:\s*/u, '$1').replace(/\s*\([^)]*[가-힣][^)]*\)/, '').replace(/ — Miso.*| \| .*/, '').trim();

const WORDS = [], PHR = [], groups = {}, skipped = [];
const SENT = /([.!?…~]|[아어여해세에예워와봐네게래까져줘]요|죠|니다|니까|자고|하자|주세요)$/;
function clean(k) { return text(k).replace(/\s*\[[^\]]*\]\s*/g, ' ').replace(/^[^\p{L}\d(~-]+/u, '').replace(/[\s:,]+$/, '').trim(); }
function add(src, g, lv, o, strict) {
  const raw = text(o.ko), k = clean(raw), ru = text(o.ru).replace(/^[=—–\s]+/, '').replace(/^\[[^\]]*\]\s*/, '');
  const rom = text(o.rom) || (raw.match(/\[([^\]]*[a-zа-я][^\]]*)\]/i) || [])[1] || '';
  if ((!HAN.test(k) && !(/^vocabulary/.test(src) && /^[A-Z]/.test(k))) || / (로|으로|에|는)$/.test(k) || !ru || (HAN.test(ru) && !CYR.test(ru)) || ru.length > 220 || /^[OSVО]:|без изменений|^убираем|^[+→]/.test(ru)) { skipped.push([src, k, ru]); return; }
  const r = {k, ru, rom: rom.replace(/^[\[(]|[\])]$/g, ''), e: text(o.emoji), ex: text(o.ex), exr: text(o.exr), note: text(o.note), g, lv, src, lit: text(o.lit)};
  if (o.phrase || (strict && SENT.test(k))) { if (!/[→+=]/.test(k)) PHR.push(r); return; }
  if (strict && k.split(' ').length > 4 && /^[가-힣 ,]+$/.test(k)) { PHR.push(r); return; }
  if (strict && (/[→+=~…:;!?.]|^-|\d/.test(k) || /[a-zа-яё]{3}/i.test(k))) { skipped.push([src, k, ru]); return; }
  r.strict = strict; WORDS.push(r);
}

/* 1. списки { korean: '…', translation: '…' } на страницах словаря и уроков */
const OBJ = /\{(?:[^{}'"`]|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)*\}/g;
const objects = t => [...t.matchAll(OBJ)].filter(m => /\b(korean|word|kr)["']?\s*:/.test(m[0]) && HAN.test(m[0].replace(/&#\d+;/g, '가'))).map(m => { try { return vm.runInNewContext('(' + m[0] + ')'); } catch { return null; } }).filter(Boolean);
/* тематические страницы раньше списков TOPIK: тогда у слова будет понятная тема */
const order = f => /^vocabulary\/topik/.test(f) ? 2 : /^vocabulary\//.test(f) ? 1 : /^level_\d\/[a-z]+_vocabulary|business_korean/.test(f) ? 3 : /^level_/.test(f) ? 4 : /^lesson_/.test(f) ? 5 : 6;
pages.sort((a, b) => order(a) - order(b) || a.localeCompare(b));
const synonyms = [], stats = {};
const SKIPFILE = /^(index|reading-|listening|level-test|placement|challenge|diary|exercises|lessons|profile)|^level-\d|^js\/(adv|book|snu|topic|word-ex|lesson|level|global|dictionary|srs|tts|ui|progress|firebase|speech|daily|phrases|weekly|kpop|exercise)|simple-vocab|duolingo|vocab-learning|INSTANT|PATCH|korean_keyboard/;
for (const f of pages) {
  const html = f.endsWith('.html'); const t = read(f);
  if (SKIPFILE.test(f)) continue;
  const lv = level(f, t), slug = f.startsWith('vocabulary/') ? f.split('/')[1] : (f.includes('/') ? '' : 'page-') + f.replace(/\/index\.html$|\.html$|\.js$/g, '').replace(/\//g, '-'), before = WORDS.length + PHR.length;
  if (html) groups[slug] = title(t) || slug;
  for (const o of objects(t)) {
    const ko = o.korean || o.word || o.kr, ru = o.translation || o.meaning || o.tr || o.russian || o.ru; if (!ko || !ru || o.speaker || o.options) continue;
    const song = !!o.kr; if (song && / /.test(clean(ko))) continue; /* строки песен не берём, только отдельные слова */
    add(f, slug, lv, {ko, ru, rom: o.romanization || o.pronunciation || o.roman || o.rom, emoji: o.emoji || o.dotContent, ex: HAN.test(o.example || '') && !CYR.test(o.example) ? o.example : '', exr: o.exampleTr || o.exampleTranslation,
      note: o.note || o.ecoNote || o.medicalNote || o.businessNote || o.academicNote || o.culturalNote || o.politicalContext || o.context, lit: o.literal, phrase: !!o.literal}, song || !/^vocabulary|^level_/.test(f));
    if (slug === 'synonyms' && o.category) synonyms.push([o.category, clean(ko)]);
  }
  /* 2. слова-карточки прямо в тексте уроков */
  if (!html) continue;
  const h = t.replace(/<(script|style|svg|button)\b[\s\S]*?<\/\1>/g, '');
  const CARD = /<(\w+)[^>]*class="(?:[^"]*\s)?(word-korean|wc-korean|vocab-korean|vocabulary-korean|phrase-korean|family-korean|term-korean|article-korean-term|glossary-kr|trend-korean|dating-korean|concert-korean|flip-word|korean-phrase|korean-word|korean-verb|korean-number|day-korean|practice-korean|batchim-word)(?:\s[^"]*)?"(?![^>]*data-translation)[^>]*>([\s\S]{1,200}?)<\/\1>/g;
  const cards = [...h.matchAll(CARD)];
  cards.forEach((m, i) => {
    const end = m.index + m[0].length, next = h.slice(end, Math.min(end + 700, cards[i + 1] ? cards[i + 1].index : Infinity));
    const num = m[2] === 'korean-number', tr = next.match(num ? /class="number-value"[^>]*>([\s\S]*?)<\/\w+>/ : /class="[^"]*(?:meaning|translation|translate|russian|-ru|-tr|definition|desc)\b[^"]*"[^>]*>([\s\S]*?)<\/(?:div|span|p|td)>/);
    if (!tr) { skipped.push([f, text(m[3]), '']); return; }
    const rom = next.match(/class="[^"]*(?:roman|romaji|-rom|pronunciation|-pron)\w*"[^>]*>([\s\S]*?)<\/\w+>/);
    if (m[2] === 'korean-verb' && (!/다$/.test(clean(m[3])) || SENT.test(clean(m[3])) || clean(m[3]).split(' ').length > 2)) return;
    add(f, slug, lv, {ko: m[3], ru: tr[1], rom: rom && rom[1], phrase: m[2] === 'phrase-korean', num}, true);
  });
  /* таблицы «слово | чтение | перевод» */
  for (const row of h.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const td = [...row[1].matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)]; if (td.length < 2 || !/class="ko"/.test(td[0][1])) continue;
    const rom = td.find(x => /class="rom"/.test(x[1])), ru = td.slice(1).find(x => CYR.test(text(x[2])) && !HAN.test(text(x[2]).slice(0, 2)) && !/class="rom"/.test(x[1]));
    if (ru) add(f, slug, lv, {ko: td[0][2], ru: ru[2], rom: rom && rom[2]}, true);
  }
  if (WORDS.length + PHR.length > before) stats[f] = WORDS.length + PHR.length - before;
}
/* 3. игры, фразы недели, разговорные фразы */
const box = {window: {}}; vm.createContext(box); for (const f of ['js/phrases-data.js', 'js/weekly-phrases.js']) vm.runInContext(read(f), box);
groups.situations = 'Фразы для ситуаций'; groups.weekly = 'Фразы недели';
for (const s of box.window.PhrasesData.situations) { groups['sit-' + s.id] = s.title; for (const p of s.phrases) add('js/phrases-data.js', 'sit-' + s.id, 0, {ko: p.korean, ru: p.translation, rom: p.romanization, note: p.note, phrase: true}); }
for (const o of objects(read('js/weekly-phrases.js'))) if (o.korean && o.translation) add('js/weekly-phrases.js', 'weekly', 0, {ko: o.korean, ru: o.translation, phrase: SENT.test(clean(o.korean))}, true);
for (const m of read('js/weekly-phrases.js').matchAll(/weekNumber: \d+,\s*korean: '([^']+)',\s*pronunciation: '([^']+)',\s*translation: '([^']+)',\s*explanation: '((?:\\.|[^'\\])*)'(?:,\s*example: \{\s*korean: '([^']+)',\s*translation: '([^']+)')?/g))
  add('js/weekly-phrases.js', 'weekly', 0, {ko: m[1], ru: m[3], rom: (m[2].match(/\[(.+)\]/) || [])[1], note: m[4].replace(/\\(.)/g, '$1'), ex: m[5], exr: m[6], phrase: true});

/* одно слово — одна карточка: значения складываются, уровень берётся самый ранний */
const same = s => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
function merge(list) { const by = new Map();
  for (const r of list) { const id = r.k.replace(/[.!?~…]+$/, '').replace(/\s+/g, ' '), o = by.get(id);
    if (!o) { by.set(id, {...r, trs: [r.ru]}); continue; }
    const parts = o.trs.flatMap(x => same(x).split(/\s*[,;\/]\s*/)); const fresh = same(r.ru).replace(/\([^)]*\)/g, '').split(/\s*[,;\/]\s*/).filter(Boolean).some(x => !parts.some(y => y.replace(/\([^)]*\)/g, '').trim() === x.trim()));
    if (fresh && o.trs.length < 4) { /* из нового перевода берём только то, чего ещё нет: «есть» + «есть, кушать» */
      const add = /[()«»]/.test(r.ru) ? r.ru : r.ru.split(/\s*[,;]\s*/).filter(x => !parts.some(y => y.replace(/\([^)]*\)/g, '').trim() === same(x))).join(', ');
      if (add) o.trs.push(add); }
    for (const p of ['rom', 'e', 'note', 'lit']) if (!o[p]) o[p] = r[p]; if (!o.ex && r.ex) { o.ex = r.ex; o.exr = r.exr; }
    if (/[а-яё]/i.test(o.rom) && /^[a-z' -]+$/i.test(r.rom)) o.rom = r.rom;
    if (r.lv && (!o.lv || r.lv < o.lv)) o.lv = r.lv; }
  return [...by.values()].map(o => ({...o, ru: o.trs.join('; ')})); }
/* из уроков грамматики не берём формы слов, которые в словаре уже есть: 한국어를, 덥고 */
const base = window.KO_FORMS(WORDS.filter(w => !w.strict).map(w => w.k)), exact = new Set(WORDS.filter(w => !w.strict).map(w => w.k));
const form = w => w.strict && !exact.has(w.k) && !/다$/.test(w.k) && !/lesson_vocab|korean-trends|group-bts|kpop|blackpink/.test(w.src) && w.k.split(' ').every(x => { const l = base(x); return l.length && l[0] !== x; });
let words = merge(WORDS.filter(w => !form(w)));

/* 4. тексты для чтения и диалоги: слова, которых ещё нет в списках (форма такая, как в тексте) */
const lem = window.KO_FORMS(words.map(w => w.k)), META = /частиц|падеж|^\(|винит|именит|дательн|подлеж|творит|родит|предложн|тематич|^тема$|суффикс|окончан|связк|показатель|счётное\)$/i, TXT = [];
function spans(src, t, lv) { for (const m of t.matchAll(/<span class="korean-word"[^>]*?data-translation="([^"]*)"[^>]*?(?:data-pronunciation="([^"]*)")?[^>]*>([^<]*)<\/span>/g)) {
  const k = clean(m[3]).replace(/[.,!?'"“”‘’]+/g, ''), ru = ent(m[1]).trim();
  if (/^(은|는|이|가|을|를|의|에|와|과|도|로|으로|에서|에는|에서는|에게|부터|까지)( |$)/.test(k)) continue;
  if (!/^[가-힣]/.test(k) || !CYR.test(ru) || META.test(ru) || k.length < 2) continue;
  if (k.split(' ').every(x => lem(x).length)) continue;
  (k.includes(' ') ? PHR : TXT).push({k, ru, rom: ((m[2] || '').match(/\[([^\]]+)\]/) || [])[1] || '', e: '', ex: '', exr: '', note: '', g: 'texts', lv, src, lit: ''}); } }
const rc = read('reading-content.html'); /* уровни внутри файла: строки «            1: {» */
const marks = [...rc.matchAll(/^ {12}([1-6]): \{/gm)]; marks.forEach((m, i) => spans('reading-content.html', rc.slice(m.index, marks[i + 1] ? marks[i + 1].index : rc.length), +m[1]));
for (const n of [3, 4, 5, 6]) spans(`level-${n}-texts.js`, read(`level-${n}-texts.js`), n);
for (const f of ['js/daily-dialogues-data.js', 'korean-culture.html', 'dramas.html']) spans(f, read(f), 0);
groups.texts = 'Слова из текстов и диалогов';
const have = new Set(words.map(w => w.k)); let txt = merge(TXT).filter(w => !have.has(w.k));
const lt = window.KO_FORMS(txt.map(w => w.k)); txt = txt.filter(w => !lt(w.k).some(x => x !== w.k && w.k.startsWith(x))); /* 균형을, 균형이 → только 균형 */
 words = words.concat(txt);
/* слова, которых в jane-korea нет: она прислала их сама из своих текстов. Переводы лежат тут же */
const EXTRA = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ko-extra.json'), 'utf8')).filter(x => !words.some(w => w.k === x.k));
words = words.concat(EXTRA.map(x => ({...x, src: 'extra', lit: ''}))); EXTRA.forEach(x => have.add(x.k));
let phr = merge(PHR).filter(p => !have.has(p.k));

/* темы: раздел → страницы проекта */
const TOP = [['👋 Вежливость и общение', 'polite_formulas communication aegyo slang adverbs_spoken questions phone'], ['🏠 Дом и быт', 'house bathroom everyday_nouns daily_routine clothes colors'], ['🍜 Еда', 'food basicfood taste_cooking restaurant party'],
  ['❤️ Чувства и характер', 'romance emotions personality people_types marriage level_4-emotions_vocabulary'], ['🩺 Тело и здоровье', 'body health symptoms beauty hairstyle appearance level_4-health_vocabulary'], ['✈️ Город и путешествия', 'city places transport travel_vocab trip_planning countries korea_realia'],
  ['🎓 Школа и работа', 'school office professions level_4-business_vocabulary level_4-education_vocabulary level_5-business_korean'], ['🌿 Природа и погода', 'animals weather seasons space level_4-ecology_vocabulary'], ['⏰ Время и числа', 'time_adverbs date daystime counters topik1_numbers_pronouns'],
  ['💰 Деньги и покупки', 'money shopping'], ['🎬 Культура и досуг', 'hobbies sports games holidays kpop_fandom religion mystic fairy_tale level_4-culture_vocabulary'], ['⚖️ Общество и техника', 'level_4-society_vocabulary level_4-technology_vocabulary accidents'],
  ['🏃 Глаголы', 'verbs verbs_actions topik1_verbs topik3_verbs_1 topik3_verbs_2'], ['🎨 Прилагательные', 'adjectives topik1_adj_adv topik3_adjectives'], ['🔗 Наречия и союзы', 'topik3_adverbs conjunctions onomatopoeia synonyms opposites'], ['📦 TOPIK: существительные', 'topik1_nouns_1 topik1_nouns_2 topik3_nouns_1 topik3_nouns_2 topik3_nouns_3 abstract_life'], ['📖 Из текстов', 'texts']];
const top = {}; TOP.forEach(([n, l]) => l.split(' ').forEach(g => top[g] = n));
const used = [...new Set(words.map(w => w.g))]; for (const g of used) if (!top[g]) top[g] = /^(level_|lesson_)/.test(g) ? '📝 Из уроков' : '🎤 K-POP, дорамы и игры';
const G = Object.fromEntries(used.map(g => [g, groups[g] || g]));
/* переводы на украинский и английский лежат в tools/ko-tr.json: слово → [украинский, английский, перевод примера, пометка или буквально].
   На экране: ru = украинский, eng = английский. Русский из проекта (rus) нужен только поиску. */
const TRF = path.join(ROOT, 'tools/ko-tr.json'), UA = fs.existsSync(TRF) ? JSON.parse(fs.readFileSync(TRF, 'utf8')) : {w: {}, p: {}}, noTr = []; EXTRA.forEach(x => UA.w[x.k] = [x.uk, x.eng, x.exr, x.note]);
const ua = (kind, k) => UA[kind][k] || (noTr.push(k), null);
const EW = words.map(w => { const u = ua('w', w.k), o = {en: w.k, ru: u ? u[0] : w.ru, g: w.g}; if (u) { o.eng = u[1]; o.rus = w.ru.replace(/\s*\(в книге[^)]*\)/g, ''); } w.ua = o.ru; if (w.rom) o.tr = w.rom; if (w.ex) o.ex = w.ex; const x = u ? u[2] : w.exr, n = u ? u[3] : w.note; if (w.exr && x) o.exr = x; if (w.note && n) o.note = n; return o; });
const LEVELS = {}, EMO = {}; words.forEach(w => { if (w.lv) LEVELS[w.k] = LV[w.lv]; if (w.e) EMO[w.k] = w.e; });
/* фразы: [корейский, чтение, буквально, перевод, пример или пометка] */
const PG = {}; phr.forEach(p => (PG[groups[p.g] || p.g] = PG[groups[p.g] || p.g] || []).push((u => { const last = [p.ex, p.exr].filter(Boolean).join(' — ') || p.note; return u ? [p.k, p.rom, p.lit && u[3], u[0], last && u[2], u[1], p.ru] : [p.k, p.rom, p.lit, p.ru, last, '', '']; })(ua('p', p.k))));
const SY = {}; synonyms.forEach(([c, k]) => (SY[c] = SY[c] || []).push(k));
/* «существительное + глагол» из самих слов, для упражнения «С каким глаголом» */
const CO = words.filter(w => w.g !== 'texts').map(w => [w, w.k.match(/^([가-힣]+(?: [가-힣]+)?) ([가-힣]+다)$/)]).filter(x => x[1]).map(([w, m]) => [m[1], [m[2]], w.ua || w.ru, w.ex]);
const J = x => JSON.stringify(x);
fs.writeFileSync(path.join(ROOT, 'js/ko-words.js'), `/* Создано tools/build-ko-words.mjs из проекта jane-korea. Руками не править. */\nwindow.DICT_LANG='ko';\nwindow.EW_GROUPS=${J(G)};\nwindow.KO_TOP=${J([TOP.map(x => x[0]).concat('📝 Из уроков', '🎤 K-POP, дорамы и игры'), Object.fromEntries(used.map(g => [g, top[g]]))])};\nwindow.EW=${J(EW)};\nwindow.LEVELS=${J(LEVELS)};\nwindow.EMO=${J(EMO)};\nwindow.IDI=${J(Object.entries(PG))};\nwindow.KO_SYN=${J(Object.entries(SY))};\nwindow.COLLOC=${J(CO)};\n`);
const c = {}; words.forEach(w => c[LV[w.lv] || 'без уровня'] = (c[LV[w.lv] || 'без уровня'] || 0) + 1);
console.log('слов', words.length, '(из текстов', txt.length + ') · фраз', phr.length, '· уровни', c, '· записей прочитано', WORDS.length, '· тем', used.length, '· без украинского', noTr.length, noTr.slice(0, 10).join(', '));
if (process.argv[2]) fs.writeFileSync(process.argv[2], J({words, phr, skipped, stats, G, top}));
