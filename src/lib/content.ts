/**
 * Consultas às coleções (spec §4). Itens com `draft: true` nunca aparecem.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export type Projeto = CollectionEntry<'projetos'>;
export type Alem = CollectionEntry<'alem'>;
export type Rolo = CollectionEntry<'trajetoria'>;

export const ALEM_TYPE_LABEL: Record<Alem['data']['type'], string> = {
  evento: 'Evento',
  artigo: 'Artigo',
  competicao: 'Competição',
  hackathon: 'Hackathon',
  palestra: 'Palestra',
  outro: 'Outro',
};

/** Pendências de conteúdo começam com "TODO" e são exibidas destacadas. */
export const isTodo = (v?: string | null): boolean => !!v && /^\s*TODO\b/i.test(v);

// ---------- Projetos ----------

export async function getProjetos(): Promise<Projeto[]> {
  const all = await getCollection('projetos', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year);
}

/** Home: `featured`, ordenados por `order`, máx. 3. */
export async function getProjetosDestaque(): Promise<Projeto[]> {
  return (await getProjetos()).filter((p) => p.data.featured).slice(0, 3);
}

// ---------- Além do trabalho ----------

export async function getAlem(): Promise<Alem[]> {
  const all = await getCollection('alem', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Home: 1 `featured` + os 3 mais recentes (sem repetir o destaque). */
export async function getAlemHome(): Promise<{ destaque?: Alem; recentes: Alem[] }> {
  const all = await getAlem();
  const destaque = all.find((a) => a.data.featured);
  const recentes = all.filter((a) => a !== destaque).slice(0, 3);
  return { destaque, recentes };
}

export interface CollageImage {
  src: ImageMetadata;
  alt: string;
  slug: string;
}

/** Colagem da Home: até `limit` imagens de gallery/cover dos itens mais recentes. */
export async function getColagem(limit = 9): Promise<CollageImage[]> {
  const out: CollageImage[] = [];
  const seen = new Set<string>();
  const push = (src: ImageMetadata | undefined, alt: string, slug: string) => {
    if (!src || seen.has(src.src)) return;
    seen.add(src.src);
    out.push({ src, alt, slug });
  };

  const items = await getAlem();
  // Uma volta pegando a 1ª foto de cada item (variedade), depois o resto.
  for (const item of items) push(item.data.gallery[0]?.src ?? item.data.cover, item.data.gallery[0]?.alt || item.data.coverAlt || item.data.title, item.id);
  for (const item of items) {
    push(item.data.cover, item.data.coverAlt || item.data.title, item.id);
    for (const g of item.data.gallery) push(g.src, g.alt || item.data.title, item.id);
  }
  return out.slice(0, limit);
}

// ---------- Trajetória ----------

/** "05.2026" -> 202605, para ordenar do mais recente ao mais antigo. */
const recKey = (rec: string) => {
  const [m, y] = rec.split('.').map(Number);
  return y * 100 + m;
};

export async function getTrajetoria(): Promise<Rolo[]> {
  const all = await getCollection('trajetoria');
  return all.sort((a, b) => recKey(b.data.rec) - recKey(a.data.rec));
}
