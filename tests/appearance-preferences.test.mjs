import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const [lightweight,premium]=await Promise.all([
  readFile('src/lightweight.css','utf8'),
  readFile('src/premium-refinements.css','utf8')
]);

assert.match(lightweight,/data-card-shape=soft\]\{--evola-card-radius:14px;--evola-item-radius:10px\}/,'Soft curve must retain its compact rounded profile.');
assert.match(lightweight,/data-card-shape=standard\]\{--evola-card-radius:28px;--evola-item-radius:18px\}/,'Standard curve must have a visibly different rounded profile.');
assert.match(premium,/data-icon-style=outline\] \[data-activity-category\][\s\S]*?background:transparent!important/,'Clean outline must remove activity icon fills.');
assert.match(premium,/data-icon-style=duotone\] \[data-activity-category\][\s\S]*?background:color-mix/,'Soft duotone must retain a tinted icon container.');
console.log('Appearance preference rendering checks passed');
