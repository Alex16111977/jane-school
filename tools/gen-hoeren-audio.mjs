#!/usr/bin/env node
// Audio for hoeren.html: one .m4a per episode (js/hoeren-*.js) plus
// audio/hoeren-cues.js with the start second of every paragraph.
// Usage: EDGE_PY=<venv>/bin/python node tools/gen-hoeren-audio.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(os.tmpdir(), 'jane-school-hoeren');
const VOICE = { de: 'de-DE-SeraphinaMultilingualNeural', en: 'en-US-AvaMultilingualNeural' };

const window = {};
for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter(f => /^hoeren-\w+\.js$/.test(f)).sort())
  new Function('window', fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'))(window);

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'inherit'] }).toString();
fs.mkdirSync(CACHE, { recursive: true });
const cues = {};
for (const ep of window.HOEREN) {
  const paras = ep.parts.flatMap(p => p[1].trim().split('\n').map(l => l.split('|||')[0]));
  const dir = path.join(CACHE, ep.id);
  // cache key includes the text, so edited paragraphs are re-read
  const jobs = paras.map(text => ({ id: createId(VOICE[ep.lang] + text), voice: VOICE[ep.lang], text }));
  fs.mkdirSync(dir, { recursive: true });
  const jobsFile = path.join(dir, 'jobs.json');
  fs.writeFileSync(jobsFile, JSON.stringify(jobs));
  run(process.env.EDGE_PY || 'python3', [path.join(ROOT, 'tools', 'edge_batch.py'), jobsFile, dir, '6']);

  const silence = path.join(dir, 'silence.wav');
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.7', '-c:a', 'pcm_s16le', silence]);
  const list = [], starts = [];
  let t = 0;
  for (const j of jobs) {
    const wav = path.join(dir, j.id + '.wav');
    run('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, j.id + '.mp3'), '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
    starts.push(Math.round(t * 100) / 100);
    t += (fs.statSync(wav).size - 44) / 48000 + 0.7;
    list.push(`file '${wav}'`, `file '${silence}'`);
  }
  const listFile = path.join(dir, 'list.txt');
  fs.writeFileSync(listFile, list.join('\n'));
  run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile,
    '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', path.join(ROOT, 'audio', `hoeren__${ep.id}.m4a`)]);
  cues[ep.id] = { total: Math.round(t), starts };
  console.log(ep.id, paras.length, 'paragraphs,', (t / 60).toFixed(1), 'min');
}
fs.writeFileSync(path.join(ROOT, 'audio', 'hoeren-cues.js'), 'window.HOEREN_CUES=' + JSON.stringify(cues) + ';\n');

function createId(s) {
  let a = 0, b = 5381;
  for (const ch of s) { a = (a * 31 + ch.codePointAt(0)) >>> 0; b = (b * 33 + ch.codePointAt(0)) >>> 0; }
  return a.toString(36) + b.toString(36);
}
