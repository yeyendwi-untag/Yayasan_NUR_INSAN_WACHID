# Portal Transparansi & Manajemen — Yayasan Masjid Nur Insan Wachid (Versi 4 Final)

## Fitur Utama Versi 4
1. **Kop Surat JPG Resmi (`kop-surat.jpg`) Auto-Fit Kertas PDF (A4 / F4)**:
   - Gambar kop surat JPG yang Anda unggah otomatis menyesuaikan lebar halaman PDF tanpa terpotong, disertai editor penulisan isi surat yang proporsional dengan batas margin 2.5 cm.
2. **Buku Induk Google Sheets (`Buku_Agenda_Surat_YNW`) — 1 File 4 Tab**:
   - Otomatis dibuat di dalam folder Google Drive Yayasan (`1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC`) berisi tab: `1_Surat_Keluar_Sah`, `2_Surat_Masuk`, `3_Arsip_LPJ_Legalitas`, dan `4_Database_Portal`.
3. **Auto-Numbering Surat & Penguncian Anti-Duplikat**:
   - Sistem otomatis mengisi nomor urut berikutnya (`001/SK-YNW/XII/2026`, dst.) dan mengunci agar nomor yang sudah sah tidak dapat dipakai dua kali.
4. **Siklus Revisi Dua Arah (Ketua Umum ↔ Sekretaris)**:
   - Ketua Umum (`laskar.rocknroll@gmail.com`) dapat mengembalikan draf beserta catatan revisi ke email Sekretaris (`yeyendwi@untag-sby.ac.id`), dan nomor surat tetap dipertahankan selama proses revisi.
5. **Tampilan Web Ringkas & Pencarian Cepat**:
   - Kotak status hanya menampilkan **4 surat sah terbaru**, dan tabel arsip menampilkan **5 dokumen terbaru** + kotak pencarian cepat (*live search*) untuk ribuan dokumen.

## Cara Pemasangan
1. Login ke [script.google.com](https://script.google.com) memakai **`yeyendwi@untag-sby.ac.id`**, perbarui kode proyek dengan isi **`Code.gs`**, lalu klik **Terapkan > Deployment baru > Aplikasi Web** (*Execute as: Me*, *Who has access: Anyone*).
2. Tempelkan URL Web App ke baris `APPS_SCRIPT_URL` di `script.js`.
3. Unggah seluruh file (`index.html`, `style.css`, `script.js`, `logo-yayasan.png`, `stempel-yayasan.png`, `kop-surat.jpg`, `README.md`) ke GitHub Pages Anda.
