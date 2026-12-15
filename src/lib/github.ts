/**
 * Dados do cartão do GitHub: valores reserva (usados no HTML estático e se a
 * API falhar) e utilidades compartilhadas entre o servidor e o navegador.
 */
export const GH_USER = 'GabrielR0cha';

export interface GhData {
  name: string;
  login: string;
  avatar?: string;
  location: string;
  followers: number;
  following: number;
  repos: number;
  /** ISO de created_at */
  created: string;
  /** [linguagem, nº de repositórios], do maior para o menor */
  langs: Array<[string, number]>;
}

/** Spec §1: 14 repositórios, 11 seguidores, 6 seguindo, membro desde jul. 2023. */
export const GH_FALLBACK: GhData = {
  name: 'Gabriel Rocha',
  login: GH_USER,
  location: 'Curitiba',
  followers: 11,
  following: 6,
  repos: 14,
  created: '2023-07-26T17:17:25Z',
  langs: [
    ['JavaScript', 4],
    ['TypeScript', 3],
    ['Python', 2],
    ['HTML', 1],
    ['C++', 1],
    ['C#', 1],
  ],
};

/** Cores oficiais do GitHub Linguist para as linguagens mais prováveis. */
export const LANG_COLORS: Record<string, string> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  'C++': '#f34b7d',
  'C#': '#178600',
  C: '#555555',
  Java: '#b07219',
  PHP: '#4F5D95',
  Go: '#00ADD8',
  Rust: '#dea584',
  Shell: '#89e051',
  Vue: '#41b883',
  Dart: '#00B4AB',
  Kotlin: '#A97BFF',
  Pascal: '#E3F171',
  'Jupyter Notebook': '#DA5B0B',
};

export const langColor = (lang: string) => LANG_COLORS[lang] ?? '#8a8475';

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

/** "2023-07-26T…" -> "jul. 2023" */
export function memberSince(iso: string): string {
  const d = new Date(iso);
  return `${MESES[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const memberYear = (iso: string) => new Date(iso).getUTCFullYear();
