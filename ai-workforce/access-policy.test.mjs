import test from 'node:test';
import assert from 'node:assert/strict';
import {permits} from './access-policy.mjs';
test('viewer is read only',()=>{assert.equal(permits('viewer','read'),true);assert.equal(permits('viewer','task'),false);});
test('operator cannot change budget or approve',()=>{assert.equal(permits('operator','task'),true);for(const c of ['budget','approve','division','pause'])assert.equal(permits('operator',c),false);});
test('admin can pause but cannot execute external actions',()=>{assert.equal(permits('admin','pause'),true);for(const c of ['deploy','delete_data','publish','send_message','unknown'])assert.equal(permits('admin',c),false);});
test('unknown role denied',()=>{assert.equal(permits('unknown','read'),false);assert.equal(permits('unknown','task'),false);});
