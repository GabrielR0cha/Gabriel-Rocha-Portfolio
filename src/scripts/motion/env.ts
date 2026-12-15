/** Base compartilhada dos módulos de motion: GSAP registrado e checagens de ambiente. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/** Cada efeito é um módulo com init() e destroy() (spec §5). */
export interface MotionModule {
  init(): void;
  destroy(): void;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mouse/trackpad (não toque). */
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Altura do header fixo, lida do token CSS. */
export const headerHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
