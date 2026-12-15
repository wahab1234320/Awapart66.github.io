import test from 'node:test';
import assert from 'node:assert/strict';
import {postJournal,balances} from './persistence.mjs';
const input={id:'T1',sourceKey:'booking:1',actor:'admin',reason:'Booking verified',type:'RECEIPT',payment:{total:100000,method:'CASH',cash:100000}};
test('posts parameterized journal',async()=>{const client={query:async(sql,args)=>{assert.match(sql,/INSERT INTO aw_sf_journal/);assert.equal(args[1],'booking:1');assert.equal(JSON.parse(args[4]).length,2);return {rowCount:1};}};assert.deepEqual(await postJournal(client,input),{id:'T1',created:true});});
test('identical retry returns existing journal',async()=>{let n=0;const client={query:async()=>++n===1?{rowCount:0}:{rowCount:1,rows:[{id:'T1',same:true}]}};assert.deepEqual(await postJournal(client,input),{id:'T1',created:false});});
test('conflicting retry rejected',async()=>{let n=0;const client={query:async()=>++n===1?{rowCount:0}:{rowCount:1,rows:[{id:'T1',same:false}]}};await assert.rejects(postJournal(client,input),/Konflik/);});
test('missing actor rejected before query',async()=>{await assert.rejects(postJournal({}, {...input,actor:''}),/Metadata/);});
test('balance query returns account totals',async()=>{const rows=[{account:'CASH',balance:'100000'}];assert.deepEqual(await balances({query:async()=>({rows})}),rows);});
