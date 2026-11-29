import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [settings,styles]=await Promise.all([
  readFile('src/Settings.tsx','utf8'),
  readFile('src/lightweight.css','utf8')
]);

assert.ok(settings.includes("'settings-link'+(value?'':' settings-link--no-value')"),'Rows without a secondary value must opt out of the reserved value column.');
assert.match(styles,/\.settings-link--no-value\{grid-template-columns:minmax\(0,1fr\) 18px\}/,'Empty-value rows use label and chevron columns only.');
assert.match(styles,/\.settings-link--no-value>\.settings-link-value\{display:none\}/,'Empty value elements cannot take visual space.');
assert.match(styles,/\.settings-link-value\{[^}]*white-space:nowrap/,'Values must remain on one line at narrow widths.');
assert.doesNotMatch(settings,/settings-row-icon/,'Settings rows stay text-led and minimal.');
console.log('Settings mobile row layout passed');
