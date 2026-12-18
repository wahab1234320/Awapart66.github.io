export const requiredChecks=Object.freeze(['authenticatedRole','tenantIsolation','deviceTest','persistentQueue','providerSecurity','artifactReview','rollbackTest']);
export function assessRelease(evidence={}) {
 const missing=requiredChecks.filter(key=>!Object.hasOwn(evidence,key)||evidence[key]?.passed!==true||typeof evidence[key]?.reference!=='string'||!evidence[key].reference.trim());
 return {status:missing.length?'HOLD':'REVIEW_REQUIRED',missing,productionEnabled:false,providerEnabled:false};
}
