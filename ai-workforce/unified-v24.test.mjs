import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from './server.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('unified backend draft lifecycle',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-v24-'));const server=createServer({file:join(dir,'state.json')});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 async function send(cmd,payload={}){const r=await fetch(url+'/api/command',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({cmd,payload})});return {status:r.status,data:await r.json()};}
 await send('pause',{paused:false});await send('division',{division:'manager',enabled:true,limit:100});await send('budget',{limit:100});
 await send('task',{division:'manager',action:'summary',title:'Synthetic report',cost:100});
 const t=await send('tick');assert.equal(t.status,200);const id=t.data.tasks[0].id;
 await send('pause',{paused:true});assert.equal((await send('draftPreview',{id})).status,400);
 await send('pause',{paused:false});const draft=await send('draftPreview',{id});assert.equal(draft.status,200);assert.match(draft.data.tasks[0].preview,/SIMULASI/);assert.ok(draft.data.history.some(h=>h.event==='Draf simulasi selesai'));
 assert.equal((await send('draftPreview',{id})).status,400);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
