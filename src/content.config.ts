/**
 * Coleções de conteúdo (Content Layer API). Os mesmos campos aparecem no
 * painel /admin (public/admin/config.yml) — mantenha os dois em sincronia.
 *
 * Imagens ficam em src/assets/uploads e são referenciadas por caminho relativo
 * ao arquivo .md (ex.: ../../assets/uploads/foto.jpg), para o <Image /> do
 * Astro gerar WebP/AVIF em tamanhos responsivos.
 */
import { defineCollection, type SchemaContext } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** O CMS grava campos opcionais vazios como "" ou null: trate como ausentes. */
const empty = (v: unknown) => (v === '' || v === null ? undefined : v);

const optionalUrl = z.preprocess(empty, z.url().optional());
const optionalText = z.preprocess(empty, z.string().optional());

/** Imagem de galeria com texto alternativo (acessibilidade AA). */
const galleryItem = (image: SchemaContext['image']) =>
  z.object({
    src: image(),
    alt: z.preprocess(empty, z.string().default('')),
  });

/** Desenho halftone usado quando o item não tem capa (ex.: projeto confidencial). */
export const ARTS = ['circulo', 'barras', 'coluna'] as const;

const projetos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projetos' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      year: z.number().int(),
      company: optionalText,
      stack: z.array(z.string()).default([]),
      cover: z.preprocess(empty, image().optional()),
      coverAlt: z.preprocess(empty, z.string().default('')),
      art: z.enum(ARTS).default('circulo'),
      gallery: z.preprocess(empty, z.array(galleryItem(image)).default([])),
      repoUrl: optionalUrl,
      demoUrl: optionalUrl,
      confidential: z.boolean().default(false),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      draft: z.boolean().default(false),
    }),
});

export const ALEM_TYPES = ['evento', 'artigo', 'competicao', 'hackathon', 'palestra', 'outro'] as const;

const alem = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/alem' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      type: z.enum(ALEM_TYPES),
      date: z.coerce.date(),
      achievement: optionalText,
      summary: z.string(),
      tags: z.array(z.string()).default([]),
      cover: z.preprocess(empty, image().optional()),
      coverAlt: z.preprocess(empty, z.string().default('')),
      art: z.enum(ARTS).default('circulo'),
      gallery: z.preprocess(empty, z.array(galleryItem(image)).default([])),
      link: optionalUrl,
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

/**
 * Trajetória: um JSON com { "rolos": [...] } (formato que o CMS edita bem).
 * O id é gerado a partir de rec + empresa, então o painel não precisa dele.
 */
const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const trajetoria = defineCollection({
  loader: file('src/data/trajetoria.json', {
    parser: (text) => {
      const data = JSON.parse(text) as { rolos?: Array<Record<string, unknown>> };
      return (data.rolos ?? []).map((r) => ({ id: slug(`${r.rec}-${r.empresa}-${r.cargo}`), ...r }));
    },
  }),
  schema: z.object({
    rec: z.string().regex(/^\d{2}\.\d{4}$/, 'Use o formato MM.AAAA (ex.: 05.2026)'),
    empresa: z.string(),
    cargo: z.string(),
    descricao: z.string(),
    duracao: z.string(),
    atual: z.boolean().default(false),
  }),
});

export const collections = { projetos, alem, trajetoria };
