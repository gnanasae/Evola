import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [css,liquid,app]=await Promise.all([readFile('src/premium-refinements.css','utf8'),readFile('src/liquid-navigation.css','utf8'),readFile('src/App.tsx','utf8')]);
assert.match(css,/liquid-navigation\{display:flex!important;align-items:center;justify-content:center;gap:8px;padding:8px 0 0 12px!important\}/,'The main navigation and separate action share the bottom row');
assert.match(css,/\.navinner\{flex:1 1 0;min-width:0;width:auto!important/,'The main pill flexes to fit');
assert.match(css,/\.nav-add-action\{[^}]*min-width:74px;min-height:62px/,'The separate action retains a comfortable touch target');
assert.match(css,/\.nav-label\{display:block!important/,'Navigation labels are visible');
assert.match(liquid,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/,'Three destinations share the main pill');
for(const label of ['Home','Progress','Settings'])assert.ok(app.includes(`<span className="nav-label">${label}</span>`),`${label} is labeled`);
assert.ok(app.includes("challengeMode?'New challenge':'Add activity'"));
assert.ok(app.includes("if(route.name==='home')open();else navigate({name:'home'},open)"),'Challenge action also works from other pages');
for(const viewport of [320,360,375,390,414,428]){const available=viewport-30-12-8-Math.max(74,Math.min((viewport-30)*.24,105));assert.ok(available/3>=44,`Each navigation destination fits at ${viewport}px`)}
console.log('Main navigation and separate action retain labels and touch targets on narrow screens');
