/**
 * Transições entre páginas (spec §5.4), sobre o <ClientRouter /> do Astro.
 *
 * - "morph": clique num card ([data-morph]) → a capa e o título do card viram
 *   a capa e o título do detalhe (transition:name). Voltar de um detalhe faz o
 *   caminho inverso, e o Astro devolve a rolagem até o card.
 * - "cut": demais navegações → uma cortina preta com uma linha verde ácido
 *   cobre a tela, mostra por um instante o slate da próxima cena e abre.
 * - reduced-motion: sem cortina e sem morph.
 *
 * O tipo fica em <html data-nav>, que o CSS usa para as animações do VT.
 */
import { gsap, reducedMotion, wait, type MotionModule } from './env';

type Kind = 'morph' | 'cut' | 'none';
let kind: Kind = 'none';
let ready = false;

export const navKind = () => kind;

const isDetail = (u: URL) => /\/(projetos|alem)\/[^/]+\/?$/.test(u.pathname);

function decide(ev: Event & { sourceElement?: Element; navigationType: string; from: URL; to: URL }): Kind {
  if (reducedMotion()) return 'none';
  if (ev.sourceElement?.closest('[data-morph]')) return 'morph';
  if (ev.navigationType === 'traverse' && isDetail(ev.from) && !isDetail(ev.to)) return 'morph';
  return 'cut';
}

function setNav(k: Kind) {
  document.documentElement.dataset.nav = k;
}

export const pageTransitions: MotionModule = {
  init() {
    if (ready) return;
    const curtain = document.querySelector<HTMLElement>('[data-curtain]');
    const slate = curtain?.querySelector<HTMLElement>('[data-curtain-slate]');
    if (!curtain || !slate) return;
    ready = true;

    let dir = 1;

    document.addEventListener('astro:before-preparation', (e) => {
      const ev = e as Event & {
        sourceElement?: Element;
        navigationType: string;
        direction: string;
        from: URL;
        to: URL;
        newDocument: Document;
        loader: () => Promise<void>;
      };
      kind = decide(ev);
      setNav(kind);
      if (kind !== 'cut') return;

      dir = ev.direction === 'back' ? -1 : 1;
      const load = ev.loader;
      ev.loader = async () => {
        slate.textContent = '';
        gsap.killTweensOf([curtain, slate]);
        const cover = gsap
          .timeline()
          .set(curtain, { visibility: 'visible', xPercent: -101 * dir })
          .to(curtain, { xPercent: 0, duration: 0.5, ease: 'power3.inOut' });
        await Promise.all([cover.then(), load()]);
        // Slate da próxima cena (vem do <meta name="scene"> da página nova).
        slate.textContent = ev.newDocument.querySelector('meta[name="scene"]')?.getAttribute('content') ?? '';
        await gsap.fromTo(slate, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power2.out' }).then();
        await wait(220);
      };
    });

    // O swap troca os atributos do <html>: reaplica o tipo para o CSS do VT.
    document.addEventListener('astro:after-swap', () => {
      setNav(kind);
      if (kind !== 'cut') return;
      gsap
        .timeline()
        .to(slate, { autoAlpha: 0, duration: 0.15 })
        .to(curtain, { xPercent: 101 * dir, duration: 0.55, ease: 'power3.inOut' }, 0.05)
        .set(curtain, { visibility: 'hidden' });
    });

    document.addEventListener('astro:page-load', () => {
      // Depois que tudo assentou, volta ao padrão.
      requestAnimationFrame(() => {
        kind = 'none';
      });
    });
  },
  destroy() {
    /* listeners globais, criados uma vez */
  },
};
