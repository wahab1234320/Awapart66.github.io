import test from 'node:test';
import assert from 'node:assert/strict';
import {divisions} from './policy.mjs';
import {createSmartEngine} from './smart-engine.mjs';
import {createProviderGate} from './provider-gate.mjs';
test('all seven divisions use synthetic provider and remain draft only',async()=>{
 const seen=[];
 const provider=createProviderGate({enabled:true,approved:true,transport:async req=>{seen.push(req);return {text:'Synthetic draft'};}});
 const engine=createSmartEngine({provider,maxCalls:7});
 for(const [division,actions] of Object.entries(divisions)){
 const result=await engine.run({division,action:actions[0],title:'Synthetic task'},'Synthetic context',{approved:true});
 assert.equal(result.division,division);assert.equal(result.status,'draft_review');
 }
 assert.equal(seen.length,7);assert.equal(new Set(seen.map(x=>x.instruction)).size,7);
});
test('sensitive requests never reach transport',async()=>{
 let calls=0;
 const provider=createProviderGate({enabled:true,approved:true,transport:async()=>{calls++;return {text:'Synthetic'};}});
 const engine=createSmartEngine({provider,maxCalls:10});
 for(const [division,action] of [['it','deploy'],['cs','send_message'],['finance','change_finance'],['finance','delete_data'],['marketing','publish']]){
 await assert.rejects(engine.run({division,action,title:'Synthetic'},'Synthetic context',{approved:true}));
 }
 assert.equal(calls,0);
});
