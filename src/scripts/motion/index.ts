/**
 * Orquestra os módulos de motion com o ciclo do <ClientRouter />:
 * - globais (uma vez): transições, cursor, ímãs;
 * - por página: inicializa em astro:page-load e destrói em astro:before-swap
 *   (mata ScrollTriggers e o Lenis antes de trocar o DOM).
 */
import { cursor } from './cursor';
import { hud } from './hud';
import { magnetic } from './magnetic';
import { pageTransitions } from './page-transitions';
import { smooth } from './smooth';
import { sections } from './sections';
import { titles } from './titles';
import { ScrollTrigger, type MotionModule } from './env';

const once: MotionModule[] = [pageTransitions, cursor, magnetic];
const perPage: MotionModule[] = [smooth, hud, titles, sections];

let booted = false;

document.addEventListener('astro:page-load', () => {
  if (!booted) {
    booted = true;
    once.forEach((m) => m.init());
  }
  perPage.forEach((m) => m.init());
  ScrollTrigger.refresh();
});

document.addEventListener('astro:before-swap', () => {
  [...perPage].reverse().forEach((m) => m.destroy());
});
