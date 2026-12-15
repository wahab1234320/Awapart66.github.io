import {journal} from './ledger.mjs';
export async function postJournal(client,{sourceKey,actor,reason,...input}){
 for(const v of [sourceKey,actor,reason]) if(typeof v!=='string'||!v.trim()) throw Error('Metadata wajib');
 const entry=journal(input);
 const args=[entry.id,sourceKey,actor,reason,JSON.stringify(entry.lines)];
 const result=await client.query('INSERT INTO aw_sf_journal(id,source_key,actor,reason,lines) VALUES ($1,$2,$3,$4,$5::jsonb) ON CONFLICT(source_key) DO NOTHING RETURNING id',args);
 if(result.rowCount===1)return {id:entry.id,created:true};
 const existing=await client.query('SELECT id, lines = $2::jsonb AS same FROM aw_sf_journal WHERE source_key=$1',[sourceKey,args[4]]);
 if(existing.rowCount!==1||!existing.rows[0].same)throw Error('Konflik sumber transaksi');
 return {id:existing.rows[0].id,created:false};
}
export async function balances(client){
 const result=await client.query("SELECT x.account, sum(x.debit-x.credit)::text AS balance FROM aw_sf_journal j CROSS JOIN LATERAL jsonb_to_recordset(j.lines) AS x(account text,debit numeric,credit numeric) GROUP BY x.account ORDER BY x.account");
 return result.rows;
}
