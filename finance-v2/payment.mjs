// Pure validation; not yet wired to production routes.
export function paymentAllocation({total,method,cash=0,transfer=0}) {
  for (const n of [total,cash,transfer]) {
    if (!Number.isSafeInteger(n) || n<0) throw new Error('Nominal rupiah tidak valid');
  }
  if (total===0) throw new Error('Total harus positif');
  if (method==='CASH' && cash===total && transfer===0) return {total,cash,transfer,method};
  if (method==='TRANSFER' && transfer===total && cash===0) return {total,cash,transfer,method};
  if (method==='SPLIT' && cash>0 && transfer>0 && cash===total-transfer) return {total,cash,transfer,method};
  throw new Error('Metode atau jumlah pembayaran tidak sesuai');
}
