import { divisions, authorize } from './policy.mjs';
import { randomUUID } from 'node:crypto';
export const labels = {manager:'Manajemen',it:'IT & Pengembangan',cs:'Customer Service',finance:'Keuangan',marketing:'Marketing',operations:'Operasional',security:'Keamanan'};
export const sensitive = {it:['deploy'],cs:['send_message'],finance:['change_finance','delete_data'],marketing:['publish']};
export const actions = {summary:'Ringkasan operasional',review_code:'Tinjau kode',review_performance:'Tinjau performa',draft_reply:'Draf balasan',review_recap:'Tinjau rekap',draft_promotion:'Draf promosi',review_schedule:'Tinjau jadwal',review_health:'Tinjau kesehatan sistem',deploy:'Usulan deployment',send_message:'Usulan kirim pesan',change_finance:'Usulan koreksi keuangan',delete_data:'Usulan pembatalan data',publish:'Usulan publikasi'};
const integer = (v,min=0,max=100000000) => Number.isSafeInteger(v)&&v>=min&&v<=max;
const check = (ok,msg) => {if(!ok)throw new Error(msg)};
const dateKey = now => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const clock = now => new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
export function initial(){
 return {version:1,paused:true,budget:0,divisions:Object.fromEntries(Object.keys(divisions).map(id=>[id,{enabled:false,limit:0}])),tasks:[],schedules:[],history:[]};
}
function log(s,event,detail,now){s.history.unshift({id:randomUUID(),at:now.toISOString(),event,detail});}
function validAction(d,a){return Object.hasOwn(divisions,d)&&(divisions[d].includes(a)||(sensitive[d]||[]).includes(a));}
function validateTask(p){check(validAction(p.division,p.action),'Aksi tidak diizinkan untuk divisi ini.');check(typeof p.title==='string'&&p.title.trim().length>0&&p.title.length<=160,'Judul wajib 1–160 karakter.');check(integer(p.cost),'Estimasi biaya tidak valid.');}
function addTask(s,p,now,source='manual'){
 validateTask(p);
 const approval=authorize(p)==='HUMAN_APPROVAL_REQUIRED';
 const task={id:randomUUID(),division:p.division,action:p.action,title:p.title.trim(),cost:p.cost,status:approval?'approval':'queued',createdAt:now.toISOString(),source};
 s.tasks.unshift(task);log(s,'Tugas dibuat',task.title,now);return task;
}
export function usage(s,now=new Date(),division=null){
 return s.tasks.filter(t=>t.status==='simulated'&&t.day===dateKey(now)&&(!division||t.division===division)).reduce((n,t)=>n+t.cost,0);
}
export function apply(s,cmd,p={},now=new Date()){
 const d=p.division;
 switch(cmd){
 case 'pause':check(typeof p.paused==='boolean','Status tidak valid.');s.paused=p.paused;log(s,p.paused?'Simulasi dijeda':'Simulasi diizinkan','Tidak menjalankan AI sungguhan',now);break;
 case 'division':check(Object.hasOwn(divisions,d)&&typeof p.enabled==='boolean'&&integer(p.limit),'Pengaturan divisi tidak valid.');s.divisions[d]={enabled:p.enabled,limit:p.limit};log(s,'Divisi diperbarui',labels[d],now);break;
 case 'budget':check(integer(p.limit),'Batas biaya tidak valid.');s.budget=p.limit;log(s,'Batas biaya simulasi diperbarui','Rp '+p.limit,now);break;
 case 'task':addTask(s,p,now);break;
 case 'schedule':{
 validateTask(p);check(divisions[d].includes(p.action),'Jadwal hanya untuk aksi baca/draf.');check(typeof p.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time),'Jam tidak valid.');
 check(!s.schedules.some(x=>x.division===d&&x.action===p.action&&x.time===p.time),'Jadwal yang sama sudah ada.');
 s.schedules.push({id:randomUUID(),division:d,action:p.action,title:p.title.trim(),cost:p.cost,time:p.time,enabled:true,lastDay:null});log(s,'Jadwal dibuat',p.title,now);break;}
 case 'scheduleToggle':{const x=s.schedules.find(x=>x.id===p.id);check(x&&typeof p.enabled==='boolean','Jadwal tidak valid.');x.enabled=p.enabled;log(s,'Jadwal diperbarui',x.title,now);break;}
 case 'scheduleDelete':{const x=s.schedules.find(x=>x.id===p.id);check(x,'Jadwal tidak ditemukan.');s.schedules=s.schedules.filter(v=>v!==x);log(s,'Jadwal dihapus',x.title,now);break;}
 case 'approve':case 'reject':case 'cancel':{
 const t=s.tasks.find(t=>t.id===p.id);check(t,'Tugas tidak ditemukan.');
 if(cmd==='cancel'){check(['queued','approval'].includes(t.status),'Tugas tidak dapat dibatalkan.');t.status='cancelled';}
 else{check(t.status==='approval','Tugas tidak menunggu persetujuan.');check(typeof p.reason==='string'&&p.reason.trim()&&p.reason.length<=300,'Catatan keputusan wajib.');t.status=cmd==='approve'?'approved_manual':'rejected';t.reason=p.reason.trim();}
 log(s,{approve:'Disetujui untuk tindak lanjut manual',reject:'Ditolak',cancel:'Dibatalkan'}[cmd],t.title,now);break;}
 case 'tick':{
 check(!s.paused,'Simulasi masih dijeda.');
 const day=dateKey(now);
 for(const x of s.schedules){if(x.enabled&&s.divisions[x.division].enabled&&x.lastDay!==day&&x.time<=clock(now)){addTask(s,x,now,'schedule');x.lastDay=day;}}
 for(const t of [...s.tasks].reverse()){
 if(t.status!=='queued'||!s.divisions[t.division].enabled||authorize(t)!=='READ_OR_DRAFT_ONLY')continue;
 if(usage(s,now)+t.cost>s.budget||usage(s,now,t.division)+t.cost>s.divisions[t.division].limit)continue;
 t.status='simulated';t.day=day;t.completedAt=now.toISOString();log(s,'Simulasi selesai (tanpa AI)',t.title,now);
 }
 log(s,'Siklus simulasi dijalankan','Tidak ada akses ke layanan eksternal',now);break;}
 default:throw new Error('Perintah tidak dikenal.');
 }
 return s;
}
export function view(s,now=new Date()){return {...s,spent:usage(s,now),spentByDivision:Object.fromEntries(Object.keys(divisions).map(d=>[d,usage(s,now,d)])),labels,actions,allowed:Object.fromEntries(Object.keys(divisions).map(d=>[d,[...divisions[d],...(sensitive[d]||[])]])),mode:'sandbox-manual',timezone:'Asia/Jakarta'};}
