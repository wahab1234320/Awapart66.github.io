AWAPART66 V542 — KANDIDAT UJI, bukan rilis terverifikasi
1. Ekstrak ZIP. Upload isi github/ ke branch v539-final-apk dengan struktur path yang sama (termasuk .github). Jangan hapus file lain. Gunakan signing secrets lama.
2. Jalankan workflow dan tunggu APK/AAB signed. Instal APK pada HP uji tanpa uninstall.
3. Upload folder vps ke /opt/awapart66-v542/ lalu sudo bash /opt/awapart66-v542/vps/deploy.sh (sesuaikan path jika hanya isi vps diunggah). Script berhenti jika hash server tidak cocok.
4. Izinkan notifikasi Android, login akun uji, tunggu 15 detik. Uji booking, bukti, verifikasi, tolak, cancel; foreground/background, logout, hak akses. Jangan transfer uang sungguhan.
5. Jika gagal, pulihkan server.js dari backup yang dicetak dan rebuild compose; kembalikan commit Android. Jangan publikasi Smart Update sebelum lulus.
Batasan: volume mengikuti HP; ikon monokrom dari logo Android yang tersedia; tap membuka aplikasi, bukan detail booking. Build dan pengiriman FCM belum diuji. Perangkat lama perlu update. Logout server harus mencabut sesi. Tidak ada perubahan database manual.
