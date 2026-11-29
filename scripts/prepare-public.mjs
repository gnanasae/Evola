import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
await mkdir('public',{recursive:true});
for(const name of ['notification-worker.js','icons-license.txt','fonts','app-icons','manifests','icons','evola-logo.svg','favicon.ico','manifest.webmanifest','launch-theme.js'])await cp('src/'+name,'public/'+name,{recursive:true});
const notices=['Evola runtime dependencies: third-party license notices.'];
for(const name of ['react','react-dom','scheduler']){
  const pkg=JSON.parse(await readFile('node_modules/'+name+'/package.json','utf8'));
  notices.push(name+' '+pkg.version+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8'));
}
notices.push('Bundled icons: see icons-license.txt. Fonts: see fonts/OFL-Inter.txt, fonts/OFL-Outfit.txt, fonts/OFL-Manrope.txt, fonts/OFL-DMSans.txt and fonts/OFL-Quicksand.txt.');
await writeFile('public/third-party-notices.txt',notices.join('\n\n'));
