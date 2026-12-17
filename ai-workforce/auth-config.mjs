import {createLocalAuth} from './local-auth.mjs';
export function authFromEnv(env){
 if(env.AW_LOCAL_AUTH===undefined||env.AW_LOCAL_AUTH==='0')return null;
 if(env.AW_LOCAL_AUTH!=='1')throw Error('Invalid authentication mode');
 if(!env.AW_LOCAL_ACCOUNTS)throw Error('Local accounts required');
 const accounts=JSON.parse(env.AW_LOCAL_ACCOUNTS);
 if(!Array.isArray(accounts)||!accounts.some(a=>a.role==='admin'))throw Error('Administrator required');
 return createLocalAuth({accounts});
}
