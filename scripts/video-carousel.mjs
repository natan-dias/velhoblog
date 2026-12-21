// Gera o carrossel (1080x1350) e as legendas de um vídeo do YouTube a partir de um JSON.
// O JSON é escrito pela skill velhoblog-video-carousel (repositório agents) depois que o autor aprova o texto:
//   { "url": "https://youtu.be/ID", "title": "...", "overview": ["slide 2", "slide 3 (opcional)"], "tags": ["..."] }
// Uso: npm run instagram:video <arquivo.json>   (saída em instagram/video-<ID>/)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { URL_SITE, YT, esc, size, brand, bar, renderSlides, hashtagsFrom, writeThreadsX } from './carousel-lib.mjs';

const jsonPath = process.argv[2];
if (!jsonPath) {
  console.error('Uso: npm run instagram:video <arquivo.json>');
  process.exit(1);
}
const input = JSON.parse(readFileSync(resolve(jsonPath), 'utf8'));
const overview = (input.overview ?? []).filter(Boolean).slice(0, 2);
if (!input.url || !overview.length) {
  console.error('O JSON precisa de "url" e de pelo menos um texto em "overview".');
  process.exit(1);
}

const id = input.url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/live\/|\/embed\/)([A-Za-z0-9_-]{11})/)?.[1];
if (!id) {
  console.error(`Não consegui achar o ID do vídeo em: ${input.url}`);
  process.exit(1);
}
const videoUrl = `https://youtu.be/${id}`;

async function get(url) {
  const res = await fetch(url);
  return res.ok ? res : null;
}

let title = input.title;
if (!title) {
  const res = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl)}`);
  title = res && (await res.json()).title;
  if (!title) throw new Error('Sem "title" no JSON e o oEmbed do YouTube falhou.');
}

// Miniatura em 16:9 (maxresdefault quando existe; senão hqdefault).
let thumb;
for (const name of ['maxresdefault', 'hqdefault']) {
  const res = await get(`https://i.ytimg.com/vi/${id}/${name}.jpg`);
  if (res) {
    thumb = `data:image/jpeg;base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
    break;
  }
}
if (!thumb) throw new Error(`Não consegui baixar a miniatura de ${videoUrl}.`);

// Capa: a miniatura 16:9 não cabe em 4:5 sem cortar, então vai nítida no meio, sobre ela mesma borrada. O play fica no canto para não cobrir o texto da miniatura.
const extraCss = `
.thumb-bg{position:absolute;inset:-120px;background-size:cover;background-position:center;filter:blur(40px) brightness(.45)}
.thumb{position:absolute;left:64px;top:290px;width:952px;height:536px;border-radius:24px;background-size:cover;background-position:center;box-shadow:0 24px 80px rgba(0,0,0,.6);border:2px solid #2b2f40}
.play{position:absolute;right:24px;bottom:24px;width:84px;height:84px;border-radius:50%;background:#ffd84d;display:flex;align-items:center;justify-content:center}
.play::after{content:'';margin-left:8px;border-style:solid;border-width:20px 0 20px 32px;border-color:transparent transparent transparent #1a1500}
.video-title{position:absolute;left:64px;right:64px;bottom:150px;font-weight:700;line-height:1.1}
.video-title::before{content:'';display:block;width:120px;height:10px;background:#ffd84d;border-radius:5px;margin-bottom:28px}
`;

const slides = [];
slides.push((n, t) => `
  <div class="thumb-bg" style="background-image:url('${thumb}')"></div><div class="cover-shade"></div>
  ${brand('Vídeo')}
  <div class="thumb" style="background-image:url('${thumb}')"><div class="play"></div></div>
  <div class="video-title display" style="font-size:${title.length > 70 ? 58 : 68}px">${esc(title)}</div>
  <div class="bar"><span>Deslize para ver mais →</span><span>${n}/${t}</span></div>`);
overview.forEach((text, i) =>
  slides.push((n, t) => `${brand('')}<div class="card"><div class="label">${i ? 'Destaques' : 'Sobre o vídeo'}</div>
    <div class="text" style="font-size:${size(text)}px">${esc(text)}</div></div>${bar(n, t)}`),
);
slides.push((n, t) => `${brand('')}<div class="card cta">
  <div class="big display">Assista ao vídeo completo</div>
  <div class="url">YouTube: ${YT}</div>
  <div class="yt">Link na bio<br>${URL_SITE}</div></div>${bar(n, t)}`);

const out = resolve('instagram', `video-${id}`);
renderSlides(slides, out, extraCss);

const hashtags = hashtagsFrom(input.tags ?? []);
writeFileSync(
  resolve(out, 'legenda.txt'),
  `${title}\n\n${overview[0]}\n\n▶️ Vídeo completo no YouTube (${YT}), link na bio\n\n${hashtags}\n`,
);
writeThreadsX(out, { title, description: overview[0], url: videoUrl, hashtags });

console.log(`Gerado em instagram/video-${id}/ (${slides.length} imagens + legenda.txt, legenda-threads.txt, legenda-x.txt)`);
