import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [css,liquid]=await Promise.all([readFile('src/premium-refinements.css','utf8'),readFile('src/liquid-navigation.css','utf8')]);
assert.match(css,/:root\[data-screen\] \.app-navigation\.bottom-navigation\.liquid-navigation \.navinner\{width:85%!important;max-width:360px!important;margin-inline:auto!important;justify-self:center\}/,'The pill is narrower and centered on all screens');
assert.match(liquid,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/,'Three navigation items share the available width');
assert.match(liquid,/height:62px;padding:0!important/,'The existing pill height is retained');
assert.match(liquid,/\.nav\{[^}]*min-height:44px!important/,'Navigation controls retain their minimum height');
for(const viewport of [320,360,375,390,414,428,768]){const appWidth=Math.min(viewport,650),contentWidth=appWidth-30,pillWidth=Math.min(contentWidth*.85,360);assert.ok(pillWidth/3>=44,`Each item stays at least 44px wide at ${viewport}px`);}
console.log('Narrow bottom navigation is centered, retains height and keeps three comfortable touch targets');
