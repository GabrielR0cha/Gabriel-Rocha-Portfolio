/**
 * Monta um caminho interno respeitando o `base` do site
 * (ex.: url('projetos/') -> '/Gabriel-Rocha-Portfolio/projetos/').
 * Links externos, âncoras puras e mailto/tel passam intactos.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export function url(path = ''): string {
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  return BASE + path.replace(/^\/+/, '');
}

/** Âncora da Home vista de qualquer página (ex.: home('#contato')). */
export function home(hash = ''): string {
  return url('') + hash;
}
