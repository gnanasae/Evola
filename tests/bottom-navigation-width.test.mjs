import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const [css,liquid,transition,app]=await Promise.all([readFile('src/premium-refinements.css','utf8'),readFile('src/liquid-navigation.css','utf8'),readFile('src/navigation-transition.css','utf8'),readFile('src/App.tsx','utf8')]);
assert.match(css,/liquid-navigation\{display:flex!important;align-items:center;justify-content:center;gap:8px;padding:8px 0 4px 4px!important\}/,'The main navigation and separate action share the bottom row');
assert.match(css,/\.navinner\{flex:1 1 0;min-width:0;width:auto!important/,'The main pill flexes to fit');
assert.match(css,/\.nav-add-action\{[^}]*min-width:74px;min-height:62px/,'The separate action retains a comfortable touch target');
assert.match(css,/\.nav-label\{display:block!important/,'Navigation labels are visible');
assert.match(liquid,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/,'Three destinations share the main pill');
for(const label of ['Home','Progress','Settings'])assert.ok(app.includes(`<span className="nav-label">${label}</span>`),`${label} is labeled`);
assert.ok(app.includes("challengeMode?'New challenge':'Add activity'"));
assert.ok(app.includes("data-add-visible={route.name==='home'}"),'The add action is available only on Home');
assert.ok(app.includes("className=\"nav-add-slot\" aria-hidden={route.name!=='home'} inert={route.name!=='home'}"),'The offscreen action is immediately removed from accessibility and keyboard navigation');
assert.match(transition,/\[data-add-visible="false"\][^{]*\{[^}]*padding-right:\s*max\(15px,\s*env\(safe-area-inset-right,\s*0px\)\)/s,'The expanded navigation stays inside the right safe area');
assert.match(transition,/\[data-add-visible="false"\] \.nav-add-slot\s*\{[^}]*flex-basis:\s*0;[^}]*margin-left:\s*0/s,'The navigation expands into the space vacated by the add action');
assert.match(transition,/\[data-add-visible="false"\] \.nav-add-action\s*\{[^}]*opacity:\s*0;[^}]*transform:\s*translateX\(100%\);[^}]*pointer-events:\s*none/s,'The add action exits to the right and cannot be clicked');
assert.match(transition,/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*transition:\s*none/,'Reduced motion disables the transition');
for(const viewport of [320,360,375,390,414,428]){const available=viewport-30-4-8-Math.max(74,Math.min((viewport-30)*.22,94));assert.ok(available/3>=44,`Each navigation destination fits at ${viewport}px`)}
console.log('Main navigation and separate action retain labels and touch targets on narrow screens');
