import { writeFileSync, existsSync } from 'node:fs';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Uso: npm run new-post "Título do post"');
  process.exit(1);
}
const slug = title
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const date = new Date().toISOString().slice(0, 10);
const file = `src/content/posts/${date}-${slug}.md`;
if (existsSync(file)) {
  console.error(`Já existe: ${file}`);
  process.exit(1);
}
writeFileSync(
  file,
  `---
title: "${title.replace(/"/g, '\\"')}"
description: "Resumo curto do post (aparece no card, até ~200 caracteres)."
date: ${date}
cover: "../../assets/posts/${date}-${slug}.jpg"
coverAlt: "Descrição da imagem"
category: noticia # noticia | review | video | artigo
tags: []
featured: false
draft: true # troque para false para publicar
# youtube: "ID_DO_VIDEO" # opcional: incorpora um vídeo do YouTube
---

Escreva o post aqui em Markdown.

![Descrição da imagem 1](../../assets/posts/${date}-${slug}-1.jpg)

Continue o texto aqui.

![Descrição da imagem 2](../../assets/posts/${date}-${slug}-2.jpg)

Continue o texto aqui.
`,
);
console.log(
  `Criado: ${file}\nColoque em src/assets/posts/: ${date}-${slug}.jpg (capa), ${date}-${slug}-1.jpg e ${date}-${slug}-2.jpg (imagens do texto).\nOutra extensão (.jpeg/.png)? Ajuste no .md. Não quer uma imagem? Apague a linha dela.`,
);
