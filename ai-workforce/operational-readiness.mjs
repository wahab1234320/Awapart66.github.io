export const requiredChecks=Object.freeze(['offlineCI','artifactSecurityReview','browserLogin','supervised24h','persistentProviderLimits','authorizedSecurityReview']);
export function assessReadiness(evidence={}){
 const pending=requiredChecks.filter(key=>evidence[key]?.passed!==true||typeof evidence[key]?.reference!=='string'||!evidence[key].reference.trim());
 return {status:pending.length?'HOLD':'REVIEW_REQUIRED',pending,productionEnabled:false,providerEnabled:false};
}
