import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir} from 'node:fs/promises';
await mkdir('.test-build',{recursive:true});
await build({entryPoints:['src/menu-position.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/menu-position.mjs'});
const {menuPosition,activityMenuPosition,menuKeyIndex}=await import('../.test-build/menu-position.mjs');
const viewport={left:0,top:0,width:390,height:844},menu={width:180,height:210};
assert.deepEqual(menuPosition({left:340,right:380,top:100,bottom:144},menu,viewport),{left:198,top:148});
assert.deepEqual(menuPosition({left:340,right:380,top:760,bottom:804},menu,viewport),{left:198,top:546});
assert.deepEqual(menuPosition({left:0,right:20,top:2,bottom:42},menu,viewport),{left:12,top:46});
assert.deepEqual(menuPosition({left:240,right:270,top:370,bottom:410},{width:150,height:120},{left:20,top:40,width:280,height:400}),{left:120,top:246});
console.log('Action popover placement respects viewport edges, flip and visual viewport offsets');
assert.deepEqual(activityMenuPosition({top:320},{top:300,bottom:800},{top:0,bottom:844},220),{top:0,maxHeight:492},'Top activity keeps the menu near its row');
assert.deepEqual(activityMenuPosition({top:760},{top:300,bottom:800},{top:0,bottom:844},220),{top:-184,maxHeight:492},'Bottom activity places the menu above the clipped edge');
assert.deepEqual(activityMenuPosition({top:390},{top:300,bottom:450},{top:0,bottom:844},240),{top:-86,maxHeight:142},'A short list makes the menu scroll within the visible space');
assert.deepEqual(activityMenuPosition({top:400},{top:300,bottom:800},{top:350,bottom:600},200),{top:-4,maxHeight:242},'Visual viewport offsets constrain the menu');
for(const height of [90,220,330])for(const top of [80,180,300,440]){
 const bounds={top:80,bottom:500},result=activityMenuPosition({top},bounds,bounds,height),visibleHeight=Math.min(height,result.maxHeight),actualTop=top+result.top;
 assert.ok(actualTop>=bounds.top+4&&actualTop+visibleHeight<=bounds.bottom-4,'Menu remains within the list on each screen size');
}
console.log('Activity menus stay in the scroll viewport, including small screens and zoomed viewports');
assert.equal(menuKeyIndex('ArrowDown',-1,5),0);
assert.equal(menuKeyIndex('ArrowDown',4,5),0);
assert.equal(menuKeyIndex('ArrowUp',0,5),4);
assert.equal(menuKeyIndex('Home',3,5),0);
assert.equal(menuKeyIndex('End',1,5),4);
assert.equal(menuKeyIndex('Escape',1,5),null);
assert.equal(menuKeyIndex('ArrowDown',-1,0),null);
console.log('Activity menu keyboard navigation wraps and handles empty menus');
