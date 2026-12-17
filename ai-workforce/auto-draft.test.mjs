import test from 'node:test';
import assert from 'node:assert/strict';
import {startAutoDraft} from './auto-draft.mjs';
import {createSmartEngine} from './smart-engine.mjs';
test('automatic preview once, only when enabled and unpaused',async()=>{
 let s={paused:true,divisions:{manager:{enabled:true}},history:[],tasks:[{id:'1',source:'schedule',status:'simulated',division:'manager',action:'summary',title:'Test'}]};
 const engine=createSmartEngine({maxCalls:2,provider:async()=> 'SIMULASI'});
 const auto=startAutoDraft({getState:()=>s,persist:n=>{s=n},engine,enabled:true});
 try{await auto.cycle();assert.equal(engine.status().calls,0);s.paused=false;await auto.cycle();await auto.cycle();assert.equal(s.tasks[0].preview,'SIMULASI');assert.equal(engine.status().calls,1);}finally{auto.stop();}
});
