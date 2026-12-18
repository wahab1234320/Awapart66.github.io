import {canDraft} from './role-policy.mjs';
export function previewTask(role, division, instruction) {
 if(!canDraft(role,division)) throw new Error('ACCESS_DENIED');
 if(typeof instruction !== 'string' || !instruction.trim() || instruction.length>1000) throw new Error('INVALID_TASK');
 return {division,status:'offline_preview',instruction:instruction.trim(),requiresReview:true,providerConnected:false};
}
