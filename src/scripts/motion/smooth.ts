/**
 * Rolagem suave com Lenis, integrada ao ScrollTrigger (spec §5.1).
 * Desligada com prefers-reduced-motion. Links de âncora da própria página
 * rolam pelo Lenis (o roteador do Astro ignora cliques já tratados).
 */
import Lenis from 'lenis';
import { gsap, headerHeight, reducedMotion, ScrollTrigger, type MotionModule } from './env';

let lenis: Lenis | null = null;

export const getLenis = () => lenis;

const tick = (time: number) => lenis?.raf(time * 1000);

/** Link para uma âncora desta mesma página? Devolve o alvo. */
function samePageTarget(a: HTMLAnchorElement): HTMLElement | null {
  if (!a.hash || a.target === '_blank') return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) return null;
  return document.getElementById(decodeURIComponent(url.hash.slice(1)));
}

function onClick(e: MouseEvent) {
  if (!lenis || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return;
  const target = samePageTarget(a);
  if (!target) return;
  e.preventDefault();
  lenis.scrollTo(target, { offset: -headerHeight() });
  history.replaceState(history.state, '', a.hash);
  // Leva o foco junto, para quem navega por teclado.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

export const smooth: MotionModule = {
  init() {
    if (reducedMotion() || lenis) return;
    lenis = new Lenis({
      lerp: 0.1,
      allowNestedScroll: true,
      prevent: (node) => node.closest('dialog, [data-lenis-prevent]') !== null,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', onClick, true);
  },
  destroy() {
    document.removeEventListener('click', onClick, true);
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  },
};
