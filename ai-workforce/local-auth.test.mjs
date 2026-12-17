import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalAuth} from './local-auth.mjs';
test('local sessions deny invalid credentials and expire',()=>{
 let time=0;const secret='x'.repeat(32);const a=createLocalAuth({accounts:[{username:'test',secret,role:'viewer'}],ttl:1000,now:()=>time});
 assert.equal(a.login('test','wrong'),null);assert.equal(a.permits('unknown','read'),false);
 const t=a.login('test',secret);assert.ok(t);assert.equal(a.permits(t,'read'),true);assert.equal(a.permits(t,'budget'),false);
 time=1000;assert.equal(a.permits(t,'read'),false);
 const t2=a.login('test',secret);a.logout(t2);assert.equal(a.permits(t2,'read'),false);
});
