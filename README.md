# Velho Blog

Blog do canal [Velho Jogador](https://www.youtube.com/@VelhoteJogador): notícias, reviews e bastidores do mundo dos games. Site: https://velhoblog.online

## O que já existe

- **Home** com post em destaque e grade de cards (imagem, título, resumo e botão "Ler mais")
- **Categorias** (Notícias, Reviews, Vídeos, Artigos), **tags**, posts relacionados
- **Paginação**: 7 posts na primeira página da home (destaque + 6) e 9 nas demais páginas, categorias e tags (as páginas novas surgem sozinhas conforme os posts aumentam; ajuste `HOME_FIRST_PAGE`/`POSTS_PER_PAGE` em `src/config.ts`)
- **Botão do YouTube** no topo, no fim de cada post e no rodapé
- **Compartilhar** (X, Threads, Facebook e copiar link)
- **Comentários** por post via [giscus](https://giscus.app) (GitHub Discussions)
- **Últimos 6 vídeos do YouTube (sem Shorts)** na página Vídeos, atualizados a cada deploy (*Actions → Deploy to GitHub Pages → Run workflow*)
- **Estatísticas de visitas** via Cloudflare Web Analytics (sem cookies, só em produção)
- Tema escuro/claro, RSS (`/rss.xml`), sitemap, Open Graph

## Como criar um post

1. `npm run new-post "Título do post"` cria `src/content/posts/AAAA-MM-DD-titulo.md` (ou crie o arquivo direto pelo GitHub).
2. Coloque a capa em `src/assets/posts/` (use o nome indicado no `cover`). O modelo também traz dois espaços de imagem no texto (`...-1.jpg` e `...-2.jpg`, responsivas no celular): adicione os arquivos ou apague as linhas que não usar.
3. Preencha o texto em Markdown e troque `draft: true` por `draft: false`.
4. Faça push na `main`: o GitHub Actions publica em ~1 minuto.

5. (Opcional) `npm run instagram <trecho-do-nome-do-post>` gera em `instagram/<post>/` quatro imagens 1080×1350 (capa, o que aconteceu, minha opinião, chamada para o blog) e legendas prontas para copiar (`legenda.txt` para o Instagram, `legenda-threads.txt` e `legenda-x.txt` com o link direto do post, respeitando 500 e 280 caracteres). As mesmas imagens servem para os três; poste manualmente. Não precisa de conta Business nem de API. Usa o Chrome já instalado (ou `CHROME=/caminho`). Os textos dos slides saem do próprio post; para controlar, adicione `ig_facts: "..."` e `ig_opinion: "..."` ao topo do arquivo. Em reviews o primeiro slide vira "Sobre o jogo". Para qualquer post, a skill `velhoblog-instagram` (`/velhoblog-instagram <trecho>`) escreve os dois campos, mostra para aprovação e gera as imagens.
   Para vídeos do canal: a skill `/velhoblog-video-carousel <url>` (repositório privado `agents`) recebe a transcrição colada, mostra o resumo para você ajustar e então roda `npm run instagram:video <arquivo.json>`, que gera `instagram/video-<ID>/` com capa (miniatura 16:9 nítida sobre ela mesma borrada), 1–2 slides de resumo, chamada para o YouTube e as mesmas legendas, nas mesmas cores.

Campos do topo do arquivo: `title`, `description` (resumo do card), `date`, `cover`, `coverAlt`, `category` (`noticia | review | video | artigo`), `tags`, `featured` (post em destaque na home), `draft`, `youtube` (ID de vídeo opcional), `ig_facts` e `ig_opinion` (textos dos slides do Instagram, opcionais).

## Para desenvolvedores

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
npm run check    # checagem de tipos
```

Requer Node 22.23.4+ (veja `.nvmrc`). Detalhes em [TECH_STACK.md](TECH_STACK.md).

## Configuração única (publicação)

1. No GitHub: *Settings → Pages → Source: GitHub Actions*, domínio personalizado `velhoblog.online`, marcar *Enforce HTTPS*.
2. DNS do domínio: registros `A` do apex para `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; opcional `CNAME www` → `natan-dias.github.io`.
3. Comentários: ative *Discussions* no repositório, instale o [app giscus](https://github.com/apps/giscus), gere os valores em https://giscus.app e preencha `repoId` e `categoryId` em `src/config.ts`.
4. Google: no [Search Console](https://search.google.com/search-console), adicione a propriedade *Domínio* `velhoblog.online` (verificação por registro TXT no DNS), envie o sitemap `sitemap-index.xml` e use *Inspeção de URL → Solicitar indexação* nas páginas principais. O `robots.txt` já aponta para o sitemap.
5. Estatísticas: crie uma conta gratuita na Cloudflare, abra *Analytics & Logs → Web Analytics → Add a site* com `velhoblog.online` (snippet JS manual, sem mover o DNS) e copie o `token` para `CF_ANALYTICS_TOKEN` em `src/config.ts` (vazio = desativado).

## Licença

Código sob licença [MIT](LICENSE). Textos, imagens e logos dos posts © Velho Blog / Natan Dias, todos os direitos reservados (o MIT cobre apenas o código). Imagens e nomes de jogos pertencem aos seus donos.

Vulnerabilidades: veja [SECURITY.md](SECURITY.md).
