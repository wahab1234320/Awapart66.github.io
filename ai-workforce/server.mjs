import http from 'node:http';
import { startScheduler } from './scheduler.mjs';
import { readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initial, apply, view } from './control.mjs';
const root=dirname(fileURLToPath(import.meta.url));
export function createServer({file=resolve(root,'.local/state.json')}={}){
 let state;
 try{state=JSON.parse(readFileSync(file,'utf8'));if(state.version!==1)throw new Error('Unknown storage version');}catch(e){if(e.code!=='ENOENT')throw e;state=initial();}
 function persist(next){mkdirSync(dirname(file),{recursive:true});writeFileSync(file+'.tmp',JSON.stringify(next,null,2),{mode:0o600});renameSync(file+'.tmp',file);state=next;}
 const server=http.createServer(async(req,res)=>{
 const reply=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"});res.end(type==='application/json'?JSON.stringify(data):data);};
 try{
 if(!/^localhost(?::\d+)?$|^127\.0\.0\.1(?::\d+)?$/.test(req.headers.host||''))return reply(403,{error:'Hanya localhost.'});
 if(req.method==='GET'&&req.url.split('?')[0]==='/')return reply(200,readFileSync(resolve(root,'dashboard.html')),'text/html; charset=utf-8');
 if(req.method==='GET'&&req.url==='/api/state')return reply(200,view(state));
 if(req.method==='POST'&&req.url==='/api/command'){
 if(req.headers.origin!=='http://'+req.headers.host||!/^application\/json(?:;|$)/.test(req.headers['content-type']||''))return reply(403,{error:'Origin tidak diizinkan.'});
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16000)return reply(413,{error:'Permintaan terlalu besar.'});}
 const {cmd,payload}=JSON.parse(raw);const next=structuredClone(state);apply(next,cmd,payload);persist(next);return reply(200,view(state));
 }
 return reply(404,{error:'Tidak ditemukan.'});
 }catch(e){return reply(400,{error:e.message});}
 });
 if(process.env.AW_SIM_SCHEDULER==='1'){
 const scheduler=startScheduler({getState:()=>state,persist});
 server.once('close',scheduler.stop);
 }
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||8787);createServer().listen(port,'127.0.0.1',()=>console.log('AWAPART66 sandbox: http://127.0.0.1:'+port));
}
