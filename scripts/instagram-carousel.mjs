// Gera as imagens (1080x1350) e as legendas (Instagram, Threads e X) de um post.
// Sem dependências npm: usa o Chrome/Chromium já instalado (headless) para renderizar.
// Uso: npm run instagram <trecho-do-nome-do-post>   (ou CHROME=/caminho/do/chrome para outro navegador)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { URL_SITE, YT, dataUri, esc, size, brand, bar, renderSlides, hashtagsFrom, writeThreadsX } from './carousel-lib.mjs';

const POSTS = 'src/content/posts';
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

// Review não tem seção de fatos: o resumo precisa vir de ig_facts/ig_opinion (skill velhoblog-instagram).
const isReview = fm.category === 'review';
if (isReview && !(fm.ig_facts && fm.ig_opinion))
  console.warn('Aviso: review sem ig_facts/ig_opinion; o texto dos slides sai do começo do post. Use a skill velhoblog-instagram.');

// Capa: caminho relativo ao .md.
const coverPath = resolve(dirname(file), fm.cover);
if (!existsSync(coverPath)) throw new Error(`Capa não encontrada: ${coverPath}`);
const cover = dataUri(coverPath);

const slides = [];
slides.push((n, t) => `
  <div class="cover-bg" style="background-image:url('${cover}');${fm.ig_cover_style ?? ''}"></div><div class="cover-shade"></div>
  ${brand(CATEGORIES[fm.category] ?? '')}
  <div class="cover-title display" style="font-size:${fm.title.length > 70 ? 70 : 84}px">${esc(fm.title)}</div>
  <div class="bar"><span>Deslize para ler →</span><span>${n}/${t}</span></div>`);
if (facts)
  slides.push((n, t) => `${brand('')}<div class="card"><div class="label">${isReview || fm.category === 'artigo' ? 'Sobre o jogo' : 'O que aconteceu'}</div>
    <div class="text" style="font-size:${size(facts)}px">${esc(facts)}</div></div>${bar(n, t)}`);
if (opinionText)
  slides.push((n, t) => `${brand('')}<div class="card"><div class="label">Minha opinião</div>
    <div class="text" style="font-size:${size(opinionText)}px">${esc(opinionText)}</div></div>${bar(n, t)}`);
slides.push((n, t) => `${brand('')}<div class="card cta">
  <div class="big display">Leia o post completo</div>
  <div class="url">${URL_SITE}</div>
  <div class="yt">Link na bio<br>YouTube: ${YT}</div></div>${bar(n, t)}`);

const slug = basename(file, '.md');
const out = resolve('instagram', slug);
renderSlides(slides, out);

const hashtags = hashtagsFrom(fm.tags ?? []);
writeFileSync(
  resolve(out, 'legenda.txt'),
  `${fm.title}\n\n${fm.description}\n\n👉 Post completo no link da bio (${URL_SITE})\n\n${hashtags}\n`,
);

writeThreadsX(out, {
  title: fm.title,
  description: fm.description,
  url: `https://${URL_SITE}/posts/${slug.toLowerCase()}/`,
  hashtags,
});

console.log(`Gerado em instagram/${slug}/ (${slides.length} imagens + legenda.txt, legenda-threads.txt, legenda-x.txt)`);
