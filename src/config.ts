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
  repoId: '',
  category: 'Comentários',
  categoryId: '',
};

export const CATEGORIES = {
  noticia: 'Notícias',
  review: 'Reviews',
  video: 'Vídeos',
  opiniao: 'Opinião',
  artigo: 'Artigos',
} as const;
export type Category = keyof typeof CATEGORIES;

// Feed público do canal; a lista de vídeos é atualizada a cada build/deploy.
export const YOUTUBE_CHANNEL_ID = 'UCCT3rfjcmEzx3zmBO1ILRhw';
export const LATEST_VIDEOS = 6;
