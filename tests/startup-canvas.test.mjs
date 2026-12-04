import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const html=readFileSync('dist/index.html','utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(source,'bootstrap is inline');
assert.ok(html.includes(`'sha256-${createHash('sha256').update(source).digest('base64')}'`),'CSP permits exact bootstrap');
const themes=['mint','ocean','lavender','dusk','paper','ink','glacier','rose','orchid','mono','cloud','lemon','noirgold','cobalt'];
for(const theme of themes.filter(t=>t!=='mint')) assert.ok(html.includes(`data-theme=${theme}`),`missing initial canvas for ${theme}`);
const root={dataset:{},style:{setProperty(){}}},meta={content:''};
const document={documentElement:root,querySelector:()=>meta,createElement:()=>({}),head:{appendChild(){}}};
vm.runInNewContext(source,{document,localStorage:{getItem:()=>JSON.stringify({settings:{theme:'ink',cardStyle:'porcelain'}})},getComputedStyle:()=>({getPropertyValue:()=> '#111828'})});
assert.equal(root.dataset.theme,'ink');assert.equal(root.dataset.cardStyle,'porcelain');assert.equal(meta.content,'#111828');
for(const [oldTheme,expected] of [['sorbet','paper'],['dune','paper'],['ember','noirgold'],['mulberry','orchid'],['moss','noirgold'],['oxblood','orchid']]){vm.runInNewContext(source,{document,localStorage:{getItem:()=>JSON.stringify({settings:{theme:oldTheme}})},getComputedStyle:()=>({getPropertyValue:()=> '#111828'})});assert.equal(root.dataset.theme,expected,'Legacy theme matches startup normalization');}
console.log('Initial canvas themes, saved settings, and CSP hash passed');
