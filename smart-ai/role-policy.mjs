// Candidate policy only. Enforce server-side with authenticated roles.
const access = Object.freeze({
 super_admin: Object.freeze(['manager','cs','marketing','finance','operations','it','security']),
 admin: Object.freeze(['cs','marketing','finance','operations']),
 owner: Object.freeze(['owner_summary']),
 customer: Object.freeze(['customer_assistant'])
});
export function allowedDivisions(role) {
 return typeof role === 'string' && Object.hasOwn(access,role) ? [...access[role]] : [];
}
export function canDraft(role,division) {
 return allowedDivisions(role).includes(division);
}
// No provider, database access, or external actions enabled.
export const capabilities = Object.freeze({provider:false,productionData:false,externalActions:false});
