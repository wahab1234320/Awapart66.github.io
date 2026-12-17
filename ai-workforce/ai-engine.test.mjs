import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDraft} from './ai-engine.mjs';
const task={division:'manager',action:'summary',title:'Laporan'};
test('draft only',async()=>assert.equal((await generateDraft(task,'Data sintetis',{provider:async()=> 'Draf laporan'})).status,'draft_review'));
test('no provider fails closed',async()=>assert.rejects(generateDraft(task,''),/Provider/));
test('sensitive actions blocked',async()=>assert.rejects(generateDraft({...task,division:'finance',action:'delete_data'},'',{provider:async()=>{throw Error('unexpected')}}),/tidak diizinkan/));
test('oversize context blocked',async()=>assert.rejects(generateDraft(task,'x'.repeat(12001),{provider:async()=>''}),/Konteks/));
test('empty result rejected',async()=>assert.rejects(generateDraft(task,'',{provider:async()=>''}),/Hasil/));
