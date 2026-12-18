// Draft knowledge catalog: no personal data or unverified live prices.
export const knowledge = Object.freeze([
 Object.freeze({id:'services',title:'Layanan AWAPART66',text:'Informasi penyewaan apartemen harian, mingguan dan bulanan.',status:'draft'}),
 Object.freeze({id:'booking',title:'Reservasi',text:'Ketersediaan unit dan harga harus dikonfirmasi melalui sistem resmi. AI tidak mengonfirmasi pembayaran atau reservasi.',status:'draft'}),
 Object.freeze({id:'operations',title:'SOP operasional',text:'Pemeriksaan kebersihan, kesiapan unit dan fasilitas sebelum pelayanan tamu.',status:'draft'}),
 Object.freeze({id:'privacy',title:'Privasi dan keamanan',text:'Jangan memasukkan NIK, OTP, kata sandi, token atau data pribadi tamu ke perintah AI.',status:'draft'})
]);
export function approvedKnowledge(records=knowledge) {
 return records.filter(r=>r.status==='approved').map(({id,title,text})=>({id,title,text}));
}
