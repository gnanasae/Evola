import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [styles,css]=await Promise.all([readFile('src/styles.css','utf8'),readFile('src/premium-refinements.css','utf8')]);
assert.match(css,/home-tabs \.home-tab\[aria-selected=true\]\{background:color-mix\(in srgb,var\(--theme-page\) 94%,white\)/);
assert.match(css,/home-tabs \.home-tab\[aria-selected=true\] \.home-tab-count\{background:color-mix/);
const themes=['mint','ocean','lavender','dusk','paper','ink','glacier','rose','orchid','mono','cloud','lemon','noirgold','cobalt'],dark=new Set(['dusk','ink','orchid','mono','noirgold','cobalt']);
function rgb(hex){let h=hex.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));}
for(const theme of themes){const pattern=theme==='mint'?/:root\s*\{\s*color-scheme:\s*light;([^}]+)\}/:new RegExp(':root\\[data-theme="'+theme+'"\\]\\s*\\{([^}]+)\\}');const block=styles.match(pattern)?.[1];assert.ok(block,theme);const color=name=>{const value=block.match(new RegExp('--theme-'+name+':\\s*(#[0-9a-fA-F]{3,6})'))?.[1];assert.ok(value,theme+' '+name);return rgb(value)};const page=color('page'),accent=color('accent'),text=color('text');const outer=page.map((v,i)=>v*.92+accent[i]*.08),active=page.map((v,i)=>dark.has(theme)?v*.8+text[i]*.2:v*.94+255*.06);const difference=outer.reduce((sum,v,i)=>sum+Math.abs(v-active[i]),0)/3;assert.ok(difference>=10,theme+' selected segment should differ from the track');}
console.log('Home tab selected fill and count styles checked across all 14 themes');

assert.match(css,/\.home-tab-track\{[^}]*grid-template-columns:repeat\(2,1fr\)[^}]*width:max-content/,'Equal segments retain their size when the tab strip scrolls');
assert.match(css,/\.home-tab-track::before\{[^}]*width:calc\(\(100% - 8px\)\/2\)[^}]*transition:transform 220ms/,'The capsule slides between equal segments');
assert.match(css,/\.home-tab-track\[data-active=completed\]::before\{transform:translateX\(100%\)\}/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.home-tab-track::before\{transition:none\}/);
assert.match(css,/data-color-mode=dark\] \.home-tab-track::before\{background:color-mix/,'Dark themes retain a visible selected surface');
assert.match(css,/\.home-tabs \.home-tab\[aria-selected=true\]\{background:transparent\}/,'The moving surface remains visible under the selected tab');
console.log('Soft capsule sizes, theme surfaces and reduced-motion behavior passed');

// Solid surfaces must use each theme's contrasting text color.
function luminance(v){return v.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0)}
for(const theme of themes){const pattern=theme==='mint'?/:root\s*\{\s*color-scheme:\s*light;([^}]+)\}/:new RegExp(':root\\[data-theme="'+theme+'"\\]\\s*\\{([^}]+)\\}');const block=styles.match(pattern)?.[1];const read=name=>rgb(block.match(new RegExp('--theme-'+name+':\\s*(#[0-9a-fA-F]{3,6})'))[1]);const a=luminance(read('accent')),b=luminance(read('on-accent'));assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,theme+' solid contrast');}
assert.match(css,/data-highlight-style=solid/);
console.log('Solid highlight contrast checked across all theme palettes');

// Check both the existing palette and its generated opposite-mode palette.
const mix=(a,b,weight)=>a.map((v,i)=>v*weight+b[i]*(1-weight));
const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
for(const theme of themes){const pattern=theme==='mint'?/:root\s*\{\s*color-scheme:\s*light;([^}]+)\}/:new RegExp(':root\\[data-theme="'+theme+'"\\]\\s*\\{([^}]+)\\}');const block=styles.match(pattern)?.[1];const read=name=>rgb(block.match(new RegExp('--theme-'+name+':\\s*(#[0-9a-fA-F]{3,6})'))[1]);const seed=read('accent');const page=dark.has(theme)?mix(seed,[255,255,255],.08):mix(seed,[16,19,22],.16),accent=dark.has(theme)?mix(seed,[0,0,0],.4):mix(seed,[255,255,255],.38),text=dark.has(theme)?[35,41,41]:[243,247,244],onAccent=dark.has(theme)?[255,255,255]:[16,32,24];assert.ok(contrast(page,text)>=4.5,theme+' paired page contrast');assert.ok(contrast(accent,onAccent)>=4.5,theme+' paired accent contrast');}
console.log('Paired light and dark palette contrast checked for 14 themes');
