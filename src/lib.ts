import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const readingTime = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 200));

export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export interface Video { id: string; title: string; date: Date; thumb: string; url: string; }

// Busca os últimos vídeos do canal no feed RSS público do YouTube (em tempo de build).
// Se falhar, devolve lista vazia para não quebrar o deploy.
export async function getLatestVideos(channelId: string, limit: number): Promise<Video[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
    if (!res.ok) throw new Error(String(res.status));
    const xml = await res.text();
    const decode = (s: string) =>
      s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, e]) => {
      if (/<link rel="alternate" href="[^"]*\/shorts\//.test(e)) return []; // ignora Shorts
      const id = e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1];
      const title = e.match(/<title>(.*?)<\/title>/)?.[1];
      const published = e.match(/<published>(.*?)<\/published>/)?.[1];
      if (!id || !title || !published) return [];
      return [{ id, title: decode(title), date: new Date(published), thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, url: `https://www.youtube.com/watch?v=${id}` }];
    }).slice(0, limit);
  } catch (err) {
    console.warn('[youtube] não foi possível carregar os vídeos:', err);
    return [];
  }
}
