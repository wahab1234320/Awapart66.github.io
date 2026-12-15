import {paymentAllocation} from './payment.mjs';
// Pure planner only. Persistence must lock the transaction, authorize actor,
// check settlement state and persist audit and journal atomically.
export function planCorrection({record,action,reason,replacement,expectedRevision}) {
  if (!record?.id || !Number.isSafeInteger(record.revision) || record.revision!==expectedRevision) throw Error('Transaksi berubah atau ID tidak valid');
  if (typeof reason!=='string' || reason.trim().length<5) throw Error('Alasan wajib');
  if (record.settled!==false) throw Error('Status settlement harus dipastikan belum selesai');
  if (!['EDIT','VOID','RESTORE'].includes(action)) throw Error('Aksi tidak valid');
  if (record.status!==(action==='RESTORE'?'VOID':'ACTIVE')) throw Error('Status transaksi tidak sesuai');
  const old=paymentAllocation(record.payment);
  const next=action==='EDIT'?paymentAllocation(replacement):old;
  const delta=action==='VOID'?{cash:-old.cash,transfer:-old.transfer}:action==='RESTORE'?{cash:old.cash,transfer:old.transfer}:{cash:next.cash-old.cash,transfer:next.transfer-old.transfer};
  return {id:record.id,expectedRevision,revision:expectedRevision+1,action,reason:reason.trim(),status:action==='VOID'?'VOID':'ACTIVE',payment:next,delta,ownerId:record.ownerId??null,requiresOwnerJournal:record.ownerId!=null};
}
