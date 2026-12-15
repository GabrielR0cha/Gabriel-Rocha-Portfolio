/**
 * "HUD" do header (spec §5.1): timecode REC que avança com a rolagem
 * (posição da página → 00:MM:SS:FF, 24 quadros por segundo) e barra de
 * progresso de leitura no topo. Só transform/textContent, a cada frame.
 */
import type { MotionModule } from './env';

/** Quantos pixels de rolagem valem 1 segundo de filme. */
const PX_PER_SECOND = 100;
const FPS = 24;

const pad = (n: number) => String(n).padStart(2, '0');

export function timecode(scrollY: number): string {
  const frames = Math.max(0, Math.floor((scrollY / PX_PER_SECOND) * FPS));
  const ff = frames % FPS;
  const totalSeconds = Math.floor(frames / FPS);
  const ss = totalSeconds % 60;
  const mm = Math.floor(totalSeconds / 60) % 60;
  const hh = Math.floor(totalSeconds / 3600);
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

let raf = 0;
let tcEl: HTMLElement | null = null;
let barEl: HTMLElement | null = null;
let last = '';

function render() {
  raf = 0;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (barEl) barEl.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  const tc = timecode(y);
  if (tcEl && tc !== last) {
    tcEl.textContent = tc;
    last = tc;
  }
}

const onScroll = () => {
  if (!raf) raf = requestAnimationFrame(render);
};

export const hud: MotionModule = {
  init() {
    tcEl = document.querySelector('[data-timecode]');
    barEl = document.querySelector('[data-progress]');
    last = '';
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    render();
  },
  destroy() {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  },
};
