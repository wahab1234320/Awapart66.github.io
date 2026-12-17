export function createProviderGate({transport,enabled=false,approved=false,maxInput=4000,maxOutput=8000}={}){
 if(!Number.isSafeInteger(maxInput)||maxInput<1||!Number.isSafeInteger(maxOutput)||maxOutput<1)throw Error('Invalid limits');
 return async function provider(request){
 if(!enabled||!approved||typeof transport!=='function')throw Error('External provider disabled');
 if(typeof request?.instruction!=='string'||typeof request?.input!=='string'||request.instruction.length+request.input.length>maxInput)throw Error('Input limit exceeded');
 const result=await transport({instruction:request.instruction,input:request.input});
 if(typeof result?.text!=='string'||!result.text.trim()||result.text.length>maxOutput)throw Error('Invalid provider output');
 return result.text;
 };
}
// Contract only. No network transport or credentials are included.
