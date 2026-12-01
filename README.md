# Portal Transparansi & Manajemen — Yayasan Masjid Nur Insan Wachid

Website berbasis **GitHub Pages** yang terintegrasi penuh dengan **Google Drive** dan **Google Apps Script**, dilengkapi logo resmi **Yayasan Masjid Nur Insan Wachid** (`logo-yayasan.png`) yang berukuran dominan (`116px x 116px`) jauh lebih besar dari tipografi judul (`20px`) sesuai rancangan antarmuka yang disetujui.

## Isi Paket ZIP
- `index.html` — Antarmuka utama portal (Ringkasan, Struktur Organisasi, Agenda Bulanan, RAB & LPJ ISO, Arsip & Auto-Surat).
- `style.css` — Tata letak responsif bernuansa hijau zamrud & emas yang selaras dengan identitas logo resmi yayasan.
- `script.js` — Sistem otorisasi Admin (`yayasan.nurinsanwachid@gmail.com`), manajemen data, *Resumable Chunked Upload* hingga 1 GB (PDF/JPG/PNG), tanda tangan digital, dan generator surat otomatis.
- `logo-yayasan.png` — Logo resmi Yayasan Masjid Nur Insan Wachid dengan latar belakang transparan resolusi tinggi (512x512 px).
- `Code.gs` — Backend Google Apps Script untuk koneksi ke folder Google Drive (`1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC`) dan pengiriman email otomatis.

## Panduan Publikasi (5 Menit)
1. **Deploy `Code.gs` di Google Apps Script**:
   - Buka [script.google.com](https://script.google.com) menggunakan akun Google pemilik folder Drive tujuan.
   - Buat proyek baru, salin seluruh isi file `Code.gs`, lalu klik **Deploy > New deployment > Web app** (*Execute as: Me*, *Who has access: Anyone*).
   - Salin URL Web App yang muncul dan tempelkan ke variabel `APPS_SCRIPT_URL` di `script.js`.
2. **Upload ke Repositori GitHub Pages**:
   - Buat repositori baru di GitHub (misal: `yayasan-nur-insan-wachid`).
   - Unggah seluruh file (`index.html`, `style.css`, `script.js`, `logo-yayasan.png`, `README.md`) ke branch `main`.
   - Buka **Settings > Pages**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
