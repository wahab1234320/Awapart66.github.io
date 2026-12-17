import test from 'node:test';
import assert from 'node:assert/strict';
import {createSmartEngine} from './smart-engine.mjs';
const task={division:'manager',action:'summary',title:'Synthetic report'};
test('disabled by default',async()=>{await assert.rejects(createSmartEngine().run(task,'test',{approved:true}));});
test('approval and call limit',async()=>{const e=createSmartEngine({provider:async()=> 'draft',maxCalls:1});await assert.rejects(e.run(task,'test'));assert.equal((await e.run(task,'test',{approved:true})).text,'draft');await assert.rejects(e.run(task,'test',{approved:true}));});
test('denied actions do not call provider',async()=>{const e=createSmartEngine({provider:async()=> 'draft',maxCalls:1});await assert.rejects(e.run({...task,action:'deploy'},'test',{approved:true}));assert.equal(e.status().calls,0);});
test('failed provider consumes attempt',async()=>{const e=createSmartEngine({provider:async()=>{throw Error('failed');},maxCalls:1});await assert.rejects(e.run(task,'test',{approved:true}));assert.equal(e.status().calls,1);});
test('context limit',async()=>{const e=createSmartEngine({provider:async()=> 'draft',maxCalls:1,maxInput:2});await assert.rejects(e.run(task,'test',{approved:true}));assert.equal(e.status().calls,0);});
