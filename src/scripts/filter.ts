/** Filtro das listas: liga cada [data-filter] ao seu [data-filter-list]. */
export function initFilters() {
  document.querySelectorAll<HTMLElement>('[data-filter]').forEach((bar) => {
    if (bar.dataset.filterReady) return;
    bar.dataset.filterReady = '1';

    const list = document.querySelector<HTMLElement>(`[data-filter-list="${bar.dataset.filter}"]`);
    const count = bar.querySelector<HTMLElement>('[data-filter-count]');
    if (!list) return;
    const items = [...list.querySelectorAll<HTMLElement>('[data-filter-tags]')];
    const buttons = [...bar.querySelectorAll<HTMLButtonElement>('[data-filter-value]')];

    const apply = (value: string) => {
      let shown = 0;
      for (const item of items) {
        const tags = (item.dataset.filterTags ?? '').split('|');
        const match = !value || tags.includes(value);
        item.hidden = !match;
        if (match) shown++;
      }
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.filterValue === value));
      if (count) count.textContent = `${shown} ${shown === 1 ? count.dataset.singular : count.dataset.plural}`;
    };

    for (const b of buttons) b.addEventListener('click', () => apply(b.dataset.filterValue ?? ''));
  });
}
