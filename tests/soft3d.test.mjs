import assert from 'node:assert/strict';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
await build({stdin:{contents:"export * from './src/Soft3DIcon';export {activityIconChoices} from './src/catalog';export {initialState,normalizeState} from './src/domain';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'.test-build/soft3d.js',packages:'external',jsx:'automatic'});
const {Soft3DIcon,soft3DGeometry,activityIconChoices,initialState,normalizeState}=await import('../.test-build/soft3d.js');
for(const [name] of activityIconChoices)assert.ok(soft3DGeometry(name).includes('class="'),'Every catalog icon has shaded geometry');
assert.ok(soft3DGeometry('🧘').includes('<circle'),'Meditation uses a seated figure');
assert.ok(soft3DGeometry('📝').includes('<rect'),'Journal has a filled notebook');
const markup=renderToStaticMarkup(React.createElement(React.Fragment,null,React.createElement(Soft3DIcon,{name:'💧'}),React.createElement(Soft3DIcon,{name:'💧'})));
const ids=[...markup.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,4);assert.equal(new Set(ids).size,4,'Repeated icons have independent gradient IDs');
for(const ref of markup.matchAll(/url\(#([^\)]+)\)/g))assert.ok(ids.includes(ref[1]),'Every paint reference resolves');
for(const [from,to] of [['duotone','soft3d'],['soft3d','soft3d'],['outline','outline']]){
 const state=initialState();state.settings.iconStyle=from;
 assert.equal(normalizeState(state).settings.iconStyle,to);
}
console.log(`Soft 3D passed: ${activityIconChoices.length} catalog shapes, gradient isolation, valid references and legacy preference migration.`);
