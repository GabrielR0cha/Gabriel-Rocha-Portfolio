/**
 * Cursor customizado (spec §5.1), só com mouse e sem reduced-motion:
 * ponto + anel que segue com atraso. Sobre links o anel cresce; sobre cards
 * com [data-cursor] vira um círculo verde com o texto ("ver" / "ler").
 * O elemento persiste entre páginas; os estados usam delegação no document.
 */
import { finePointer, gsap, reducedMotion, type MotionModule } from './env';

const INTERACTIVE = 'a[href], button, [role="button"], input, select, textarea, label, summary';

let ready = false;

export const cursor: MotionModule = {
  init() {
    if (ready || !finePointer() || reducedMotion()) return;
    const root = document.querySelector<HTMLElement>('[data-cursor-root]');
    const ring = root?.querySelector<HTMLElement>('[data-cursor-ring]');
    const dot = root?.querySelector<HTMLElement>('[data-cursor-dot]');
    const label = root?.querySelector<HTMLElement>('[data-cursor-label]');
    if (!root || !ring || !dot || !label) return;
    ready = true;

    document.documentElement.classList.add('has-cursor');

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'none' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'none' });

    let visible = false;
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        if (!visible) {
          visible = true;
          root.classList.add('is-visible');
          gsap.set([ring, dot], { x: e.clientX, y: e.clientY });
        }
        ringX(e.clientX);
        ringY(e.clientY);
        dotX(e.clientX);
        dotY(e.clientY);
      },
      { passive: true },
    );

    document.documentElement.addEventListener('pointerleave', () => {
      visible = false;
      root.classList.remove('is-visible');
    });

    const setState = (target: Element | null) => {
      const card = target?.closest<HTMLElement>('[data-cursor]');
      if (card) {
        label.textContent = card.dataset.cursor ?? 'ver';
        root.dataset.state = 'label';
      } else if (target?.closest(INTERACTIVE)) {
        root.dataset.state = 'link';
      } else {
        delete root.dataset.state;
      }
    };

    document.addEventListener('pointerover', (e) => setState(e.target as Element));
    // O swap troca os atributos do <html> (recoloca a classe) e o elemento sob o mouse muda.
    document.addEventListener('astro:after-swap', () => {
      document.documentElement.classList.add('has-cursor');
      delete root.dataset.state;
    });
    window.addEventListener('pointerdown', () => root.classList.add('is-down'));
    window.addEventListener('pointerup', () => root.classList.remove('is-down'));
  },
  destroy() {
    /* persiste entre páginas */
  },
};
