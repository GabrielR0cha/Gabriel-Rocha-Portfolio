/**
 * Cartão do GitHub: dados ao vivo (spec §1 "Dados ao vivo do GitHub") e virada frente/verso.
 * - Perfil + repositórios (contagem por linguagem, ignorando forks e `null`).
 * - Cache em localStorage por ~6h; se a API falhar, ficam os valores reserva do HTML.
 * O verso (stacks) é estático: src/lib/stack.ts.
 */
import { GH_USER, langColor, memberSince, memberYear, type GhData } from '@/lib/github';

const CACHE_KEY = 'gh-card:v2';
const TTL = 6 * 60 * 60 * 1000;
const API = 'https://api.github.com';

interface Cached {
  t: number;
  data: GhData;
}

function readCache(): Cached | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Cached;
    return Date.now() - c.t < TTL ? c : null;
  } catch {
    return null;
  }
}

function writeCache(c: Cached) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch {
    /* modo privado / armazenamento cheio: segue sem cache */
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json() as Promise<T>;
}

interface ApiUser {
  name: string | null;
  login: string;
  avatar_url: string;
  location: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
}

interface ApiRepo {
  fork: boolean;
  language: string | null;
}

let inflight: Promise<Cached | null> | null = null;

function load(): Promise<Cached | null> {
  const cached = readCache();
  if (cached) return Promise.resolve(cached);
  inflight ??= (async () => {
    try {
      const [user, repos] = await Promise.all([
        getJson<ApiUser>(`/users/${GH_USER}`),
        getJson<ApiRepo[]>(`/users/${GH_USER}/repos?per_page=100`),
      ]);
      const counts = new Map<string, number>();
      for (const r of repos) if (!r.fork && r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1);

      const c: Cached = {
        t: Date.now(),
        data: {
          name: user.name || user.login,
          login: user.login,
          avatar: user.avatar_url,
          location: user.location || 'Curitiba',
          followers: user.followers,
          following: user.following,
          repos: user.public_repos,
          created: user.created_at,
          langs: [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
        },
      };
      writeCache(c);
      return c;
    } catch {
      return null; // limite da API, offline etc.: ficam os valores reserva
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

function apply(root: HTMLElement, c: Cached) {
  const { data } = c;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector<T>(sel);
  const set = (sel: string, v: string | number) => {
    const el = $(sel);
    if (el) el.textContent = String(v);
  };

  set('[data-gh-name]', data.name);
  set('[data-gh-followers]', data.followers);
  set('[data-gh-following]', data.following);
  set('[data-gh-location]', data.location);
  set('[data-gh-since]', memberSince(data.created));
  set('[data-gh-repos]', data.repos);
  set('[data-gh-langcount]', data.langs.length);
  set('[data-gh-year]', memberYear(data.created));

  const avatar = $<HTMLImageElement>('[data-gh-avatar]');
  if (avatar && data.avatar) {
    // O <Image /> do Astro gera srcset da foto local: sem tirar, o navegador ignoraria o novo src.
    avatar.removeAttribute('srcset');
    avatar.removeAttribute('sizes');
    avatar.src = `${data.avatar}&s=224`;
  }

  const total = data.langs.reduce((s, [, n]) => s + n, 0);
  const bar = $('[data-gh-bar]');
  const legend = $('[data-gh-legend]');
  if (bar && legend && total > 0) {
    bar.replaceChildren(
      ...data.langs.map(([l, n]) => {
        const s = document.createElement('span');
        s.style.width = `${((n / total) * 100).toFixed(1)}%`;
        s.style.background = langColor(l);
        return s;
      }),
    );
    legend.replaceChildren(
      ...data.langs.map(([l, n]) => {
        const li = document.createElement('li');
        const sw = document.createElement('span');
        sw.className = 'gh__swatch';
        sw.style.background = langColor(l);
        sw.setAttribute('aria-hidden', 'true');
        const count = document.createElement('span');
        count.className = 'gh__count';
        count.textContent = String(n);
        li.append(sw, `${l} `, count);
        return li;
      }),
    );
  }
}

function setupFlip(root: HTMLElement) {
  const flipper = root.querySelector<HTMLElement>('[data-gh-flipper]');
  const front = root.querySelector<HTMLElement>('[data-gh-face="front"]');
  const back = root.querySelector<HTMLElement>('[data-gh-face="back"]');
  if (!flipper || !front || !back) return;

  root.querySelectorAll<HTMLButtonElement>('[data-gh-flip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const flipped = !flipper.hasAttribute('data-flipped');
      flipper.toggleAttribute('data-flipped', flipped);
      front.inert = flipped;
      back.inert = !flipped;
      // Leva o foco para o botão equivalente do outro lado.
      (flipped ? back : front).querySelector<HTMLElement>('[data-gh-flip]')?.focus({ preventScroll: true });
    });
  });
}

export function initGithubCards() {
  document.querySelectorAll<HTMLElement>('[data-gh]').forEach((root) => {
    if (root.dataset.ghReady) return;
    root.dataset.ghReady = '1';
    setupFlip(root);
    load().then((c) => c && root.isConnected && apply(root, c));
  });
}
