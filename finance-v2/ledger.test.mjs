import test from 'node:test';
import assert from 'node:assert/strict';
import {journal,reverseJournal} from './ledger.mjs';
const payment={total:100000,method:'SPLIT',cash:40000,transfer:60000};
const base={id:'T1',payment};
function balanced(j){assert.equal(j.lines.reduce((s,l)=>s+l.debit-l.credit,0),0);}
test('company receipt',()=>{const j=journal({...base,type:'RECEIPT'});balanced(j);assert.equal(j.lines.find(l=>l.account==='REVENUE').credit,100000);});
test('owner receipt',()=>{const j=journal({...base,type:'RECEIPT',ownerId:1,commission:15000});balanced(j);assert.equal(j.lines.find(l=>l.account==='OWNER_PAYABLE:1').credit,85000);});
test('expense',()=>balanced(journal({...base,type:'EXPENSE'})));
test('internal transfer has no revenue',()=>{const j=journal({...base,type:'CASH_TO_BANK',payment:{total:100000,method:'CASH',cash:100000}});balanced(j);assert.deepEqual(j.lines.map(l=>l.account),['BANK','CASH']);});
test('reversal',()=>{const j=journal({...base,type:'RECEIPT'});const r=reverseJournal(j,'T2');balanced(r);assert.deepEqual(r.lines,j.lines.map(l=>({account:l.account,debit:l.credit,credit:l.debit})));});
test('invalid commission',()=>assert.throws(()=>journal({...base,type:'RECEIPT',ownerId:1,commission:100001})));
