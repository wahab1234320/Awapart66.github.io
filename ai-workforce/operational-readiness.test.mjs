import test from 'node:test';
import assert from 'node:assert/strict';
import {assessReadiness,requiredChecks} from './operational-readiness.mjs';
test('missing evidence blocks release',()=>{const r=assessReadiness({offlineCI:{passed:true,reference:'synthetic'}});assert.equal(r.status,'HOLD');assert.equal(r.pending.length,5);});
test('empty references do not count',()=>{assert.equal(assessReadiness({offlineCI:{passed:true,reference:' '}}).pending.length,6);});
test('complete synthetic evidence still requires human review',()=>{const r=assessReadiness(Object.fromEntries(requiredChecks.map(k=>[k,{passed:true,reference:'synthetic test'}])));assert.equal(r.status,'REVIEW_REQUIRED');assert.equal(r.productionEnabled,false);assert.equal(r.providerEnabled,false);});
