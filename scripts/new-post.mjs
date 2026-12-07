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
category: noticia # noticia | review | video | opiniao | artigo
tags: []
featured: false
draft: true # troque para false para publicar
# youtube: "ID_DO_VIDEO" # opcional: incorpora um vídeo do YouTube
---

Escreva o post aqui em Markdown.
`,
);
console.log(`Criado: ${file}\nColoque a capa em src/assets/posts/${date}-${slug}.jpg`);
