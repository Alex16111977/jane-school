#!/usr/bin/env python3
"""Таблицы «форма → начальная форма» для разбора украинского и русского текста (js/forms-uk.js, js/forms-ru.js).
Нужны pymorphy3, pymorphy3-dicts-uk, pymorphy3-dicts-ru. Перезапускать после пополнения словарей."""
import json, os, re, subprocess
import pymorphy3
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOK = re.compile(r"[а-яёіїєґ]+(?:'[а-яёіїєґ]+)*")
def norm(s): return str(s or '').lower().replace('’', "'").replace('ʼ', "'").replace('\u0301', '').replace('ё', 'е')
js = """global.window=global;require('./js/de-words-all.js');require('./js/leb-words.js');require('./js/en-words-everything.js');
console.log(JSON.stringify({uk:DW.map(w=>w.ru).concat(EW.map(w=>w.uk)),ru:EW.map(w=>w.ru)}))"""
data = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
for lang in ('uk', 'ru'):
    m = pymorphy3.MorphAnalyzer(lang=lang)
    vocab = sorted({t for s in data[lang] for t in TOK.findall(norm(s)) if len(t) > 1})
    lemmas, forms = {}, {}
    for t in vocab:
        p = m.parse(t)[0]
        lem = norm(p.normal_form)
        if lem not in lemmas:
            lemmas[lem] = p
    for lem, p in lemmas.items():
        for f in p.lexeme:
            w = norm(f.word)
            if w != lem and TOK.fullmatch(w):
                forms.setdefault(w, []).append(lem)
    for t in vocab:  # форма из самого словаря тоже должна вести к начальной
        lem = norm(m.parse(t)[0].normal_form)
        if t != lem and lem not in forms.get(t, []):
            forms.setdefault(t, []).append(lem)
    group = {}
    for f, ls in forms.items():
        best = norm(m.parse(f)[0].normal_form)
        lem = best if best in ls else sorted(ls)[0]
        group.setdefault(lem, []).append(f)
    rows = []
    for lem, fs in sorted(group.items()):
        stem = os.path.commonprefix([lem] + fs)
        rows.append(stem + '|' + lem[len(stem):] + '|' + ','.join(sorted(f[len(stem):] for f in fs)))
    path = os.path.join(ROOT, 'js', 'forms-%s.js' % lang)
    open(path, 'w').write('window.FORMS_%s=%s;\n' % (lang.upper(), json.dumps(';'.join(rows), ensure_ascii=False)))
    print(lang, 'слов в переводах', len(vocab), 'форм', len(forms), 'байт', os.path.getsize(path))

# Украинский → английский: у английских карточек перевод в основном русский, поэтому берём пары из немецкого словаря (uk, en)
from wordfreq import zipf_frequency
js = """global.window=global;require('./js/de-words-all.js');require('./js/en-words-everything.js');require('./js/de-core.js');
console.log(JSON.stringify({de:DW.map(w=>[w.ru||'',w.en||'',window.CORE&&window.CORE[w.de]?1:0]),en:EW.map(w=>w.en)}))"""
data = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
def bare(s): return re.sub(r'^(to|a|an|the) ', '', s.lower().strip()).rstrip('.!?')
names = {}
for n in data['en']:
    names.setdefault(bare(n), n)
got = {}
for uk, en, core in data['de']:
    uks = [p.strip() for p in re.split(r'[,;/]', re.sub(r'\([^)]*\)', ' ', norm(uk))) if p.strip() and len(p.split()) <= 3]
    ens = [bare(p) for p in re.split(r'[,;/]', re.sub(r'\([^)]*\)', ' ', en)) if p.strip()]
    for i, u in enumerate(uks[:3]):
        for j, e in enumerate(ens[:2]):
            if e in names:
                rank = (i + j, -core)
                d = got.setdefault(names[e], {})
                d[u] = min(rank, d.get(u, rank))
uken = {n: ', '.join(sorted(d, key=d.get)[:6]) for n, d in got.items()}
zipf = {n: int(zipf_frequency(bare(n), 'en') * 100) for n in uken}
path = os.path.join(ROOT, 'js', 'uk-en.js')
open(path, 'w').write('window.UKEN=%s;\nwindow.ZIPF=%s;\n' % (json.dumps(uken, ensure_ascii=False, separators=(',', ':')), json.dumps(zipf, ensure_ascii=False, separators=(',', ':'))))
print('uk-en слов', len(uken), 'байт', os.path.getsize(path))

# Украинский → немецкий: у всех английских карточек есть украинский и немецкий, это дополняет переводы немецкого словаря
js = """global.window=global;require('./js/de-words-all.js');require('./js/en-words-everything.js');
console.log(JSON.stringify({de:DW.map(w=>w.de),en:EW.map(w=>[w.en,w.uk||'',w.de||''])}))"""
data = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
def bare_de(s): return re.sub(r'^(der|die|das) ', '', s.split(', ')[0].strip().lower())
keys = {}
for n in data['de']:
    keys.setdefault(bare_de(n), n)
got = {}
for en, uk, de in data['en']:
    uks = [p.strip() for p in re.split(r'[,;/]', re.sub(r'\([^)]*\)', ' ', norm(uk))) if p.strip() and len(p.split()) <= 3]
    des = [bare_de(p) for p in re.split(r'[;/]|, (?=der |die |das |[a-zäöü])', re.sub(r'\([^)]*\)', ' ', de)) if p.strip()]
    for i, u in enumerate(uks[:3]):
        for j, d in enumerate(des[:2]):
            if d in keys:
                rank = (i + j, -zipf_frequency(bare(en), 'en'))
                x = got.setdefault(keys[d], {})
                x[u] = min(rank, x.get(u, rank))
ukde = {n: ', '.join(sorted(d, key=d.get)[:6]) for n, d in got.items()}
path = os.path.join(ROOT, 'js', 'uk-de.js')
open(path, 'w').write('window.UKDE=%s;\n' % json.dumps(ukde, ensure_ascii=False, separators=(',', ':')))
print('uk-de слов', len(ukde), 'байт', os.path.getsize(path))
