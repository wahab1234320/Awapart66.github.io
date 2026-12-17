import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {permits} from './access-policy.mjs';
const hash=v=>createHash('sha256').update(v).digest();
export function createLocalAuth({accounts=[],ttl=900000,now=Date.now}={}){
 if(!Number.isSafeInteger(ttl)||ttl<1000||ttl>3600000)throw Error('Invalid session lifetime');
 const users=new Map(),sessions=new Map();
 for(const a of accounts){
 if(typeof a.username!=='string'||typeof a.secret!=='string'||a.secret.length<32||!permits(a.role,'read')||users.has(a.username))throw Error('Invalid account');
 users.set(a.username,{digest:hash(a.secret),role:a.role});
 }
 return Object.freeze({
 login(username,secret){
 if(typeof username!=='string'||typeof secret!=='string'||secret.length>1024)return null;
 const u=users.get(username);if(!u||!timingSafeEqual(u.digest,hash(secret)))return null;
 for(const [k,v] of sessions)if(v.expires<=now())sessions.delete(k);
 if(sessions.size>=100)return null;
 const token=randomBytes(32).toString('hex');sessions.set(token,{role:u.role,expires:now()+ttl});return token;
 },
 permits(token,command){const s=sessions.get(token);if(!s)return false;if(s.expires<=now()){sessions.delete(token);return false;}return permits(s.role,command);},
 logout(token){sessions.delete(token);}
 });
}
