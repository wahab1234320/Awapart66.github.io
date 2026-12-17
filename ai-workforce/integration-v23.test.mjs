import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,apply,view} from './control.mjs';
import {startScheduler} from './scheduler.mjs';
import {createSmartEngine} from './smart-engine.mjs';
import {divisions} from './policy.mjs';
const now=new Date('2026-12-17T02:00:00Z');
function fixture(){let s=initial();apply(s,'pause',{paused:false},now);apply(s,'budget',{limit:700},now);for(const division of Object.keys(divisions))apply(s,'division',{division,enabled:true,limit:100},now);return s;}
test('seven scheduled divisions produce bounded simulated drafts',async()=>{
 let s=fixture();for(const [division,actions] of Object.entries(divisions))apply(s,'schedule',{division,action:actions[0],title:'Synthetic '+division,cost:100,time:'08:00'},now);
 const scheduler=startScheduler({getState:()=>s,persist:n=>{s=n},now:()=>now});
 try{scheduler.cycle();scheduler.cycle();assert.equal(s.tasks.length,7);assert.equal(view(s,now).spent,700);
 const engine=createSmartEngine({maxCalls:7,provider:async()=> 'Synthetic draft'});
 for(const task of s.tasks){assert.equal(task.status,'simulated');assert.equal((await engine.run(task,'Synthetic data',{approved:true})).status,'draft_review');}
 assert.equal(engine.status().calls,7);await assert.rejects(engine.run(s.tasks[0],'Synthetic',{approved:true}));
 }finally{scheduler.stop();}
});
test('pause prevents scheduler from creating tasks',()=>{let s=fixture();apply(s,'schedule',{division:'manager',action:'summary',title:'Test',cost:100,time:'08:00'},now);apply(s,'pause',{paused:true},now);const scheduler=startScheduler({getState:()=>s,persist:n=>{s=n},now:()=>now});try{scheduler.cycle();assert.equal(s.tasks.length,0);}finally{scheduler.stop();}});
test('budget blocks scheduled task before draft stage',()=>{const s=fixture();apply(s,'budget',{limit:0},now);apply(s,'schedule',{division:'manager',action:'summary',title:'Test',cost:100,time:'08:00'},now);apply(s,'tick',{},now);assert.equal(s.tasks[0].status,'queued');assert.equal(view(s,now).spent,0);});
test('sensitive action cannot enter draft engine even after manual approval',async()=>{const s=fixture();apply(s,'task',{division:'finance',action:'change_finance',title:'Correction',cost:0},now);apply(s,'approve',{id:s.tasks[0].id,reason:'Manual review'},now);const e=createSmartEngine({maxCalls:1,provider:async()=> 'draft'});await assert.rejects(e.run(s.tasks[0],'Synthetic',{approved:true}));assert.equal(e.status().calls,0);});
