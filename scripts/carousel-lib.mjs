// Código compartilhado dos geradores de carrossel (posts e vídeos): cores, fontes, slides base,
// renderização com o Chrome headless e legendas do Threads e do X.
// Os caminhos são relativos à raiz do projeto (rode via npm run).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const URL_SITE = 'velhoblog.online';
export const YT = '@VelhoteJogador';

// Capa: caminho relativo ao .md; usa data URI para o Chrome não depender de permissões de arquivo.
const mime = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp' };
export function dataUri(path) {
  const ext = extname(path).toLowerCase();
  if (!mime[ext]) throw new Error(`Imagem não suportada: ${path}`);
  return `data:image/${mime[ext]};base64,${readFileSync(path).toString('base64')}`;
}
export const logo = dataUri('public/logo.png');

const fontUrl = (pkg, name) =>
  pathToFileURL(resolve(`node_modules/@fontsource-variable/${pkg}/files/${name}`)).href;
export const css = `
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

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const size = (t) => (t.length <= 220 ? 56 : t.length <= 320 ? 48 : 42);
export const brand = (tag) =>
  `<div class="brand"><img src="${logo}"><span class="display">Velho Blog</span>${tag ? `<span class="tag">${esc(tag)}</span>` : ''}</div>`;
export const bar = (n, total) => `<div class="bar"><span>${URL_SITE}</span><span>${n}/${total}</span></div>`;


// Renderiza cada slide (função (n, total) => html) em NN.png dentro de `out`. `extraCss` acrescenta estilos.
export function renderSlides(slides, out, extraCss = '') {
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

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
slides.forEach((render, i) => {
  const name = `${String(i + 1).padStart(2, '0')}.png`;
  const html = resolve(out, `.tmp-${i + 1}.html`);
  writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><style>${css}${extraCss}</style><body>${render(i + 1, slides.length)}</body>`,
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

}

export function hashtagsFrom(tags) {
  return [...tags, 'games', 'velhoblog']
    .map((t) => '#' + t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]/g, ''))
    .filter((t, i, a) => t.length > 1 && a.indexOf(t) === i)
    .slice(0, 8)
    .join(' ');
}

// Threads (500 caracteres) e X (280; links contam 23): aceitam link clicável, então usam a URL.
export function writeThreadsX(out, { title, description, url, hashtags }) {
  const tags = hashtags.split(' ');
  const URL_X = 23;

  let threads = `${title}\n\n${description}\n\n${url}\n\n${tags[0]}`;
  if (threads.length > 500) threads = `${title}\n\n${url}\n\n${tags[0]}`;
  writeFileSync(resolve(out, 'legenda-threads.txt'), threads + '\n');

  let x = `${title}\n\n${url}`;
  if (x.length - url.length + URL_X > 280) {
    x = `${title.slice(0, 280 - URL_X - 4).trimEnd()}…\n\n${url}`;
  }
  for (const t of tags.slice(0, 2)) {
    if (x.length - url.length + URL_X + 1 + t.length <= 280) x += ` ${t}`;
  }
  writeFileSync(resolve(out, 'legenda-x.txt'), x + '\n');
}
