// Restore appearance before the first stylesheet and React paint.
try {
  const settings=JSON.parse(localStorage.getItem('evola_v1')||'null')?.settings;
  const themes=['mint','ocean','lavender','dusk','aurora','sorbet','ink','glacier','matcha','rose','dune','orchid','lagoon','mono','cloud','ember','lemon','mulberry','noirgold'];
  const retired={matcha:'mint',aurora:'lavender',dune:'sorbet',lagoon:'ink'};
  const theme=retired[settings?.theme]??settings?.theme;
  if(themes.includes(theme))document.documentElement.dataset.theme=theme;
} catch { /* Storage can be unavailable; the default theme remains usable. */ }
