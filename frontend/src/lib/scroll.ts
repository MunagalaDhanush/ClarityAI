/** Scroll a box so an item inside it can be seen. Leaves the page and other boxes alone. */
export function bringIntoView(box: HTMLElement, item: HTMLElement) {
  const b = box.getBoundingClientRect(), i = item.getBoundingClientRect();
  if (i.top >= b.top + 24 && i.bottom <= b.bottom - 24) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollTo({ top: box.scrollTop + i.top - b.top - Math.min(box.clientHeight / 3, 160), behavior: calm ? 'auto' : 'smooth' });
}
