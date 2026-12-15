/**
 * Barra de status do header (estilo editor): "main · Ln N · P%" — a linha
 * segue a rolagem e o % é o progresso de leitura; mais a barra verde no topo.
 * Só transform/textContent, a cada frame.
 */
import type { MotionModule } from './env';

/** Pixels de rolagem por "linha" do editor. */
const PX_PER_LINE = 24;

let raf = 0;
let lnEl: HTMLElement | null = null;
let pctEl: HTMLElement | null = null;
let barEl: HTMLElement | null = null;
let last = '';

function render() {
  raf = 0;
  const y = Math.max(0, window.scrollY);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(1, y / max) : 0;
  if (barEl) barEl.style.transform = `scaleX(${p})`;
  const ln = String(Math.floor(y / PX_PER_LINE) + 1);
  const pct = String(Math.round(p * 100));
  const key = `${ln}|${pct}`;
  if (key !== last) {
    if (lnEl) lnEl.textContent = ln;
    if (pctEl) pctEl.textContent = pct;
    last = key;
  }
}

const onScroll = () => {
  if (!raf) raf = requestAnimationFrame(render);
};

export const hud: MotionModule = {
  init() {
    lnEl = document.querySelector('[data-status-ln]');
    pctEl = document.querySelector('[data-status-pct]');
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
