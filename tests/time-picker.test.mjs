import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir} from 'node:fs/promises';
await mkdir('.test-build',{recursive:true});
await build({entryPoints:['src/TimePickerRow.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/time-picker.js',external:['react']});
const {pickerTimeValue}=await import('../.test-build/time-picker.js');
for(const [hour,minute,period,format,expected] of [[12,0,'AM','12','00:00'],[12,5,'PM','12','12:05'],[1,9,'PM','12','13:09'],[23,59,'AM','24','23:59'],[0,7,'AM','24','00:07']])assert.equal(pickerTimeValue(hour,minute,period,format),expected);
console.log('Centered time picker conversion checks passed');
