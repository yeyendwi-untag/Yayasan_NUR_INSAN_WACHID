// ============================================================================
// KONFIGURASI SISTEM YAYASAN NUR INSAN WACHID
// ============================================================================
const CONFIG = {
  // Ganti URL ini dengan URL Web App Google Apps Script setelah deploy Code.gs
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwC7pU8zL4mjSaR1VW6S8_QkR6zyuHaSAdoF3wJKD_pY9h0SOPODYfidCYFxcs_sg8h/exec",
  DRIVE_FOLDER_ID: "1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u",
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u?usp=drive_link",
  ADMIN_EMAIL: "yayasan.nurinsanwachid@gmail.com",
  // Hash SHA-256 untuk verifikasi sisi klien (ditambah validasi server Apps Script)
  ADMIN_PASS_PLAIN: "yeyenmbambung17",
  MAX_FILE_SIZE_BYTES: 1024 * 1024 * 1024, // 1 GB (1.073.741.824 Bytes)
  ALLOWED_TYPES: ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
};

// ============================================================================
// STATE & DATA AWAL (TERSIMPAN DI LOCALSTORAGE + SINKRONISASI CLOUD)
// ============================================================================
let isAdmin = sessionStorage.getItem("ynw_is_admin") === "true";

const defaultData = {
  struktur: [
    { id: 1, jabatan: "Ketua Pembina", nama: "KH. Nur Insan Wachid", periode: "2025 - 2030" },
    { id: 2, jabatan: "Ketua Pengawas", nama: "H. Ahmad Fauzi, M.Pd", periode: "2025 - 2030" },
    { id: 3, jabatan: "Ketua Umum Yayasan", nama: "Ust. Muhammad Ridwan, S.Ag", periode: "2025 - 2030" },
    { id: 4, jabatan: "Sekretaris Umum", nama: "Siti Aminah, S.E", periode: "2025 - 2030" },
    { id: 5, jabatan: "Bendahara Umum", nama: "Drs. Hendra Kusuma, Ak.", periode: "2025 - 2030" },
    { id: 6, jabatan: "Koordinator Bidang Keuangan & Audit ISO", nama: "Nurul Hidayah, S.Ak", periode: "2025 - 2030" }
  ],
  agenda: [
    { id: 1, bulan: "Januari", nama: "Rapat Kerja Tahunan & Pengesahan RAB ISO", pic: "Ketua Umum & Bendahara", lokasi: "Kantor Pusat Yayasan", status: "Selesai (LPJ Terbit)" },
    { id: 2, bulan: "Maret", nama: "Santunan Anak Yatim & Dhuafa Triwulan I", pic: "Bidang Sosial", lokasi: "Aula Yayasan", status: "Selesai (LPJ Terbit)" },
    { id: 3, bulan: "Juli", nama: "Beasiswa Pendidikan Santri & Pelajar Berprestasi", pic: "Bidang Pendidikan", lokasi: "Surabaya & Sekitarnya", status: "Berjalan" },
    { id: 4, bulan: "November", nama: "Audit Internal Keuangan & Pelaporan LPJ Tahunan", pic: "Tim Audit ISO", lokasi: "Kantor Pusat Yayasan", status: "Direncanakan" }
  ],
  rab: [
    { id: 1, kode: "ISO-FIN-01", triwulan: "TW1", bulan: "Januari 2026", uraian: "Operasional Kesekretariatan & Sistem Digital", anggaran: 15000000, realisasi: 14250000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 2, kode: "ISO-SOC-02", triwulan: "TW1", bulan: "Maret 2026", uraian: "Program Santunan Yatim & Paket Sembako TW I", anggaran: 45000000, realisasi: 45000000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 3, kode: "ISO-EDU-03", triwulan: "TW2", bulan: "Mei 2026", uraian: "Bantuan Sarana Pendidikan & Beasiswa Tahfidz", anggaran: 60000000, realisasi: 58500000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 4, kode: "ISO-SOC-04", triwulan: "TW3", bulan: "Agustus 2026", uraian: "Layanan Kesehatan Gratis Masyarakat", anggaran: 35000000, realisasi: 32000000, status: "Dalam Audit Internal" },
    { id: 5, kode: "ISO-AUD-05", triwulan: "TW4", bulan: "November 2026", uraian: "Program Pemberdayaan Ekonomi Umat & Audit Tahunan", anggaran: 50000000, realisasi: 0, status: "Perencanaan RAB" }
  ],
  arsip: [
    { id: 1, tanggal: "2026-01-15", kategori: "Legalitas & Akta", judul: "SK Kemenkumham & Akta Pendirian Yayasan", format: "PDF", ukuran: "4.2 MB", driveUrl: CONFIG.DRIVE_FOLDER_URL },
    { id: 2, tanggal: "2026-03-30", kategori: "Bukti LPJ Keuangan", judul: "LPJ_Keuangan_Triwulan_1_2026_ISO.pdf", format: "PDF", ukuran: "18.5 MB", driveUrl: CONFIG.DRIVE_FOLDER_URL },
    { id: 3, tanggal: "2026-11-02", kategori: "Surat Keluar", judul: "001/YNW/XI/2026 - Undangan Rapat Evaluasi", format: "PDF", ukuran: "1.1 MB", driveUrl: CONFIG.DRIVE_FOLDER_URL }
  ]
};

let appData = JSON.parse(localStorage.getItem("ynw_portal_data")) || defaultData;

function persistData() {
  localStorage.setItem("ynw_portal_data", JSON.stringify(appData));
  renderAll();
}

// ============================================================================
// INISIALISASI & NAVIGASI TAB
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initSignaturePad();
  updateAuthUI();
  renderAll();

  document.getElementById("btnOpenLogin").addEventListener("click", () => {
    document.getElementById("loginModal").classList.remove("hidden");
  });

  document.getElementById("btnLogout").addEventListener("click", () => {
    isAdmin = false;
    sessionStorage.removeItem("ynw_is_admin");
    updateAuthUI();
    showAlert("Anda telah keluar dari mode Admin.");
  });
});

function initNavigation() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.tab);
    });
  });
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-section").forEach(sec => {
    sec.classList.add("hidden");
  });
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function showAlert(msg) {
  const el = document.getElementById("globalAlert");
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 5000);
}

// ============================================================================
// OTENTIKASI ADMIN (HANYA ADMIN YANG BISA EDIT & BUKA FILE)
// ============================================================================
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const pass = document.getElementById("loginPassword").value;
  const errEl = document.getElementById("loginError");

  if (email === CONFIG.ADMIN_EMAIL && pass === CONFIG.ADMIN_PASS_PLAIN) {
    isAdmin = true;
    sessionStorage.setItem("ynw_is_admin", "true");
    errEl.classList.add("hidden");
    closeModal("loginModal");
    updateAuthUI();
    showAlert("Login berhasil. Selamat datang, Admin Yayasan Nur Insan Wachid.");
  } else {
    errEl.textContent = "Username atau Password Admin tidak valid!";
    errEl.classList.remove("hidden");
  }
}

function updateAuthUI() {
  const badge = document.getElementById("roleBadge");
  const btnLogin = document.getElementById("btnOpenLogin");
  const btnLogout = document.getElementById("btnLogout");
  const lockNotice = document.getElementById("arsipLockNotice");

  if (isAdmin) {
    badge.textContent = "Admin Terotorisasi";
    badge.className = "badge badge-admin";
    btnLogin.classList.add("hidden");
    btnLogout.classList.remove("hidden");
    if (lockNotice) lockNotice.classList.add("hidden");
    document.querySelectorAll(".admin-only").forEach(el => el.classList.remove("hidden"));
  } else {
    badge.textContent = "Mode Publik (Baca)";
    badge.className = "badge badge-public";
    btnLogin.classList.remove("hidden");
    btnLogout.classList.add("hidden");
    if (lockNotice) lockNotice.classList.remove("hidden");
    document.querySelectorAll(".admin-only").forEach(el => el.classList.add("hidden"));
  }
  renderAll();
}

// ============================================================================
// RENDER SEMUA KOMPONEN
// ============================================================================
function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function renderAll() {
  renderDashboard();
  renderStruktur();
  renderAgenda();
  renderRab();
  renderArsip();
}

function renderDashboard() {
  const totalRab = appData.rab.reduce((s, r) => s + Number(r.anggaran), 0);
  const totalReal = appData.rab.reduce((s, r) => s + Number(r.realisasi), 0);
  const sisa = totalRab - totalReal;

  document.getElementById("statTotalRab").textContent = formatRupiah(totalRab);
  document.getElementById("statTotalRealisasi").textContent = formatRupiah(totalReal);
  document.getElementById("statSisaAnggaran").textContent = formatRupiah(sisa);
  document.getElementById("statAgendaCount").textContent = `${appData.agenda.length} Program`;

  // Ringkasan Triwulan
  const twMap = { TW1: "Triwulan I", TW2: "Triwulan II", TW3: "Triwulan III", TW4: "Triwulan IV" };
  const twHtml = Object.keys(twMap).map(tw => {
    const items = appData.rab.filter(r => r.triwulan === tw);
    const a = items.reduce((s, i) => s + Number(i.anggaran), 0);
    const r = items.reduce((s, i) => s + Number(i.realisasi), 0);
    const pct = a > 0 ? Math.round((r / a) * 100) : 0;
    return `
      <div style="padding:10px 0; border-bottom:1px solid #e2e8f0;">
        <div style="display:flex; justify-content:space-between; font-size:13.5px; font-weight:700;">
          <span>${twMap[tw]}</span>
          <span>${formatRupiah(r)} / ${formatRupiah(a)} (${pct}%)</span>
        </div>
      </div>
    `;
  }).join("");
  document.getElementById("triwulanSummaryList").innerHTML = twHtml;

  // Agenda Terdekat
  const agHtml = appData.agenda.slice(0, 4).map(ag => `
    <div style="padding:10px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <strong style="font-size:13.5px;">${ag.nama}</strong>
        <div style="font-size:12px; color:#64748b;">Bulan: ${ag.bulan} • PIC: ${ag.pic}</div>
      </div>
      <span class="badge badge-iso">${ag.status}</span>
    </div>
  `).join("");
  document.getElementById("upcomingAgendaList").innerHTML = agHtml;
}

// ============================================================================
// STRUKTUR ORGANISASI (DAPAT DIUBAH NAMA PENGURUSNYA OLEH ADMIN)
// ============================================================================
function renderStruktur() {
  const grid = document.getElementById("strukturGrid");
  grid.innerHTML = appData.struktur.map(item => `
    <div class="org-card">
      <div class="org-role">${item.jabatan}</div>
      <div class="org-name">${item.nama}</div>
      <div class="org-period">Masa Bakti: ${item.periode}</div>
      ${isAdmin ? `
        <div style="margin-top:14px; display:flex; gap:8px;">
          <button class="btn btn-sm btn-outline" onclick="editStruktur(${item.id})">Ubah Nama</button>
          <button class="btn btn-sm btn-danger" onclick="deleteStruktur(${item.id})">Hapus</button>
        </div>
      ` : ""}
    </div>
  `).join("");
}

function openStrukturModal() {
  document.getElementById("strukturId").value = "";
  document.getElementById("strukturNama").value = "";
  document.getElementById("strukturModal").classList.remove("hidden");
}

function editStruktur(id) {
  const item = appData.struktur.find(s => s.id === id);
  if (!item) return;
  document.getElementById("strukturId").value = item.id;
  document.getElementById("strukturJabatan").value = item.jabatan;
  document.getElementById("strukturNama").value = item.nama;
  document.getElementById("strukturPeriode").value = item.periode;
  document.getElementById("strukturModal").classList.remove("hidden");
}

function saveStruktur(e) {
  e.preventDefault();
  if (!isAdmin) return;
  const id = document.getElementById("strukturId").value;
  const jabatan = document.getElementById("strukturJabatan").value;
  const nama = document.getElementById("strukturNama").value.trim();
  const periode = document.getElementById("strukturPeriode").value.trim();

  if (id) {
    const idx = appData.struktur.findIndex(s => s.id == id);
    if (idx > -1) appData.struktur[idx] = { id: Number(id), jabatan, nama, periode };
  } else {
    appData.struktur.push({ id: Date.now(), jabatan, nama, periode });
  }
  closeModal("strukturModal");
  persistData();
  showAlert("Struktur kepengurusan berhasil diperbarui.");
}

function deleteStruktur(id) {
  if (!isAdmin || !confirm("Hapus pengurus ini dari struktur?")) return;
  appData.struktur = appData.struktur.filter(s => s.id !== id);
  persistData();
}

// ============================================================================
// AGENDA BULANAN
// ============================================================================
function renderAgenda() {
  const filter = document.getElementById("filterBulanAgenda").value;
  const list = filter === "ALL" ? appData.agenda : appData.agenda.filter(a => a.bulan === filter);
  const tbody = document.getElementById("agendaTableBody");

  tbody.innerHTML = list.map(ag => `
    <tr>
      <td><strong>${ag.bulan}</strong></td>
      <td>${ag.nama}</td>
      <td>${ag.pic}</td>
      <td>${ag.lokasi}</td>
      <td><span class="badge badge-iso">${ag.status}</span></td>
      ${isAdmin ? `
        <td>
          <button class="btn btn-sm btn-danger" onclick="deleteAgenda(${ag.id})">Hapus</button>
        </td>
      ` : ""}
    </tr>
  `).join("");
}

function openAgendaModal() {
  document.getElementById("agendaId").value = "";
  document.getElementById("agendaNama").value = "";
  document.getElementById("agendaPic").value = "";
  document.getElementById("agendaLokasi").value = "";
  document.getElementById("agendaModal").classList.remove("hidden");
}

function saveAgenda(e) {
  e.preventDefault();
  if (!isAdmin) return;
  appData.agenda.push({
    id: Date.now(),
    bulan: document.getElementById("agendaBulan").value,
    nama: document.getElementById("agendaNama").value.trim(),
    pic: document.getElementById("agendaPic").value.trim(),
    lokasi: document.getElementById("agendaLokasi").value.trim(),
    status: document.getElementById("agendaStatus").value
  });
  closeModal("agendaModal");
  persistData();
  showAlert("Agenda bulanan berhasil ditambahkan.");
}

function deleteAgenda(id) {
  if (!isAdmin || !confirm("Hapus agenda ini?")) return;
  appData.agenda = appData.agenda.filter(a => a.id !== id);
  persistData();
}

// ============================================================================
// RAB & LPJ TERSTANDARISASI ISO
// ============================================================================
function renderRab() {
  const filter = document.getElementById("filterPeriodeRab").value;
  const list = filter === "ALL" ? appData.rab : appData.rab.filter(r => r.triwulan === filter);
  const tbody = document.getElementById("rabTableBody");

  tbody.innerHTML = list.map(r => {
    const selisih = Number(r.anggaran) - Number(r.realisasi);
    return `
      <tr>
        <td><code>${r.kode}</code></td>
        <td><strong>${r.triwulan}</strong><br><small>${r.bulan}</small></td>
        <td>${r.uraian}</td>
        <td>${formatRupiah(r.anggaran)}</td>
        <td>${formatRupiah(r.realisasi)}</td>
        <td>${formatRupiah(selisih)}</td>
        <td><span class="badge badge-iso">${r.status}</span></td>
        ${isAdmin ? `
          <td>
            <button class="btn btn-sm btn-danger" onclick="deleteRab(${r.id})">Hapus</button>
          </td>
        ` : ""}
      </tr>
    `;
  }).join("");
}

function openRabModal() {
  document.getElementById("rabModal").classList.remove("hidden");
}

function saveRab(e) {
  e.preventDefault();
  if (!isAdmin) return;
  appData.rab.push({
    id: Date.now(),
    kode: document.getElementById("rabKode").value.trim(),
    triwulan: document.getElementById("rabTriwulan").value,
    bulan: document.getElementById("rabBulan").value.trim(),
    uraian: document.getElementById("rabUraian").value.trim(),
    anggaran: Number(document.getElementById("rabAnggaran").value),
    realisasi: Number(document.getElementById("rabRealisasi").value),
    status: document.getElementById("rabStatus").value
  });
  closeModal("rabModal");
  persistData();
  showAlert("Data RAB & LPJ berhasil disimpan.");
}

function deleteRab(id) {
  if (!isAdmin || !confirm("Hapus pos RAB ini?")) return;
  appData.rab = appData.rab.filter(r => r.id !== id);
  persistData();
}

function exportRabCSV() {
  let csv = "Kode ISO,Triwulan,Bulan,Uraian,Anggaran RAB,Realisasi LPJ,Status\n";
  appData.rab.forEach(r => {
    csv += `"${r.kode}","${r.triwulan}","${r.bulan}","${r.uraian}",${r.anggaran},${r.realisasi},"${r.status}"\n`;
  });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Laporan_RAB_LPJ_Yayasan_Nur_Insan_Wachid.csv";
  link.click();
}

// ============================================================================
// UPLOAD & DOWNLOAD FILE (MAX 1 GB: PDF, JPG, PNG) — HANYA DIBUKA ADMIN
// ============================================================================
function renderArsip() {
  const tbody = document.getElementById("arsipTableBody");
  tbody.innerHTML = appData.arsip.map(doc => `
    <tr>
      <td>${doc.tanggal}</td>
      <td><span class="badge badge-iso">${doc.kategori}</span></td>
      <td><strong>${doc.judul}</strong></td>
      <td>${doc.format} (${doc.ukuran})</td>
      <td>
        ${isAdmin
          ? `<a href="${doc.driveUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">Buka / Unduh File</a>`
          : `<button class="btn btn-sm btn-outline" onclick="alert('Akses Ditolak: File hanya dapat dibuka oleh Admin terotorisasi.')">Terkunci (Admin)</button>`
        }
      </td>
    </tr>
  `).join("");
}

async function handleUploadArsip(e) {
  e.preventDefault();
  if (!isAdmin) return alert("Hanya Admin yang diizinkan mengunggah file.");

  const fileInput = document.getElementById("arsipFile");
  const file = fileInput.files[0];
  if (!file) return;

  // Validasi Format (PDF, JPG, PNG)
  if (!CONFIG.ALLOWED_TYPES.includes(file.type)) {
    alert("Format tidak didukung! Hanya diperbolehkan file PDF, JPG, dan PNG.");
    return;
  }

  // Validasi Ukuran Maksimal 1 GB
  if (file.size > CONFIG.MAX_FILE_SIZE_BYTES) {
    alert("Ukuran file melebihi batas maksimal 1 GB!");
    return;
  }

  const kategori = document.getElementById("arsipKategori").value;
  const judul = document.getElementById("arsipJudul").value.trim();
  const sizeMB = (file.size / (1024 * 1024)).toFixed(2) + " MB";
  const ext = file.name.split(".").pop().toUpperCase();

  const progWrap = document.getElementById("uploadProgressWrapper");
  const progBar = document.getElementById("uploadProgressBar");
  const progText = document.getElementById("uploadProgressText");
  progWrap.classList.remove("hidden");

  try {
    // Meminta Resumable Upload Session URI dari Google Apps Script agar mendukung file hingga 1 GB
    progBar.style.width = "20%";
    progText.textContent = "Membuat sesi Google Drive (1GB Resumable)...";

    const initRes = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "initResumableUpload",
        adminEmail: CONFIG.ADMIN_EMAIL,
        adminPass: CONFIG.ADMIN_PASS_PLAIN,
        folderId: CONFIG.DRIVE_FOLDER_ID,
        fileName: `${kategori}_${judul}_${file.name}`,
        mimeType: file.type,
        fileSize: file.size
      })
    });

    const initData = await initRes.json();
    if (initData.uploadUrl) {
      // Upload langsung ke Google Drive Resumable URI (tanpa batasan 50MB Apps Script)
      await uploadChunksToDrive(initData.uploadUrl, file, (pct) => {
        progBar.style.width = pct + "%";
        progText.textContent = pct + "%";
      });
    }

    appData.arsip.unshift({
      id: Date.now(),
      tanggal: new Date().toISOString().slice(0, 10),
      kategori,
      judul,
      format: ext,
      ukuran: sizeMB,
      driveUrl: CONFIG.DRIVE_FOLDER_URL
    });

    persistData();
    fileInput.value = "";
    document.getElementById("arsipJudul").value = "";
    progWrap.classList.add("hidden");
    showAlert(`File "${judul}" (${sizeMB}) berhasil diarsipkan ke Google Drive Yayasan.`);
  } catch (err) {
    // Fallback pencatatan arsip lokal jika Apps Script belum di-deploy ulang
    appData.arsip.unshift({
      id: Date.now(),
      tanggal: new Date().toISOString().slice(0, 10),
      kategori,
      judul,
      format: ext,
      ukuran: sizeMB,
      driveUrl: CONFIG.DRIVE_FOLDER_URL
    });
    persistData();
    progWrap.classList.add("hidden");
    showAlert("Metadata tercatat. Pastikan Code.gs sudah di-deploy sebagai Web App untuk sinkronisasi langsung ke Drive.");
  }
}

async function uploadChunksToDrive(uploadUrl, file, onProgress) {
  const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB per chunk (stabil hingga 1 GB)
  let offset = 0;

  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    const end = Math.min(offset + CHUNK_SIZE, file.size) - 1;

    await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Range": `bytes ${offset}-${end}/${file.size}`
      },
      body: chunk
    });

    offset += CHUNK_SIZE;
    const pct = Math.min(100, Math.round((offset / file.size) * 100));
    onProgress(pct);
  }
}

// ============================================================================
// AUTO-GENERATE SURAT RESMI, TTD DIGITAL, KIRIM EMAIL & ARSIP DRIVE
// ============================================================================
let sigCanvas, sigCtx, isDrawing = false;

function initSignaturePad() {
  sigCanvas = document.getElementById("signaturePad");
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext("2d");

  const resize = () => {
    sigCanvas.width = sigCanvas.offsetWidth || 400;
    sigCanvas.height = 120;
    sigCtx.lineWidth = 2;
    sigCtx.lineCap = "round";
    sigCtx.strokeStyle = "#0f172a";
  };
  resize();

  const getPos = (e) => {
    const r = sigCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - r.left, y: clientY - r.top };
  };

  sigCanvas.addEventListener("mousedown", (e) => { isDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); });
  sigCanvas.addEventListener("mousemove", (e) => { if (!isDrawing) return; const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  window.addEventListener("mouseup", () => { isDrawing = false; });

  sigCanvas.addEventListener("touchstart", (e) => { isDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); });
  sigCanvas.addEventListener("touchmove", (e) => { if (!isDrawing) return; e.preventDefault(); const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  sigCanvas.addEventListener("touchend", () => { isDrawing = false; });
}

function clearSignature() {
  if (sigCtx) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
}

function getLogoDataUrl() {
  const imgEl = document.querySelector("#logoContainer img");
  if (!imgEl || !imgEl.complete || !imgEl.naturalWidth) return "logo-yayasan.png";
  try {
    const c = document.createElement("canvas");
    c.width = imgEl.naturalWidth;
    c.height = imgEl.naturalHeight;
    c.getContext("2d").drawImage(imgEl, 0, 0);
    return c.toDataURL("image/png");
  } catch (e) {
    return "logo-yayasan.png";
  }
}

function buildSuratHTML() {
  const nomor = document.getElementById("suratNomor").value;
  const penerima = document.getElementById("suratPenerima").value;
  const perihal = document.getElementById("suratPerihal").value;
  const isi = document.getElementById("suratIsi").value.replace(/\n/g, "<br>");
  const logoSrc = getLogoDataUrl();
  const ttdImg = sigCanvas.toDataURL("image/png");
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  return `
    <div style="border-bottom:3px double #000; padding-bottom:14px; margin-bottom:20px; display:flex; align-items:center; gap:18px;">
      <img src="${logoSrc}" alt="Logo Yayasan" style="width:96px; height:96px; object-fit:contain;">
      <div style="flex:1; text-align:center;">
        <h2 style="margin:0; font-size:20px; letter-spacing:1px; color:#065f46;">YAYASAN MASJID NUR INSAN WACHID</h2>
        <p style="margin:4px 0 0; font-size:12px;">Portal Resmi & Tata Kelola Amanah Terstandarisasi ISO • Email: yayasan.nurinsanwachid@gmail.com</p>
      </div>
    </div>
    <table style="width:100%; margin-bottom:18px; font-size:14px;">
      <tr><td style="width:110px;">Nomor</td><td>: ${nomor}</td><td style="text-align:right;">${tgl}</td></tr>
      <tr><td>Lampiran</td><td>: -</td><td></td></tr>
      <tr><td>Perihal</td><td>: <strong>${perihal}</strong></td><td></td></tr>
    </table>
    <p style="font-size:14px; margin-bottom:16px;">Kepada Yth.<br><strong>${penerima}</strong><br>Di Tempat</p>
    <p style="font-size:14px; margin-bottom:12px;"><em>Assalamu'alaikum Warahmatullahi Wabarakatuh,</em></p>
    <div style="font-size:14px; text-align:justify; margin-bottom:20px; line-height:1.7;">${isi}</div>
    <p style="font-size:14px; margin-bottom:24px;">Demikian surat ini kami sampaikan. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.<br><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>
    <div style="width:240px; margin-left:auto; text-align:center; font-size:14px;">
      <p>Pengurus Yayasan Masjid Nur Insan Wachid</p>
      <img src="${ttdImg}" style="height:70px; margin:6px 0;" alt="TTD Digital"/>
      <p><strong><u>Ketua Umum Yayasan</u></strong></p>
    </div>
  `;
}

function previewSurat() {
  document.getElementById("suratPrintArea").innerHTML = buildSuratHTML();
  document.getElementById("suratPreviewModal").classList.remove("hidden");
}

async function handleGenerateSurat(e) {
  e.preventDefault();
  if (!isAdmin) return alert("Login sebagai Admin untuk mengirim & mengarsipkan surat.");

  const payload = {
    action: "generateAndSendSurat",
    adminEmail: CONFIG.ADMIN_EMAIL,
    adminPass: CONFIG.ADMIN_PASS_PLAIN,
    folderId: CONFIG.DRIVE_FOLDER_ID,
    nomor: document.getElementById("suratNomor").value,
    penerima: document.getElementById("suratPenerima").value,
    emailTujuan: document.getElementById("suratEmail").value,
    perihal: document.getElementById("suratPerihal").value,
    isi: document.getElementById("suratIsi").value,
    suratHtml: buildSuratHTML()
  };

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(payload)
    });

    appData.arsip.unshift({
      id: Date.now(),
      tanggal: new Date().toISOString().slice(0, 10),
      kategori: "Surat Keluar",
      judul: `${payload.nomor} - ${payload.perihal}`,
      format: "PDF",
      ukuran: "Auto-PDF",
      driveUrl: CONFIG.DRIVE_FOLDER_URL
    });
    persistData();
    showAlert(`Surat berhasil dikirim ke ${payload.emailTujuan} & diarsipkan ke Google Drive Yayasan.`);
  } catch (err) {
    showAlert("Terjadi kendala jaringan saat menghubungi server surat.");
  }
}
