import {previewTask} from './draft-engine.mjs';
import {approvedKnowledge} from './business-knowledge.mjs';
// In-memory simulation only; role supplied by test harness, not authentication.
export function createSimulationQueue() {
 const tasks = new Map();
 return Object.freeze({
  enqueue(role, division, instruction, id) {
   if(typeof id!=='string'||! /^[a-zA-Z0-9_-]{1,64}$/.test(id)) throw new Error('INVALID_ID');
   const preview=previewTask(role,division,instruction);
   if(tasks.has(id)) throw new Error('DUPLICATE_TASK');
   if(tasks.size>=100) throw new Error('QUEUE_FULL');
   tasks.set(id,{role,preview,status:'queued'});
   return {id,status:'queued'};
  },
  run(role,id) {
   const task=tasks.get(id);
   if(!task||task.role!==role) throw new Error('ACCESS_DENIED');
   if(task.status!=='queued') throw new Error('ALREADY_PROCESSED');
   task.status='review_required';
   return {...task.preview,id,status:task.status,knowledge:approvedKnowledge()};
  }
 });
}
