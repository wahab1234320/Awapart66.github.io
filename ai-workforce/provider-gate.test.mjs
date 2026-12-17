import test from 'node:test';
import assert from 'node:assert/strict';
import {createProviderGate} from './provider-gate.mjs';
import {createSmartEngine} from './smart-engine.mjs';
const task={division:'manager',action:'summary',title:'Synthetic report'};
test('provider disabled without explicit approval',async()=>{let calls=0;const transport=async()=>{calls++;return {text:'Synthetic'};};await assert.rejects(createProviderGate({transport,enabled:true})({instruction:'test',input:'test'}));assert.equal(calls,0);});
test('synthetic provider contract works with engine',async()=>{const provider=createProviderGate({enabled:true,approved:true,transport:async()=>({text:'Synthetic report'})});const e=createSmartEngine({provider,maxCalls:1});assert.equal((await e.run(task,'Synthetic context',{approved:true})).text,'Synthetic report');});
test('input and output bounds',async()=>{const p=createProviderGate({enabled:true,approved:true,maxInput:10,maxOutput:2,transport:async()=>({text:'long'})});await assert.rejects(p({instruction:'1234567890',input:'x'}));await assert.rejects(p({instruction:'a',input:'b'}));});
