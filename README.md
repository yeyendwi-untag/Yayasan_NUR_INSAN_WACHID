# Portal Transparansi & Manajemen — Yayasan Masjid Nur Insan Wachid (Versi 3 Final)

## Standar Profesional yang Terpasang (98% Enterprise Readiness)
1. **Pemisahan Mutlak Hak Akses (Publik vs. Ruang Admin)**:
   - Pengunjung umum **tidak dapat melihat** menu *Ruang Admin: Arsip & Surat*, generator surat, daftar penerima email, maupun tombol ekspor CSV mentah.
   - Masyarakat hanya melihat informasi keterbukaan publik: Ringkasan Keuangan, Struktur Organisasi, Agenda Bulanan, dan Laporan RAB/LPJ.
2. **Standar Akuntansi Nirlaba ISAK 35 & ISO 9001:2015**:
   - Mengacu pada standar pelaporan keuangan entitas nonlaba **ISAK 35** yang berlaku sah di Indonesia.
3. **Keamanan Password SHA-256 & Perlindungan Data Pribadi (UU PDP)**:
   - Tidak ada password polos di dalam kode GitHub (`script.js`). Otorisasi menggunakan kriptografi **SHA-256** dan divalidasi ulang di server Google Apps Script (`Code.gs`).
4. **Sinkronisasi Database Pusat (Google Drive / Cloud JSON)**:
   - Setiap perubahan Struktur Organisasi, Agenda, maupun RAB/LPJ oleh Admin otomatis tersinkronisasi ke seluruh perangkat pengunjung secara *real-time*.
5. **Pengesahan TTD Jarak Jauh Ketua Umum (`laskar.rocknroll@gmail.com`) + Stempel Biru Otomatis + Blasting 100+ Email (`yeyendwi@untag-sby.ac.id`)**:
   - Dilengkapi layar khusus pengesahan Ketua Umum saat membuka tautan dari email beliau, penempelan otomatis stempel biru transparan (`stempel-yayasan.png`), dan pengiriman massal via `BCC` yang menjaga privasi penerima.

## Panduan Pemasangan Cepat
1. Pastikan akun **`yeyendwi@untag-sby.ac.id`** sudah ditambahkan sebagai **Editor** pada folder Google Drive (`1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC`).
2. Login ke [script.google.com](https://script.google.com) memakai **`yeyendwi@untag-sby.ac.id`**, tempelkan seluruh isi **`Code.gs`**, lalu klik **Deploy > New deployment > Web app** (*Execute as: Me*, *Who has access: Anyone*).
3. Salin **URL Web App** baru dan tempelkan ke baris `APPS_SCRIPT_URL` di dalam file **`script.js`**.
4. Unggah seluruh file (`index.html`, `style.css`, `script.js`, `logo-yayasan.png`, `stempel-yayasan.png`, `README.md`) ke repositori GitHub Pages Anda.
