import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from './server.mjs';
import {readState} from './state-backup.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('backend saves previous valid state automatically',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-http-backup-'));const file=join(dir,'state.json');const server=createServer({file});
 try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const send=limit=>fetch(url+'/api/command',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({cmd:'budget',payload:{limit}})});
 assert.equal((await send(100)).status,200);assert.equal((await send(200)).status,200);
 assert.equal(readState(file).budget,200);assert.equal(readState(file+'.previous').budget,100);
 assert.equal((await send(-1)).status,400);assert.equal(readState(file).budget,200);assert.equal(readState(file+'.previous').budget,100);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
