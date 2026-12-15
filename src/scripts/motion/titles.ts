/**
 * Títulos de seção (spec §5.1): as palavras sobem de dentro de uma máscara
 * ao entrar na tela; o rótulo "0X / Nome" digita como máquina de escrever.
 * Com reduced-motion: só um fade curto.
 */
import { gsap, reducedMotion, ScrollTrigger, SplitText, type MotionModule } from './env';
import { navKind } from './page-transitions';

const TITLES = '.section-title, .iniciacao__title, .alem__title, .contato__title, .list-page__title, .gallery__title, .site-footer__cta';
const LABELS = '.section-label, .alem__label';

let splits: SplitText[] = [];
let triggers: ScrollTrigger[] = [];

export const titles: MotionModule = {
  init() {
    // Depois de um "corte" de cortina, espera a cortina abrir.
    const delay = navKind() === 'cut' ? 0.35 : 0;

    document.querySelectorAll<HTMLElement>(TITLES).forEach((el) => {
      if (reducedMotion()) {
        const t = gsap.from(el, { autoAlpha: 0, duration: 0.4, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
        if (t.scrollTrigger) triggers.push(t.scrollTrigger);
        return;
      }
      const split = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'split-word' });
      splits.push(split);
      const t = gsap.from(split.words, {
        yPercent: 115,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.07,
        delay,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    });

    document.querySelectorAll<HTMLElement>(LABELS).forEach((el) => {
      if (reducedMotion()) return;
      const split = SplitText.create(el, { type: 'words,chars', charsClass: 'split-char' });
      splits.push(split);
      gsap.set(split.chars, { autoAlpha: 0 });
      const t = gsap.to(split.chars, {
        autoAlpha: 1,
        duration: 0.01,
        ease: 'none',
        stagger: 0.045,
        delay,
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
          onEnter: () => el.classList.add('is-typing'),
        },
        onComplete: () => el.classList.remove('is-typing'),
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    });
  },
  destroy() {
    triggers.forEach((t) => t.kill());
    splits.forEach((s) => s.revert());
    triggers = [];
    splits = [];
  },
};
