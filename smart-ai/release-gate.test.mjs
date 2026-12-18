import test from 'node:test';
import assert from 'node:assert/strict';
import {assessRelease,requiredChecks} from './release-gate.mjs';
test('missing evidence holds release',()=>{const r=assessRelease();assert.equal(r.status,'HOLD');assert.equal(r.missing.length,7)});
test('unreferenced evidence is insufficient',()=>assert.equal(assessRelease({deviceTest:{passed:true}}).missing.length,7));
test('complete evidence still requires review',()=>{const r=assessRelease(Object.fromEntries(requiredChecks.map(k=>[k,{passed:true,reference:'synthetic test'}])));assert.equal(r.status,'REVIEW_REQUIRED');assert.equal(r.productionEnabled,false);assert.equal(r.providerEnabled,false)});
