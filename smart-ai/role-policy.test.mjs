import test from 'node:test';
import assert from 'node:assert/strict';
import {allowedDivisions,canDraft,capabilities} from './role-policy.mjs';
test('super admin has seven divisions',()=>assert.equal(allowedDivisions('super_admin').length,7));
test('admin cannot access IT or security',()=>{assert.equal(canDraft('admin','it'),false);assert.equal(canDraft('admin','security'),false)});
test('owner and customer isolated',()=>{assert.deepEqual(allowedDivisions('owner'),['owner_summary']);assert.deepEqual(allowedDivisions('customer'),['customer_assistant'])});
test('unknown roles denied',()=>{for(const role of [null,undefined,'constructor','__proto__',''])assert.deepEqual(allowedDivisions(role),[])});
test('returned arrays cannot mutate policy',()=>{allowedDivisions('customer').push('finance');assert.equal(canDraft('customer','finance'),false)});
test('production capabilities disabled',()=>assert.deepEqual(capabilities,{provider:false,productionData:false,externalActions:false}));
