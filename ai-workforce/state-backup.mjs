import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {divisions} from './policy.mjs';
export function validateState(s){
 if(!s||s.version!==1||typeof s.paused!=='boolean'||!Number.isSafeInteger(s.budget)||s.budget<0||!Array.isArray(s.tasks)||!Array.isArray(s.schedules)||!Array.isArray(s.history)||!s.divisions)throw Error('Invalid state');
 for(const id of Object.keys(divisions)){const d=s.divisions[id];if(!d||typeof d.enabled!=='boolean'||!Number.isSafeInteger(d.limit)||d.limit<0)throw Error('Invalid division');}
 if(s.draftUsage!==undefined){
 const u=s.draftUsage;
 if(!u||typeof u.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(u.day)||!Number.isSafeInteger(u.calls)||u.calls<0||u.calls>100)throw Error('Invalid draft usage');
 }
 return s;
}
export function readState(file){return validateState(JSON.parse(readFileSync(file,'utf8')));}
export function saveState(file,state){
 validateState(state);mkdirSync(dirname(file),{recursive:true});
 const tmp=file+'.tmp';
 writeFileSync(tmp,JSON.stringify(state,null,2),{mode:0o600});renameSync(tmp,file);
}
export function backupState(file,destination){
 if(file===destination)throw Error('Backup must be separate');
 const state=readState(file);saveState(destination,state);return state;
}
export function restorePaused(backup,destination){
 if(backup===destination)throw Error('Restore must be separate');
 const state=readState(backup);state.paused=true;saveState(destination,state);return state;
}
