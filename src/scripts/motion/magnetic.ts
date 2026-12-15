/**
 * Botões magnéticos (spec §5.1): puxam levemente na direção do cursor.
 * Delegação no document, então vale para o header persistente e para
 * qualquer página. Só com mouse e sem reduced-motion.
 */
import { finePointer, gsap, reducedMotion, type MotionModule } from './env';

const SELECTOR = '.btn, .btn-proposta, .gh__flip, .gh__follow, .menu-toggle, [data-magnetic]';
const STRENGTH = 0.3;
const MAX = 14;

let ready = false;
let current: HTMLElement | null = null;

function release(el: HTMLElement) {
  gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
}

export const magnetic: MotionModule = {
  init() {
    if (ready || !finePointer() || reducedMotion()) return;
    ready = true;
    document.documentElement.classList.add('has-magnetic');

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const el = (e.target as Element).closest?.<HTMLElement>(SELECTOR) ?? null;
        if (current && current !== el) release(current);
        current = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = gsap.utils.clamp(-MAX, MAX, (e.clientX - (r.left + r.width / 2)) * STRENGTH);
        const dy = gsap.utils.clamp(-MAX, MAX, (e.clientY - (r.top + r.height / 2)) * STRENGTH);
        gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power3.out' });
      },
      { passive: true },
    );

    document.addEventListener('astro:after-swap', () => document.documentElement.classList.add('has-magnetic'));
    document.addEventListener('astro:before-swap', () => {
      if (current) gsap.set(current, { x: 0, y: 0 });
      current = null;
    });
  },
  destroy() {
    /* delegação global; nada a desmontar entre páginas */
  },
};
