# Portal Transparansi & Manajemen — Yayasan Masjid Nur Insan Wachid (Versi 2)

## Pembaruan Utama pada Versi 2
1. **Akun Admin & Mesin Pengirim Massal (`yeyendwi@untag-sby.ac.id`)**:
   - Menggunakan akun Google Workspace (`yeyendwi@untag-sby.ac.id`) dengan kapasitas pengiriman email hingga **1.500 penerima/hari**, mendukung salin-tempel 100+ alamat email sekaligus dari Excel/Sheets via `BCC` otomatis.
2. **Alur Tanda Tangan Jarak Jauh Ketua Umum (`laskar.rocknroll@gmail.com`)**:
   - Sekretaris menyusun draf surat di website → sistem mengirim email notifikasi berisi tombol pengesahan ke `laskar.rocknroll@gmail.com` → Ketua Umum membuka link dari HP/laptop beliau dan membubuhkan tanda tangan digital.
3. **Stempel Biru Resmi & Logo Kop Surat Otomatis di PDF**:
   - Aset `stempel-yayasan.png` (warna biru tinta transparan) otomatis menumpuk di bagian tanda tangan Ketua Umum begitu surat disahkan, dan `logo-yayasan.png` tertanam tajam di kop PDF.

## Langkah Pemasangan
1. **Deploy `Code.gs` di Google Apps Script**:
   - Pastikan akun `yeyendwi@untag-sby.ac.id` sudah diberi akses **Editor** pada folder Google Drive (`1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC`).
   - Login ke [script.google.com](https://script.google.com) menggunakan **`yeyendwi@untag-sby.ac.id`**, buat proyek baru, tempelkan isi `Code.gs`, lalu klik **Deploy > New deployment > Web app** (*Execute as: Me*, *Who has access: Anyone*).
   - Salin URL Web App dan tempelkan ke variabel `APPS_SCRIPT_URL` di `script.js`.
2. **Upload ke GitHub Pages**:
   - Unggah semua file (`index.html`, `style.css`, `script.js`, `logo-yayasan.png`, `stempel-yayasan.png`, `README.md`) ke branch `main` repositori GitHub Anda.
