/** Lightbox das galerias: <dialog> nativo, teclado (← → Esc) e deslizar no toque. */
export function initLightboxes() {
  document.querySelectorAll<HTMLElement>('[data-gallery]').forEach((root) => {
    if (root.dataset.galleryReady) return;
    root.dataset.galleryReady = '1';

    const dialog = root.querySelector<HTMLDialogElement>('[data-lightbox]');
    const img = root.querySelector<HTMLImageElement>('[data-lightbox-img]');
    const alt = root.querySelector<HTMLElement>('[data-lightbox-alt]');
    const counter = root.querySelector<HTMLElement>('[data-lightbox-counter]');
    const thumbs = [...root.querySelectorAll<HTMLButtonElement>('[data-lightbox-index]')];
    if (!dialog || !img || thumbs.length === 0) return;

    let index = 0;
    let opener: HTMLElement | null = null;

    const show = (i: number) => {
      index = (i + thumbs.length) % thumbs.length;
      const t = thumbs[index];
      img.src = t.dataset.full ?? '';
      img.alt = t.dataset.alt ?? '';
      if (alt) alt.textContent = t.dataset.alt ?? '';
      if (counter) counter.textContent = `${index + 1} / ${thumbs.length}`;
    };

    thumbs.forEach((t, i) =>
      t.addEventListener('click', () => {
        opener = t;
        show(i);
        dialog.showModal();
      }),
    );

    root.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => show(index - 1));
    root.querySelector('[data-lightbox-next]')?.addEventListener('click', () => show(index + 1));
    root.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());

    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });

    // Clique fora da foto fecha.
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || (e.target as HTMLElement).classList.contains('lightbox__figure')) dialog.close();
    });

    dialog.addEventListener('close', () => opener?.focus());

    // Deslizar (toque/caneta).
    let startX = 0;
    let startY = 0;
    dialog.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      startY = e.clientY;
    });
    dialog.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    });
  });
}
