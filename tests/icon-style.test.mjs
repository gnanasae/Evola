import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
await build({entryPoints:['src/domain.ts'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/icon-domain.js'});
const {initialState,normalizeState}=await import('../.test-build/icon-domain.js');
for(const [old,expected] of [['outline','outline'],['duotone','duotone'],['soft3d','duotone'],['soft2d','duotone']]){
 const state=initialState();state.settings.iconStyle=old;assert.equal(normalizeState(state).settings.iconStyle,expected);
}
const ui=await readFile('src/ui.tsx','utf8');assert.doesNotMatch(ui,/Soft3D|fluent3d/);
const settings=await readFile('src/Settings.tsx','utf8');assert.match(settings,/value:'outline',name:'Clean outline'/);assert.match(settings,/value:'duotone',name:'Soft duotone'/);assert.doesNotMatch(settings,/Soft 3D/);
console.log('Icon styles and legacy preference migration passed');


const premium=await readFile('src/premium-refinements.css','utf8');
assert.match(premium,/:root\[data-icon-style\] \.liquid-navigation \.nav \.activity-svg \*\{fill:none!important\}/,'Navigation icon shapes must stay unfilled for either icon preference');
assert.match(premium,/:root\[data-icon-style\] \.liquid-navigation \.nav \.activity-svg\{stroke:currentColor!important\}/,'Navigation icons retain theme-aware strokes');
