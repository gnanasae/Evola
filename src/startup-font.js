// Wait briefly for the bundled face used by app headings and the standard font.
// A deadline keeps first launch usable when a font request fails or stalls.
export async function waitForStartupFont(fonts, timeoutMs=400) {
  if (!fonts || typeof fonts.load !== 'function') return;
  try { if (typeof fonts.check === 'function' && fonts.check('300 16px "Evola Outfit"')) return; } catch { /* Fall back to loading when the browser cannot check. */ }
  let timer;
  try {
    await Promise.race([
      Promise.resolve().then(() => fonts.load('300 16px "Evola Outfit"')).catch(() => {}),
      new Promise(resolve => { timer = setTimeout(resolve, timeoutMs); })
    ]);
  } finally { clearTimeout(timer); }
}
