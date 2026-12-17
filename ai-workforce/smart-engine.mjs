import { generateDraft } from './ai-engine.mjs';
// No network provider or billing is enabled by default.
export function createSmartEngine({provider, maxCalls=0, maxInput=4000}={}){
 if(!Number.isSafeInteger(maxCalls)||maxCalls<0||!Number.isSafeInteger(maxInput)||maxInput<1||maxInput>12000)throw Error('Invalid limits');
 let calls=0,busy=false;
 return Object.freeze({
 status:()=>({calls,maxCalls,busy,configured:typeof provider==='function'}),
 async run(task,context,{approved=false}={}){
 if(!approved||typeof provider!=='function')throw Error('Provider and human approval required');
 if(busy||calls>=maxCalls)throw Error('Execution limit reached');
 if(typeof context!=='string'||context.length>maxInput)throw Error('Context limit reached');
 busy=true;
 try{return await generateDraft(task,context,{provider:async request=>{calls++;return await provider(request);}});}
 finally{busy=false;}
 }
 });
}
