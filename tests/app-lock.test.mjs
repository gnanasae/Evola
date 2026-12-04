import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/AppLock.tsx'],bundle:true,platform:'node',format:'esm',outfile:'.test-build/app-lock.js',external:['react']});
const {derive,verify,validPin}=await import('../.test-build/app-lock.js');
const salt=new Uint8Array(16).fill(7),hash=await derive('correct horse',salt),lock={salt:Array.from(salt),hash:Array.from(hash)};
assert.equal(await verify('correct horse',lock),true);assert.equal(await verify('wrong password',lock),false);
assert.notDeepEqual(await derive('correct horse',new Uint8Array(16).fill(8)),hash);
assert.equal(validPin('0123'),true);for(const value of ['123','12345','abcd','12 3'])assert.equal(validPin(value),false);
console.log('Device lock and PIN checks passed');
