import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from './server.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('local server rejects foreign origins and malformed commands',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-security-'));
 const server=createServer({file:join(dir,'state.json')});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const body=JSON.stringify({cmd:'budget',payload:{limit:500}});
 const send=(origin,contentType,body)=>fetch(url+'/api/command',{method:'POST',headers:{Origin:origin,'Content-Type':contentType},body});
 assert.equal((await send('https://example.invalid','application/json',body)).status,403);
 assert.equal((await send(url,'text/plain',body)).status,403);
 assert.equal((await send(url,'application/json','{')).status,400);
 assert.equal((await send(url,'application/json',JSON.stringify({cmd:'unknown'}))).status,400);
 const r=await fetch(url+'/api/state');
 assert.equal(r.headers.get('cache-control'),'no-store');
 assert.equal(r.headers.get('x-content-type-options'),'nosniff');
 assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 assert.equal((await r.json()).budget,0);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
