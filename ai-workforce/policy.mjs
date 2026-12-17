export const divisions = Object.freeze({
 manager: ['summary'], it: ['review_code','review_performance'],
 cs: ['draft_reply'], finance: ['review_recap'],
 marketing: ['draft_promotion'], operations: ['review_schedule'],
 security: ['review_health']
});
export function authorize(task) {
 if (!task || !Object.hasOwn(divisions,task.division)) return 'DENIED';
 if (divisions[task.division].includes(task.action)) return 'READ_OR_DRAFT_ONLY';
 if (['deploy','send_message','change_finance','delete_data','publish'].includes(task.action)) return 'HUMAN_APPROVAL_REQUIRED';
 return 'DENIED';
}
