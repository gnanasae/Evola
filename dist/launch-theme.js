// Restore appearance before the first stylesheet and React paint.
try {
  const settings=JSON.parse(localStorage.getItem('evola_v1')||'null')?.settings;
  const themes=['mint','ocean','lavender','dusk','aurora','sorbet','ink','glacier','matcha','rose','dune','orchid','lagoon','mono','cloud','ember','lemon','mulberry','noirgold'];
  if(settings&&themes.includes(settings.theme))document.documentElement.dataset.theme=settings.theme;
} catch { /* Storage can be unavailable; the default theme remains usable. */ }
