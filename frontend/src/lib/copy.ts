/** Copy text. Falls back to the older way where the newer one is blocked. */
export async function copy(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
  const box = document.createElement('textarea');
  box.value = text; document.body.append(box); box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
