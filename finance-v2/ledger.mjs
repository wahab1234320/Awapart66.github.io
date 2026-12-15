import {paymentAllocation} from './payment.mjs';
export function journal({id,type,payment,ownerId,commission=0}) {
 if(typeof id!=='string'||!id.trim()) throw Error('ID wajib');
 const p=paymentAllocation(payment);
 if(!Number.isSafeInteger(commission)||commission<0||commission>p.total) throw Error('Komisi tidak valid');
 const lines=[];
 const add=(account,debit,credit)=>{if(debit||credit)lines.push({account,debit,credit});};
 if(type==='RECEIPT'){
 add('CASH',p.cash,0);add('BANK',p.transfer,0);
 if(ownerId!=null){add('OWNER_PAYABLE:'+ownerId,0,p.total-commission);add('COMMISSION_REVENUE',0,commission);}
 else {if(commission)throw Error('Komisi tanpa owner');add('REVENUE',0,p.total);}
 }else if(type==='EXPENSE'){
 if(ownerId!=null||commission)throw Error('Pengeluaran owner perlu alur khusus');
 add('EXPENSE',p.total,0);add('CASH',0,p.cash);add('BANK',0,p.transfer);
 }else if(type==='CASH_TO_BANK'){
 if(ownerId!=null||commission||p.method!=='CASH')throw Error('Mutasi tidak valid');
 add('BANK',p.total,0);add('CASH',0,p.total);
 }else throw Error('Jenis transaksi tidak valid');
 return {id,lines};
}
export function reverseJournal(entry,newId){
 if(typeof newId!=='string'||!newId.trim()||newId===entry.id)throw Error('ID koreksi tidak valid');
 return {id:newId,reversalOf:entry.id,lines:entry.lines.map(({account,debit,credit})=>({account,debit:credit,credit:debit}))};
}
