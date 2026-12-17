import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,apply,view} from './control.mjs';
import {startScheduler} from './scheduler.mjs';
import {saveState,readState} from './state-backup.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('24 simulated hours, persisted restart and daily deduplication',()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-v29-')),file=join(dir,'state.json');
 let time=new Date('2026-12-17T00:59:00Z'),s=initial(),scheduler;
 try{
 apply(s,'pause',{paused:false},time);
 apply(s,'budget',{limit:100},time);
 apply(s,'division',{division:'manager',enabled:true,limit:100},time);
 apply(s,'schedule',{division:'manager',action:'summary',title:'Synthetic daily report',cost:100,time:'08:00'},time);
 saveState(file,s);
 const start=()=>startScheduler({getState:()=>s,persist:n=>{saveState(file,n);s=n;},now:()=>time});
 scheduler=start();
 for(let i=0;i<=1440;i++){
 time=new Date(Date.parse('2026-12-17T00:59:00Z')+i*60000);
 scheduler.cycle();scheduler.cycle();
 if(i===120){scheduler.stop();s=readState(file);scheduler=start();scheduler.cycle();}
 }
 assert.equal(s.tasks.length,1);
 time=new Date('2026-12-18T01:00:00Z');scheduler.cycle();
 assert.equal(s.tasks.length,2);
 assert.equal(view(s,time).spent,100);
 }finally{scheduler?.stop();rmSync(dir,{recursive:true,force:true});}
});
