/**
 * Efeitos dentro de cada seção da Home (spec §5.3), em versão contida:
 * cada coisa entra uma vez, sem pin e sem cobrir outras seções.
 *
 * Com reduced-motion: nada aqui (os títulos já têm só um fade em titles.ts).
 * Em telas de toque: sem tilt, sem parallax de mouse e colagem simplificada.
 */
import { finePointer, gsap, reducedMotion, ScrollTrigger, SplitText, type MotionModule } from './env';
import { navKind } from './page-transitions';

let ctx: gsap.Context | null = null;
let splits: SplitText[] = [];
let cleanups: Array<() => void> = [];

const once = (trigger: Element, start = 'top 82%') => ({ trigger, start, once: true });

/** Liga um listener e guarda como desligar. */
function on<K extends keyof WindowEventMap>(target: Window | HTMLElement, type: K, fn: (e: WindowEventMap[K]) => void) {
  target.addEventListener(type, fn as EventListener, { passive: true });
  cleanups.push(() => target.removeEventListener(type, fn as EventListener));
}

// ---------------------------------------------------------------- Hero
function hero() {
  const root = document.querySelector<HTMLElement>('#top');
  if (!root) return;

  // Título letra a letra (de dentro da máscara de cada palavra).
  const h1 = root.querySelector<HTMLElement>('.hero__title');
  if (h1) {
    const split = SplitText.create(h1, { type: 'words,chars', mask: 'words', wordsClass: 'split-word' });
    splits.push(split);
    gsap.set(h1, { visibility: 'visible' });
    gsap.from(split.chars, {
      yPercent: 110,
      duration: 0.9,
      ease: 'expo.out',
      stagger: 0.018,
      delay: navKind() === 'cut' ? 0.45 : 0.1,
    });
  }
  gsap.from(root.querySelectorAll('.hero__lead, .hero__ctas, .hero__stack'), {
    autoAlpha: 0,
    y: 16,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08,
    delay: 0.5,
  });

  // Retículas em camadas seguindo o mouse.
  if (finePointer()) {
    const layers = [
      { el: root.querySelector('.hero__dots--big'), depth: 18 },
      { el: root.querySelector('.hero__dots--small'), depth: -30 },
    ].filter((l): l is { el: Element; depth: number } => !!l.el);
    const movers = layers.map((l) => ({
      x: gsap.quickTo(l.el, 'x', { duration: 1.2, ease: 'power3.out' }),
      y: gsap.quickTo(l.el, 'y', { duration: 1.2, ease: 'power3.out' }),
      depth: l.depth,
    }));
    on(root, 'pointermove', (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach((m) => {
        m.x(nx * m.depth);
        m.y(ny * m.depth);
      });
    });
  }

  marquee(root);
}

/** Letreiro: velocidade ligada à rolagem; inverte o sentido ao rolar para cima. */
function marquee(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-marquee-track]');
  if (!track) return;
  track.classList.add('is-js');
  const BASE = 55; // px por segundo
  let x = 0;
  let dir = 1;
  let boost = 0;

  const st = ScrollTrigger.create({
    trigger: document.body,
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      dir = self.direction;
      boost = Math.min(Math.abs(self.getVelocity()) / 220, 7);
    },
  });

  const tick = (_t: number, dt: number) => {
    const half = track.scrollWidth / 2;
    if (!half) return;
    boost *= 0.94; // volta à velocidade normal aos poucos
    x -= ((BASE * (1 + boost) * dt) / 1000) * dir;
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0)`;
  };
  gsap.ticker.add(tick);
  cleanups.push(() => {
    gsap.ticker.remove(tick);
    st.kill();
    track.classList.remove('is-js');
    track.style.transform = '';
  });
}

// ---------------------------------------------------------------- Iniciação
function iniciacao() {
  const card = document.querySelector<HTMLElement>('#iniciacao .gh__tilt');
  if (!card) return;

  // "Cai na mesa": vem de cima girando e assenta em -3°.
  gsap.fromTo(
    card,
    { y: -140, rotation: -16, autoAlpha: 0 },
    { y: 0, rotation: -3, autoAlpha: 1, duration: 1.1, ease: 'bounce.out', scrollTrigger: once(card, 'top 85%') },
  );

  // Números contam de 0 até o valor (o valor pode ter vindo da API).
  const nums = card.querySelectorAll<HTMLElement>('[data-gh-repos], [data-gh-langcount], [data-gh-followers], [data-gh-following]');
  ScrollTrigger.create({
    ...once(card, 'top 75%'),
    onEnter: () =>
      nums.forEach((el) => {
        const end = parseInt(el.textContent ?? '0', 10) || 0;
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 1.2,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = String(Math.round(o.v));
          },
        });
      }),
  });

  // Barra de linguagens preenche da esquerda para a direita.
  const bar = card.querySelector('[data-gh-bar]');
  if (bar) gsap.from(bar, { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, ease: 'power3.out', scrollTrigger: once(card, 'top 70%') });

  // Inclina em 3D seguindo o mouse (sem tocar na rotação de -3°).
  if (finePointer()) {
    const flipper = card.querySelector<HTMLElement>('[data-gh-flipper]')?.parentElement ?? card;
    const rx = gsap.quickTo(flipper, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(flipper, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const zone = card.closest<HTMLElement>('.gh') ?? card;
    on(zone, 'pointermove', (e) => {
      const r = zone.getBoundingClientRect();
      rx(((e.clientY - r.top) / r.height - 0.5) * -8);
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
    });
    on(zone, 'pointerleave', () => {
      rx(0);
      ry(0);
    });
  }
}

// ---------------------------------------------------------------- Trajetória
function trajetoria() {
  const reels = gsap.utils.toArray<HTMLElement>('#trajetoria .reel');
  if (!reels.length) return;
  gsap.from(reels, { autoAlpha: 0, y: 28, duration: 0.7, ease: 'power3.out', stagger: 0.1, scrollTrigger: once(reels[0], 'top 85%') });

  // A data de cada rolo (ao lado do hash) "digita" quando o rolo entra.
  reels.forEach((reel) => {
    const t = reel.querySelector<HTMLElement>('.reel__rec time');
    if (!t) return;
    const final = t.textContent ?? '';
    ScrollTrigger.create({
      ...once(reel, 'top 88%'),
      onEnter: () => {
        const o = { n: 0 };
        gsap.to(o, {
          n: final.length,
          duration: 0.5,
          ease: 'none',
          delay: 0.15,
          onUpdate: () => {
            t.textContent = final.slice(0, Math.round(o.n)).padEnd(final.length, '_');
          },
        });
      },
    });
  });
}

// ---------------------------------------------------------------- Projetos
function projetos() {
  const media = gsap.utils.toArray<HTMLElement>('#projetos .pcard__media');
  if (!media.length) return;
  gsap.fromTo(
    media,
    { clipPath: 'inset(100% 0% 0% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1,
      ease: 'expo.inOut',
      stagger: 0.12,
      clearProps: 'clipPath',
      scrollTrigger: once(media[0], 'top 85%'),
    },
  );
}

// ---------------------------------------------------------------- Além do trabalho
function alem() {
  const stage = document.querySelector<HTMLElement>('#alem .alem__stage');
  if (!stage) return;
  const photos = gsap.utils.toArray<HTMLElement>('.collage__photo', stage);
  const desktop = window.matchMedia('(min-width: 1024px)').matches;

  if (desktop && finePointer()) {
    // As fotos chegam espalhadas e se encaixam com a rolagem; as desfocadas
    // (mais "longe") percorrem menos caminho.
    const cx = stage.offsetWidth / 2;
    photos.forEach((p) => {
      const far = p.classList.contains('collage__photo--blur');
      const dx = (p.offsetLeft + p.offsetWidth / 2 - cx) * (far ? 0.25 : 0.6);
      gsap.from(p, {
        x: dx,
        y: far ? 80 : 220,
        rotation: gsap.utils.random(-18, 18),
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 30%', scrub: far ? 1.6 : 0.8 },
      });
    });
  } else {
    gsap.from(photos, { autoAlpha: 0, y: 24, duration: 0.6, ease: 'power3.out', stagger: 0.06, scrollTrigger: once(stage, 'top 80%') });
  }

  // Marca-texto passando em "trabalho".
  const mark = stage.querySelector<HTMLElement>('.alem__mark');
  if (mark) {
    mark.dataset.mark = 'off';
    ScrollTrigger.create({
      ...once(mark, 'top 75%'),
      onEnter: () => gsap.delayedCall(0.35, () => (mark.dataset.mark = 'on')),
    });
    cleanups.push(() => delete mark.dataset.mark);
  }

  // Card grande entra crescendo; os demais em cascata.
  const grid = document.querySelector<HTMLElement>('#conquistas');
  if (grid) {
    const big = grid.querySelector('.acard--featured');
    const rest = grid.querySelectorAll(':scope > :not(.acard--featured)');
    const tl = gsap.timeline({ scrollTrigger: once(grid, 'top 82%') });
    if (big) tl.from(big, { scale: 0.92, autoAlpha: 0, duration: 0.9, ease: 'expo.out', transformOrigin: '50% 30%' });
    tl.from(rest, { y: 30, autoAlpha: 0, duration: 0.6, ease: 'power3.out', stagger: 0.1 }, big ? 0.15 : 0);
  }
}

// ---------------------------------------------------------------- Contato
function contato() {
  const root = document.querySelector<HTMLElement>('#contato');
  const dots = root?.querySelector('.contato__dots');
  if (!root || !dots || !finePointer()) return;
  const qx = gsap.quickTo(dots, 'x', { duration: 2.2, ease: 'power3.out' });
  const qy = gsap.quickTo(dots, 'y', { duration: 2.2, ease: 'power3.out' });
  on(root, 'pointermove', (e) => {
    const r = root.getBoundingClientRect();
    qx(((e.clientX - r.left) / r.width - 0.5) * 120);
    qy(((e.clientY - r.top) / r.height - 0.5) * 80);
  });
}

export const sections: MotionModule = {
  init() {
    if (reducedMotion() || !document.querySelector('#top')) return;
    ctx = gsap.context(() => {
      hero();
      iniciacao();
      trajetoria();
      projetos();
      alem();
      contato();
    });
  },
  destroy() {
    cleanups.forEach((fn) => fn());
    cleanups = [];
    ctx?.revert();
    ctx = null;
    splits.forEach((s) => s.revert());
    splits = [];
  },
};
