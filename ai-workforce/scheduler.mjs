import { apply } from './control.mjs';
export function startScheduler({getState,persist,interval=15000,onError=console.error,now=()=>new Date()}){
 let lastMinute=null;
 function cycle(){
  const current=getState();
  if(current.paused)return;
  const time=now(), minute=Math.floor(time.getTime()/60000);
  if(lastMinute===minute)return;
  try{
   const next=structuredClone(current);
   apply(next,'tick',{},time);
   persist(next);
   lastMinute=minute;
  }catch(e){onError(e);}
 }
 const timer=setInterval(cycle,interval);
 timer.unref();
 return {cycle,stop:()=>clearInterval(timer)};
}
