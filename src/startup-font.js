// Wait briefly for the bundled face used by app headings and the standard font.
// A deadline keeps first launch usable when a font request fails or stalls.
export async function waitForStartupFont(fonts, timeoutMs=1200) {
  if (!fonts || typeof fonts.load !== 'function') return;
  let timer;
  try {
    await Promise.race([
      Promise.resolve().then(() => fonts.load('300 16px "Evola Outfit"')).catch(() => {}),
      new Promise(resolve => { timer = setTimeout(resolve, timeoutMs); })
    ]);
  } finally { clearTimeout(timer); }
}
