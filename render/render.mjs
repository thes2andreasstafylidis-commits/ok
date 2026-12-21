// Usage: node render.mjs <videoDir> <lang> [<lang> ...]
// Reads <videoDir>/04-scenes.json, makes TTS per scene with Piper, renders <videoDir>/<slug>.<lang>.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const VOICES = {
  el: {model: 'el_GR-rapunzelina-low', hf: 'el/el_GR/rapunzelina/low', lengthScale: 0.84},
  en: {model: 'en_US-ryan-high', hf: 'en/en_US/ryan/high', lengthScale: 0.9},
};
const BROWSER = [
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].find((p) => fs.existsSync(p));

const [videoDir, ...langs] = process.argv.slice(2);
if (!videoDir || !langs.length) {
  console.error('Usage: node render.mjs <videoDir> <lang> [<lang> ...]');
  process.exit(1);
}
const absDir = path.resolve(videoDir);
const spec = JSON.parse(fs.readFileSync(path.join(absDir, '04-scenes.json'), 'utf8'));
const slug = path.basename(absDir).replace(/^\d{4}-\d{2}-\d{2}-/, '');

const sh = (cmd, args, input) => execFileSync(cmd, args, {input, stdio: ['pipe', 'pipe', 'pipe']}).toString();

function ensureVoice(lang) {
  const v = VOICES[lang];
  if (!v) throw new Error(`No voice configured for ${lang}`);
  const dir = path.join(HERE, 'voices');
  fs.mkdirSync(dir, {recursive: true});
  for (const ext of ['.onnx', '.onnx.json']) {
    const f = path.join(dir, v.model + ext);
    if (!fs.existsSync(f)) {
      console.log(`Downloading voice ${v.model}${ext}`);
      sh('curl', ['-sSfL', '-o', f, `https://huggingface.co/rhasspy/piper-voices/resolve/main/${v.hf}${ext}`]);
    }
  }
  return path.join(dir, v.model + '.onnx');
}

function ensureSfx() {
  const dir = path.join(HERE, 'public', 'sfx');
  fs.mkdirSync(dir, {recursive: true});
  const gens = {
    whoosh: 'anoisesrc=d=0.45:c=pink:a=0.6,highpass=f=600,lowpass=f=5000,afade=t=in:d=0.2,afade=t=out:st=0.2:d=0.25',
    pop: 'sine=f=880:d=0.12,afade=t=out:st=0.02:d=0.1',
    ding: 'sine=f=1320:d=0.6,afade=t=out:st=0.05:d=0.55',
    heartbeat: 'sine=f=55:d=0.18,afade=t=out:st=0.05:d=0.13,apad=pad_dur=0.12,aloop=loop=1:size=13000',
    riser: "aevalsrc='0.4*sin(2*PI*(200+900*t*t)*t)':d=1.2,afade=t=in:d=1",
    drop: 'sine=f=60:d=0.7,afade=t=out:st=0.1:d=0.6',
  };
  for (const [name, f] of Object.entries(gens)) {
    const out = path.join(dir, `${name}.wav`);
    if (!fs.existsSync(out)) sh('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f, '-ar', '44100', out]);
  }
  return new Set(Object.keys(gens));
}

const LANG_KEYS = new Set(['el', 'en']);
function pick(v, lang) {
  if (Array.isArray(v)) return v.map((x) => pick(x, lang));
  if (v && typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length && keys.every((k) => LANG_KEYS.has(k))) return v[lang] ?? v.el ?? v.en;
    return Object.fromEntries(keys.map((k) => [k, pick(v[k], lang)]));
  }
  return v;
}

const duration = (f) => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

function wordTimings(text, dur) {
  const words = text.split(/\s+/).filter(Boolean);
  const lead = 0.08;
  const usable = Math.max(0.5, dur - lead - 0.25);
  const weights = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2 + (/[.,;:!?…·]$/.test(w) ? 3 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  let t = lead;
  return words.map((w, i) => {
    const d = (weights[i] / sum) * usable;
    const r = {text: w, start: t, end: t + d};
    t += d;
    return r;
  });
}

// Piper reads digits poorly in some languages; allow an optional tts-only text per scene.
function speakable(scene, lang) {
  return pick(scene.tts ?? scene.voiceover, lang) || '';
}

// End card with the original study, built from spec.source (see TEMPLATES.md).
function sourceScene(src) {
  const authors = Array.isArray(src.authors) ? src.authors : [src.authors];
  const short = authors.length > 2 ? `${authors[0].split(/[ ,]/)[0]} et al.` : authors.join(' & ');
  const journal = [src.journal, src.volume, src.article].filter(Boolean).join(', ');
  const doi = src.doi ? `doi.org/${src.doi}` : src.url;
  return {
    template: 'source',
    sfx: 'ding',
    voiceover: {el: 'Δες την πρωτότυπη έρευνα στον σύνδεσμο από κάτω.', en: 'See the original study in the link below.'},
    on_screen_text: {el: 'Πρωτότυπη έρευνα ↓', en: 'Original study ↓'},
    props: {
      kicker: {el: 'ΠΗΓΗ', en: 'SOURCE'},
      text: {el: 'Δες την πρωτότυπη έρευνα στο link από κάτω', en: 'See the original study in the link below'},
      authors: short,
      year: src.year,
      title: src.title,
      journal,
      doi,
    },
  };
}
if (spec.source && !spec.scenes.some((s) => s.template === 'source')) spec.scenes.push(sourceScene(spec.source));

const sfxNames = ensureSfx();
// 1) Voice for every language first: the bundle copies public/ when it is made.
const plans = {};
for (const lang of langs) {
  const model = ensureVoice(lang);
  const audioDir = path.join(HERE, 'public', 'tmp', slug, lang);
  fs.rmSync(audioDir, {recursive: true, force: true});
  fs.mkdirSync(audioDir, {recursive: true});

  const scenes = spec.scenes.map((s, i) => {
    const caption = pick(s.voiceover, lang) || '';
    const tts = speakable(s, lang);
    let audio = null;
    let dur = Math.max(1.5, (s.end ?? 0) - (s.start ?? 0));
    if (tts.trim()) {
      const wav = path.join(audioDir, `s${String(i + 1).padStart(2, '0')}.wav`);
      sh('piper', ['-m', model, '-f', wav, '--length-scale', String(VOICES[lang].lengthScale), '--sentence-silence', '0.1'], tts);
      dur = duration(wav);
      audio = path.relative(path.join(HERE, 'public'), wav);
    }
    const hold = s.template === 'source' ? 1.5 : 0.1; // let viewers read the citation
    const frames = Math.max(Math.round(1.6 * FPS), Math.ceil((dur + hold) * FPS));
    const sfx = s.sfx && sfxNames.has(s.sfx) ? s.sfx : null;
    return {
      template: pick(s.template, lang),
      props: pick(s.props || {}, lang),
      on_screen_text: pick(s.on_screen_text, lang),
      audio,
      sfx,
      frames,
      words: caption ? wordTimings(caption, dur) : [],
    };
  });
  plans[lang] = scenes;
}

// 2) Bundle, then render each language.
console.log('Bundling…');
const serveUrl = await bundle({entryPoint: path.join(HERE, 'src', 'index.jsx'), publicDir: path.join(HERE, 'public')});

for (const lang of langs) {
  const scenes = plans[lang];
  const inputProps = {scenes, lang};
  const composition = await selectComposition({serveUrl, id: 'ResearchVideo', inputProps, browserExecutable: BROWSER});
  const out = path.join(absDir, `${slug}.${lang}.mp4`);
  const secs = (composition.durationInFrames / FPS).toFixed(1);
  console.log(`Rendering ${lang}: ${scenes.length} scenes, ${secs}s → ${out}`);
  let last = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    outputLocation: out,
    inputProps,
    browserExecutable: BROWSER,
    concurrency: 4,
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) {
        last = p;
        process.stdout.write(`${p * 10}% `);
      }
    },
  });
  console.log(`\nDone: ${out}`);
}
