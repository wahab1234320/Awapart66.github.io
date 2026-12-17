import {authorize} from './policy.mjs';
export function startAutoDraft({getState,persist,engine,interval=15000,enabled=false}){
 let busy=false,stopped=false;
 async function cycle(){
 if(!enabled||stopped||busy)return;
 const s=getState();if(s.paused)return;
 const task=[...s.tasks].reverse().find(t=>t.source==='schedule'&&t.status==='simulated'&&!t.preview&&!t.draftFailure&&s.divisions[t.division]?.enabled&&authorize(t)==='READ_OR_DRAFT_ONLY');
 if(!task)return;
 busy=true;
 try{
 const draft=await engine.run(task,'Data sintetis untuk pengujian otomatis.',{approved:true});
 const next=structuredClone(getState());
 if(stopped||next.paused||!next.divisions[task.division]?.enabled)return;
 const t=next.tasks.find(t=>t.id===task.id);if(!t||t.preview)return;
 t.preview=draft.text;
 next.history.unshift({id:t.id+'-auto-preview',at:new Date().toISOString(),event:'Draf simulasi otomatis selesai',detail:t.title});persist(next);
 }catch{
 const next=structuredClone(getState());const t=next.tasks.find(t=>t.id===task.id);
 if(t&&!t.preview&&!stopped){t.draftFailure=true;next.history.unshift({id:t.id+'-draft-failure',at:new Date().toISOString(),event:'Draf simulasi gagal',detail:t.title});persist(next);}
 }finally{busy=false;}
 }
 const timer=setInterval(()=>{cycle().catch(console.error)},interval);timer.unref();
 return {cycle,stop(){stopped=true;clearInterval(timer);}};
}
