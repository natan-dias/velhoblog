// Gera as imagens (1080x1350) e as legendas (Instagram, Threads e X) de um post.
// Sem dependências npm: usa o Chrome/Chromium já instalado (headless) para renderizar.
// Uso: npm run instagram <trecho-do-nome-do-post>   (ou CHROME=/caminho/do/chrome para outro navegador)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, dirname, basename, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const POSTS = 'src/content/posts';
const URL_SITE = 'velhoblog.online';
const YT = '@VelhoteJogador';
const CATEGORIES = { noticia: 'Notícias', review: 'Reviews', video: 'Vídeos', artigo: 'Artigos' };
const MAX_CHARS = 420; // limite de texto por slide quando extraído do post

const query = process.argv[2];
if (!query) {
  console.error('Uso: npm run instagram <trecho-do-nome-do-post>');
  process.exit(1);
}
const matches = readdirSync(POSTS).filter((f) => f.endsWith('.md') && f.includes(query));
if (matches.length !== 1) {
  console.error(
    matches.length ? `Mais de um post:\n${matches.join('\n')}` : `Nenhum post contém "${query}".`,
  );
  process.exit(1);
}
const file = resolve(POSTS, matches[0]);
const raw = readFileSync(file, 'utf8');
const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
if (!m) throw new Error('Front matter não encontrado.');

// Front matter simples (chave: valor numa linha; valores entre aspas ou lista JSON).
const fm = {};
for (const line of m[1].split('\n')) {
  const kv = line.match(/^([A-Za-z_]+):\s*(.*?)\s*$/);
  if (!kv) continue;
  let v = kv[2];
  try {
    v = JSON.parse(v);
  } catch {
    v = v.replace(/\s+#.*$/, ''); // valor sem aspas: remove comentário
    try {
      v = JSON.parse(v);
    } catch {
      /* mantém como texto */
    }
  }
  fm[kv[1]] = v;
}
const body = m[2];

const clean = (s) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// Corta em frases inteiras sem passar de MAX_CHARS.
function limit(text) {
  if (text.length <= MAX_CHARS) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [text];
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > MAX_CHARS) break;
    out += s;
  }
  return (out || text.slice(0, MAX_CHARS - 1) + '…').trim();
}

// Seções do corpo: texto antes do 1º "##" e texto sob cada "##".
const parts = body.split(/^## +/m);
const paragraphs = (chunk) =>
  chunk
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !p.startsWith('![') && !p.startsWith('-') && !p.startsWith('>'))
    .map(clean)
    .filter((p) => !/^(olá|bons jogos)/i.test(p));
const intro = paragraphs(parts[0]).join(' ');
const opinionPart = parts.slice(1).find((p) => /^[^\n]*opini/i.test(p));
const opinion = opinionPart ? paragraphs(opinionPart.replace(/^[^\n]*\n/, '')).join(' ') : '';

const facts = fm.ig_facts || limit(intro);
const opinionText = fm.ig_opinion || (opinion ? limit(opinion) : '');

// Capa: caminho relativo ao .md; usa data URI para o Chrome não depender de permissões de arquivo.
const mime = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' };
function dataUri(path) {
  const ext = extname(path).toLowerCase();
  if (!mime[ext]) throw new Error(`Imagem não suportada: ${path}`);
  return `data:image/${mime[ext]};base64,${readFileSync(path).toString('base64')}`;
}
const coverPath = resolve(dirname(file), fm.cover);
if (!existsSync(coverPath)) throw new Error(`Capa não encontrada: ${coverPath}`);
const cover = dataUri(coverPath);
const logo = dataUri('public/logo.png');

const fontUrl = (pkg, name) =>
  pathToFileURL(resolve(`node_modules/@fontsource-variable/${pkg}/files/${name}`)).href;
const css = `
@font-face{font-family:'Inter';src:url('${fontUrl('inter', 'inter-latin-wght-normal.woff2')}');font-weight:100 900}
@font-face{font-family:'Space Grotesk';src:url('${fontUrl('space-grotesk', 'space-grotesk-latin-wght-normal.woff2')}');font-weight:300 700}
*{box-sizing:border-box;margin:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{background:#0e0f14;color:#eceef5;font-family:'Inter',system-ui,sans-serif;position:relative}
.display{font-family:'Space Grotesk','Inter',sans-serif}
.brand{position:absolute;top:56px;left:64px;right:64px;display:flex;align-items:center;gap:16px;font-weight:700;font-size:30px}
.brand img{width:56px;height:56px;border-radius:50%}
.tag{margin-left:auto;background:#ffd84d;color:#1a1500;padding:8px 20px;border-radius:999px;font-size:24px;font-weight:700}
.bar{position:absolute;bottom:56px;left:64px;right:64px;display:flex;justify-content:space-between;color:#9aa0b4;font-size:26px}
.card{position:absolute;inset:150px 64px 130px;background:#171923;border:2px solid #2b2f40;border-radius:28px;padding:64px;display:flex;flex-direction:column;justify-content:center}
.label{color:#ffd84d;font-weight:700;font-size:30px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:32px}
.text{line-height:1.38}
.cover-bg{position:absolute;inset:0;background-size:cover;background-position:center}
.cover-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,15,20,.55) 0%,rgba(14,15,20,0) 25%,rgba(14,15,20,.92) 70%,#0e0f14 100%)}
.cover-title{position:absolute;left:64px;right:64px;bottom:150px;font-size:84px;font-weight:700;line-height:1.08}
.cover-title::before{content:'';display:block;width:120px;height:10px;background:#ffd84d;border-radius:5px;margin-bottom:32px}
.cta{align-items:center;text-align:center}
.cta .big{font-size:76px;font-weight:700;line-height:1.1;margin-bottom:40px}
.cta .url{font-size:46px;font-weight:700;color:#ffd84d;margin-bottom:56px}
.cta .yt{font-size:32px;color:#9aa0b4;line-height:1.5}
`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const size = (t) => (t.length <= 220 ? 56 : t.length <= 320 ? 48 : 42);
const brand = (tag) =>
  `<div class="brand"><img src="${logo}"><span class="display">Velho Blog</span>${tag ? `<span class="tag">${esc(tag)}</span>` : ''}</div>`;
const bar = (n, total) => `<div class="bar"><span>${URL_SITE}</span><span>${n}/${total}</span></div>`;

const slides = [];
slides.push((n, t) => `
  <div class="cover-bg" style="background-image:url('${cover}')"></div><div class="cover-shade"></div>
  ${brand(CATEGORIES[fm.category] ?? '')}
  <div class="cover-title display" style="font-size:${fm.title.length > 70 ? 70 : 84}px">${esc(fm.title)}</div>
  <div class="bar"><span>Deslize para ler →</span><span>${n}/${t}</span></div>`);
if (facts)
  slides.push((n, t) => `${brand('')}<div class="card"><div class="label">O que aconteceu</div>
    <div class="text" style="font-size:${size(facts)}px">${esc(facts)}</div></div>${bar(n, t)}`);
if (opinionText)
  slides.push((n, t) => `${brand('')}<div class="card"><div class="label">Minha opinião</div>
    <div class="text" style="font-size:${size(opinionText)}px">${esc(opinionText)}</div></div>${bar(n, t)}`);
slides.push((n, t) => `${brand('')}<div class="card cta">
  <div class="big display">Leia o post completo</div>
  <div class="url">${URL_SITE}</div>
  <div class="yt">Link na bio<br>YouTube: ${YT}</div></div>${bar(n, t)}`);

// Renderização com o Chrome headless.
const chrome =
  process.env.CHROME ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find(existsSync);
if (!chrome) {
  console.error('Chrome/Chromium não encontrado. Defina CHROME=/caminho/do/navegador.');
  process.exit(1);
}

const slug = basename(file, '.md');
const out = resolve('instagram', slug);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

slides.forEach((render, i) => {
  const name = `${String(i + 1).padStart(2, '0')}.png`;
  const html = resolve(out, `.tmp-${i + 1}.html`);
  writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><style>${css}</style><body>${render(i + 1, slides.length)}</body>`,
  );
  execFileSync(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1080,1350',
      '--virtual-time-budget=3000',
      `--screenshot=${resolve(out, name)}`,
      pathToFileURL(html).href,
    ],
    { stdio: 'ignore' },
  );
  rmSync(html);
});

const hashtags = [...(fm.tags ?? []), 'games', 'velhoblog']
  .map((t) => '#' + t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]/g, ''))
  .filter((t, i, a) => t.length > 1 && a.indexOf(t) === i)
  .slice(0, 8)
  .join(' ');
writeFileSync(
  resolve(out, 'legenda.txt'),
  `${fm.title}\n\n${fm.description}\n\n👉 Post completo no link da bio (${URL_SITE})\n\n${hashtags}\n`,
);

// Threads (500 caracteres) e X (280; links contam 23): aceitam link clicável, então usam a URL do post.
const postUrl = `https://${URL_SITE}/posts/${slug.toLowerCase()}/`;
const tags = hashtags.split(' ');
const URL_X = 23;

let threads = `${fm.title}\n\n${fm.description}\n\n${postUrl}\n\n${tags[0]}`;
if (threads.length > 500) threads = `${fm.title}\n\n${postUrl}\n\n${tags[0]}`;
writeFileSync(resolve(out, 'legenda-threads.txt'), threads + '\n');

let x = `${fm.title}\n\n${postUrl}`;
if (x.length - postUrl.length + URL_X > 280) {
  x = `${fm.title.slice(0, 280 - URL_X - 4).trimEnd()}…\n\n${postUrl}`;
}
for (const t of tags.slice(0, 2)) {
  if (x.length - postUrl.length + URL_X + 1 + t.length <= 280) x += ` ${t}`;
}
writeFileSync(resolve(out, 'legenda-x.txt'), x + '\n');

console.log(`Gerado em instagram/${slug}/ (${slides.length} imagens + legenda.txt, legenda-threads.txt, legenda-x.txt)`);
