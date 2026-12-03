import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [lightweight,premium]=await Promise.all([
  readFile('src/lightweight.css','utf8'),
  readFile('src/premium-refinements.css','utf8')
]);

assert.match(lightweight,/data-card-shape=standard\]\{--evola-card-radius:14px;--evola-item-radius:10px\}/,'Standard curve uses the compact profile.');
assert.match(lightweight,/data-card-shape=soft\]\{--evola-card-radius:28px;--evola-item-radius:18px\}/,'Soft curve uses the rounder profile.');
assert.match(premium,/data-icon-style=outline\] \[data-activity-category\][\s\S]*?background:transparent!important/,'Clean outline must remove activity icon fills.');
assert.match(premium,/data-icon-style=duotone\] \[data-activity-category\][\s\S]*?background:color-mix/,'Soft duotone must retain a tinted icon container.');
console.log('Appearance preference rendering checks passed');
const [catalog,styles,settings,launch]=await Promise.all(['src/catalog.ts','src/styles.css','src/Settings.tsx','src/launch-theme.js'].map(path=>readFile(path,'utf8')));
for(const key of ['lemon','noirgold','cobalt','moss','oxblood']){assert.match(catalog,new RegExp('\\b'+key+':'));assert.ok(styles.includes(`data-theme="${key}"`));assert.ok(launch.includes(`'${key}'`));}
for(const key of ['matcha','aurora','dune','lagoon','ember','mulberry'])assert.doesNotMatch(catalog,new RegExp('\\b'+key+':'));
for(const key of ['noirgold','cobalt','moss','oxblood'])assert.ok(settings.includes(`'${key}'`),'Dark themes are grouped as dark.');
const luminance=hex=>{const raw=hex.slice(1),full=raw.length===3?[...raw].map(c=>c+c).join(''):raw;const rgb=[0,2,4].map(i=>parseInt(full.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
for(const key of ['matcha','aurora','dune','lagoon','lemon','noirgold','cobalt','moss','oxblood']){const block=styles.match(new RegExp(`:root\\[data-theme="${key}"\\]\\s*\\{([^}]+)\\}`))[1],role=name=>block.match(new RegExp(`--theme-${name}:(#[0-9a-fA-F]{3,6})`))[1];assert.ok(contrast(role('text'),role('page'))>=4.5,`${key} text contrast`);assert.ok(contrast(role('accent'),role('on-accent'))>=4.5,`${key} button contrast`);}
