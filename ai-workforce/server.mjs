import http from 'node:http';
import {authFromEnv} from './auth-config.mjs';
import {startAutoDraft} from './auto-draft.mjs';
import { createSmartEngine } from './smart-engine.mjs';
import { startScheduler } from './scheduler.mjs';
import { readFileSync, existsSync } from 'node:fs';
import {saveState,backupState,validateState} from './state-backup.mjs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initial, apply, view } from './control.mjs';
const root=dirname(fileURLToPath(import.meta.url));
export function createServer({file=resolve(root,'.local/state.json'),auth=null}={}){
 let state;
 let draftBusy=false;
 const engine=createSmartEngine({maxCalls:100,provider:async()=>{
 const next=structuredClone(state);
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const used=next.draftUsage?.day===day?next.draftUsage.calls:0;
 if(!Number.isSafeInteger(used)||used<0||used>=100)throw Error('Batas draf simulasi harian tercapai.');
 next.draftUsage={day,calls:used+1};persist(next);
 return 'CONTOH SIMULASI — bukan hasil AI nyata. Tinjau data operasional dan ajukan tindak lanjut.';
 }});
 try{state=validateState(JSON.parse(readFileSync(file,'utf8')));if(state.version!==1)throw new Error('Unknown storage version');}catch(e){if(e.code!=='ENOENT')throw e;state=initial();}
 function persist(next){validateState(next);if(existsSync(file))backupState(file,file+'.previous');saveState(file,next);state=next;}
 const server=http.createServer(async(req,res)=>{
 const reply=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"});res.end(type==='application/json'?JSON.stringify(data):data);};
 try{
 if(!/^localhost(?::\d+)?$|^127\.0\.0\.1(?::\d+)?$/.test(req.headers.host||''))return reply(403,{error:'Hanya localhost.'});
 if(req.method==='GET'&&req.url.split('?')[0]==='/')return reply(200,readFileSync(resolve(root,'dashboard.html')),'text/html; charset=utf-8');
 const token=(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 if(req.method==='GET'&&req.url==='/api/state'){
 if(auth&&!auth.permits(token,'read'))return reply(401,{error:'Login diperlukan.'});
 return reply(200,view(state));}
 if(req.method==='POST'&&req.url==='/api/command'){
 if(req.headers.origin!=='http://'+req.headers.host||!/^application\/json(?:;|$)/.test(req.headers['content-type']||''))return reply(403,{error:'Origin tidak diizinkan.'});
 let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16000)return reply(413,{error:'Permintaan terlalu besar.'});}
 const {cmd,payload}=JSON.parse(raw);
 if(auth&&cmd==='login'){
 const session=auth.login(payload?.username,payload?.secret);
 return session?reply(200,{token:session}):reply(401,{error:'Login gagal.'});
 }
 if(auth&&cmd==='logout'){auth.logout(token);return reply(200,{ok:true});}
 if(auth&&!auth.permits(token,cmd))return reply(403,{error:'Akses ditolak.'});
 if(cmd==='draftPreview'){
 if(draftBusy)throw Error('Tugas sedang diproses.');
 if(state.paused)throw Error('Simulasi dijeda.');
 const task=state.tasks.find(t=>t.id===payload?.id);
 if(!task||task.status!=='simulated'||!state.divisions[task.division]?.enabled)throw Error('Selesaikan simulasi tugas terlebih dahulu.');
 if(task.preview)throw Error('Draf sudah tersedia.');
 draftBusy=true;
 try{
 const draft=await engine.run(task,'Data sintetis untuk pengujian.',{approved:true});
 const next=structuredClone(state);
 if(next.paused||!next.divisions[task.division]?.enabled)throw Error('Simulasi dijeda.');
 next.tasks.find(t=>t.id===task.id).preview=draft.text;
 next.history.unshift({id:task.id+'-preview',at:new Date().toISOString(),event:'Draf simulasi selesai',detail:task.title});
 persist(next);return reply(200,view(state));
 }finally{draftBusy=false;}
 }
 const next=structuredClone(state);apply(next,cmd,payload);persist(next);return reply(200,view(state));
 }
 return reply(404,{error:'Tidak ditemukan.'});
 }catch(e){return reply(400,{error:e.message});}
 });
 if(process.env.AW_SIM_SCHEDULER==='1'){
 const scheduler=startScheduler({getState:()=>state,persist});
 server.once('close',scheduler.stop);
 const auto=startAutoDraft({getState:()=>state,persist,engine,enabled:process.env.AW_AUTO_DRAFT==='1'});
 server.once('close',auto.stop);
 }
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||8787);createServer({auth:authFromEnv(process.env)}).listen(port,'127.0.0.1',()=>console.log('AWAPART66 sandbox: http://127.0.0.1:'+port));
}
