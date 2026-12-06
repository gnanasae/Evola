// Restore appearance before the first stylesheet and React paint.
try {
  const settings=JSON.parse(localStorage.getItem('evola_v1')||'null')?.settings;
  const themes=['mint','ocean','lavender','dusk','aurora','paper','ink','glacier','matcha','rose','dune','orchid','lagoon','mono','cloud','lemon','noirgold','cobalt'];
  const retired={matcha:'mint',aurora:'lavender',dune:'paper',sorbet:'paper',lagoon:'ink',ember:'noirgold',mulberry:'orchid',moss:'noirgold',oxblood:'orchid'};
  const theme=retired[settings?.theme]??settings?.theme;
  const root=document.documentElement;
  if(themes.includes(theme))root.dataset.theme=theme;
  root.dataset.colorMode=['light','dark'].includes(settings?.colorMode)?settings.colorMode:(['dusk','ink','orchid','lagoon','mono','noirgold','cobalt'].includes(theme)?'dark':'light');
  root.dataset.highlightStyle=settings?.highlightStyle==='solid'?'solid':'soft';
  if(['outlined','tonal','porcelain','frost'].includes(settings?.cardStyle))root.dataset.cardStyle=settings.cardStyle;
  const meta=document.querySelector('meta[name=theme-color]');
  if(meta)meta.content=getComputedStyle(root).getPropertyValue('--launch-page').trim()||'#f3f8f5';
  const fonts={system:"'Evola Outfit',-apple-system,BlinkMacSystemFont,sans-serif",classic:"Georgia,'Times New Roman',serif",handwritten:"'Segoe Print','Bradley Hand',cursive",mono:"'SFMono-Regular',Consolas,'Courier New',monospace"};
  const scales={small:.94,standard:1,large:1.12,extra:1.24};
  const font=Object.hasOwn(fonts,settings?.fontStyle)?settings.fontStyle:'system';
  const size=Object.hasOwn(scales,settings?.fontSize)?settings.fontSize:'standard';
  root.dataset.fontStyle=font;root.dataset.fontSize=size;
  root.style.setProperty('--app-font',fonts[font]);root.style.setProperty('--font-scale',String(scales[size]));
  {const link=document.createElement('link');link.rel='preload';link.as='font';link.type='font/ttf';link.crossOrigin='anonymous';link.href='/fonts/outfit-light.ttf';document.head.appendChild(link);}
} catch { /* Storage can be unavailable; the default theme remains usable. */ }
