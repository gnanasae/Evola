import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [css,activities,settings,challenge]=await Promise.all([
  readFile('src/premium-refinements.css','utf8'),
  readFile('src/Activities.tsx','utf8'),
  readFile('src/Settings.tsx','utf8'),
  readFile('src/Challenges.tsx','utf8')
]);
assert.match(activities,/editor-schedule-row picker-row/);
assert.match(activities,/editor-time picker-row/);
assert.equal((settings.match(/notification-time picker-row/g)||[]).length,2);
assert.match(css,/\.picker-row:focus-within\{outline:none\}/);
assert.match(css,/\.picker-row:has\(input:is\(\[type=date\],\[type=time\]\):focus-visible\)\{[^}]*inset 0 0 0 2px var\(--theme-accent\)/);
for(const position of ['first-child','last-child','only-child']){
  assert.ok(css.includes('>.picker-row:'+position),position+' picker row follows its group corners');
}
assert.match(css,/\.settings-group>\.settings-link:focus-visible\{outline:none!important;box-shadow:inset/);
assert.match(css,/settings-sheet-options\.icon-style-options button\[aria-pressed=true\]:focus-visible\{border-color:transparent!important;box-shadow:inset/);
assert.match(challenge,/challenge-create-row/);
assert.match(css,/challenge-create-row:has\(input:focus-visible\)\{box-shadow:inset/);
assert.match(challenge,/challenge-create-row challenge-date-row/,'The challenge date row is a visible picker target');
assert.match(css,/challenge-create \.challenge-date-row input\{position:absolute;inset:0;width:100%;height:100%/,'Challenge date input covers its row');
assert.match(css,/\.editor-name:focus-within\{outline:none;border-color:var\(--theme-accent\)!important/);
console.log('Focus boundary rules cover picker rows, grouped settings, selection sheets, editor and challenge fields');
