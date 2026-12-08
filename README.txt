AWAPART66 V5.3.9 R1 — kandidat build, bukan APK siap pasang.
Basis: paket V537. applicationId id.co.awapart66.app; host https://awapart66.com/.
VersionCode 53900 (usulan; pastikan lebih tinggi dari semua versi yang pernah didistribusikan).
1. Buat branch v539-final-apk dari branch Android terbaru. Backup branch lama.
2. Bandingkan source android dengan paket ini; jangan timpa perubahan terbaru yang belum ada di V537. Upload folder android dan .github/workflows/android-v539.yml ke root branch.
3. Pertahankan secrets lama AW66_KEYSTORE_B64, AW66_STORE_PASSWORD, AW66_KEY_ALIAS, AW66_KEY_PASSWORD. Jangan kirim kunci atau password ke chat.
4. Settings > Secrets and variables > Actions > Variables: AW66_EXPECTED_CERT_SHA256 = SHA-256 sertifikat APK lama yang sudah dipercaya (bukan hash file APK). Admin dapat memperoleh dengan apksigner verify --print-certs APK lama. Jika tidak cocok, jangan distribusikan.
5. Workflow harus tersedia di default branch agar workflow_dispatch dapat dipilih. Tambahkan file workflow yang sama ke default branch jika belum tersedia, tanpa mengganti source produksi.
6. Actions > AWAPART66 V53900 FINAL BUILD > Run workflow > v539-final-apk.
7. Unduh artifact AWAPART66-V53900-SIGNED-FINAL. Uji update tanpa uninstall, login, booking, notifikasi. Jangan publikasi dulu.
Tidak ada deployment VPS atau perubahan metadata Smart Update. Build Gradle belum dijalankan di sini. Target SDK 35 diwarisi; periksa syarat Play Console saat rilis. Play App Signing dapat memakai sertifikat distribusi berbeda dari upload key.
