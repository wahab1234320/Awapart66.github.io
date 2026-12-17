import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from './server.mjs';
import {createLocalAuth} from './local-auth.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('HTTP authentication and role enforcement',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'aw-auth-'));
 const secret='synthetic-test-only-'.repeat(3);
 const auth=createLocalAuth({accounts:[{username:'viewer',secret,role:'viewer'},{username:'admin',secret,role:'admin'}]});
 const server=createServer({file:join(dir,'state.json'),auth});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 async function send(cmd,payload={},token=''){const r=await fetch(url+'/api/command',{method:'POST',headers:{Origin:url,'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({cmd,payload})});return {status:r.status,data:await r.json()};}
 assert.equal((await fetch(url+'/api/state')).status,401);
 assert.equal((await send('login',{username:'viewer',secret:'wrong'})).status,401);
 const v=await send('login',{username:'viewer',secret});assert.equal(v.status,200);
 assert.equal((await fetch(url+'/api/state',{headers:{Authorization:'Bearer '+v.data.token}})).status,200);
 assert.equal((await send('budget',{limit:100},v.data.token)).status,403);
 const a=await send('login',{username:'admin',secret});assert.equal(a.status,200);
 assert.equal((await send('budget',{limit:100},a.data.token)).status,200);
 assert.equal((await send('logout',{},a.data.token)).status,200);
 assert.equal((await send('budget',{limit:200},a.data.token)).status,403);
 }finally{await new Promise(r=>server.close(r));rmSync(dir,{recursive:true,force:true});}
});
