const operator=new Set(['task','schedule','scheduleToggle','scheduleDelete','cancel','tick','draftPreview']);
const admin=new Set([...operator,'pause','division','budget','approve','reject']);
export function permits(role,command){
 if(command==='read')return ['viewer','operator','admin'].includes(role);
 if(role==='admin')return admin.has(command);
 if(role==='operator')return operator.has(command);
 return false;
}
