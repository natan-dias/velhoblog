# Tech stack

## Stack
- Astro 7 (static output), content collections with zod schema (`src/content.config.ts`)
- Plain CSS (`src/styles/global.css`), self-hosted fonts via `@fontsource-variable` (Inter, Space Grotesk)
- `@astrojs/rss`, `@astrojs/sitemap`
- giscus for comments (GitHub Discussions)
- Cloudflare Web Analytics (cookieless beacon in `Base.astro`, prod only; token in `src/config.ts`)
- GitHub Pages deploy via `.github/workflows/deploy.yml`; custom domain in `public/CNAME`

## Structure
- `src/content/sobre.md` "Sobre" page text · `src/content/posts/*.md` posts · `src/assets/posts/` covers
- `src/components/`, `src/layouts/`, `src/pages/`
- `src/config.ts` site name, YouTube URL, giscus ids, categories
- `scripts/new-post.mjs` post scaffolder

## Commands
`npm run dev | build | check | preview | new-post "Title"`

## Notes
- Language: pt-BR only.
- Drafts show in dev but are excluded from production builds.
- Astro 7 requires Node >= 22.23.4 (see `.nvmrc`).
