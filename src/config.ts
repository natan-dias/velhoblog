export const SITE = {
  title: 'Velho Blog',
  description: 'Notícias, reviews e bastidores do canal Velho Jogador.',
  url: 'https://velhoblog.online',
  youtube: 'https://www.youtube.com/@VelhoteJogador',
  fefwdb: 'https://fefwdb.velhoblog.online',
  ogDefault: '/logo.png',
};

// Preencha com os valores gerados em https://giscus.app (veja README.md).
// Enquanto repoId/categoryId estiverem vazios, os comentários não são exibidos.
export const GISCUS = {
  repo: 'natan-dias/velhoblog',
  repoId: 'R_kgDOV1pI6w',
  category: 'Comentários',
  categoryId: 'DIC_kwDOV1pI684DNAC5',
};

// Token do Cloudflare Web Analytics (veja README.md). Vazio = desativado.
export const CF_ANALYTICS_TOKEN = '70fb9feffbc34208ae3c83d122fb77bb';

export const CATEGORIES = {
  noticia: 'Notícias',
  review: 'Reviews',
  video: 'Vídeos',
  artigo: 'Artigos',
} as const;
export type Category = keyof typeof CATEGORIES;

// Feed público do canal; a lista de vídeos é atualizada a cada build/deploy.
export const YOUTUBE_CHANNEL_ID = 'UCCT3rfjcmEzx3zmBO1ILRhw';
export const LATEST_VIDEOS = 6;

// Página 1 da home: destaque + 6 cards. Demais páginas e listas: grade 3x3.
export const HOME_FIRST_PAGE = 7;
export const POSTS_PER_PAGE = 9;
