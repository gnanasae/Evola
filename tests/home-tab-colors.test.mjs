import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [styles,css]=await Promise.all([readFile('src/styles.css','utf8'),readFile('src/premium-refinements.css','utf8')]);
assert.match(css,/home-tabs \.home-tab\[aria-selected=true\]\{background:color-mix\(in srgb,var\(--theme-page\) 94%,white\)/);
assert.match(css,/home-tabs \.home-tab\[aria-selected=true\] \.home-tab-count\{background:color-mix/);
const themes=['mint','ocean','lavender','dusk','paper','ink','glacier','rose','orchid','mono','cloud','lemon','noirgold','cobalt'],dark=new Set(['dusk','ink','orchid','mono','noirgold','cobalt']);
function rgb(hex){let h=hex.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}
for(const theme of themes){const pattern=theme==='mint'?/:root\s*\{\s*color-scheme:\s*light;([^}]+)\}/:new RegExp(':root\\[data-theme="'+theme+'"\\]\\s*\\{([^}]+)\\}');const block=styles.match(pattern)?.[1];assert.ok(block,theme);const color=name=>{const value=block.match(new RegExp('--theme-'+name+':\\s*(#[0-9a-fA-F]{3,6})'))?.[1];assert.ok(value,theme+' '+name);return rgb(value)};const page=color('page'),accent=color('accent'),text=color('text');const outer=page.map((v,i)=>v*.92+accent[i]*.08),active=page.map((v,i)=>dark.has(theme)?v*.8+text[i]*.2:v*.94+255*.06);const difference=outer.reduce((sum,v,i)=>sum+Math.abs(v-active[i]),0)/3;assert.ok(difference>=10,theme+' selected segment should differ from the track');}
console.log('Home tab selected fill and count styles checked across all 14 themes');
