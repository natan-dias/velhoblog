# Tech stack

## Stack
- Astro 5 (static output), content collections with zod schema (`src/content.config.ts`)
- Plain CSS (`src/styles/global.css`), self-hosted fonts via `@fontsource-variable` (Inter, Space Grotesk)
- `@astrojs/rss`, `@astrojs/sitemap`
- giscus for comments (GitHub Discussions)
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
- `astro check` needs Node >= 22.12 (CJS/ESM interop); older Node can still build.
