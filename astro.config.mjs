// @ts-check
import { defineConfig } from 'astro/config';

// Sem domínio próprio: o site vive em https://gabrielr0cha.github.io/Gabriel-Rocha-Portfolio/
// Todo link/imagem interno deve passar por `url()` (src/lib/url.ts) para respeitar o `base`.
export default defineConfig({
  site: 'https://gabrielr0cha.github.io',
  base: '/Gabriel-Rocha-Portfolio',
  trailingSlash: 'ignore',
  // Astro 7 usa regras de JSX por padrão e corta espaços entre elementos inline
  // em textos quebrados em várias linhas. Mantém a compressão ciente de HTML.
  compressHTML: true,
  build: {
    format: 'directory',
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
});
