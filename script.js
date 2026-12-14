// ============================================================================
// PORTAL YAYASAN MASJID NUR INSAN WACHID (V4.3 — ENTERPRISE GOVERNANCE)
// Fitur: Kop Surat JPG Auto-Fit PDF, Margin Proporsional A4/F4, Auto-Number
// Anti-Duplikat, Revisi 2 Arah Ketua-Sekretaris, Direct Drive File Link,
// & Google Sheets 4 Tab
// ============================================================================
const CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxx0O7wkf2PhF0he39lBFkFG8SCsBDj1mECsShMZF4Nf4C3rcnUbS7bYLfF46IDh1E0/exec",
  DRIVE_FOLDER_ID: "1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u",
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u?usp=drive_link",
  ADMIN_EMAIL: "yeyendwi@untag-sby.ac.id",
  ADMIN_PASS_HASH: "6148d88c0bfb6c84d9afce9c69e91644476c74327450a14e37c6374c31a676e0",
  KETUA_EMAIL: "laskar.rocknroll@gmail.com",
  MAX_FILE_SIZE_BYTES: 1024 * 1024 * 1024, // 1 GB
  ALLOWED_TYPES: ["application/pdf", "image/jpeg", "image/jpg", "image/png"]
};

let isAdmin = sessionStorage.getItem("ynw_is_admin") === "true";

const defaultData = {
  struktur: [
    { id: 1, jabatan: "Ketua Pembina", nama: "KH. Nur Insan Wachid", periode: "2025 - 2030" },
    { id: 2, jabatan: "Ketua Pengawas", nama: "H. Ahmad Fauzi, M.Pd", periode: "2025 - 2030" },
    { id: 3, jabatan: "Ketua Umum Yayasan", nama: "Ust. Muhammad Ridwan, S.Ag", periode: "2025 - 2030" },
    { id: 4, jabatan: "Sekretaris Umum", nama: "Yeyen Dwi", periode: "2025 - 2030" },
    { id: 5, jabatan: "Bendahara Umum", nama: "Drs. Hendra Kusuma, Ak.", periode: "2025 - 2030" },
    { id: 6, jabatan: "Koordinator Bidang Keuangan & Audit ISO", nama: "Nurul Hidayah, S.Ak", periode: "2025 - 2030" }
  ],
  agenda: [
    { id: 1, bulan: "Januari", nama: "Rapat Kerja Tahunan & Pengesahan RAB ISAK 35", pic: "Ketua Umum & Bendahara", lokasi: "Kantor Pusat Yayasan", status: "Selesai (LPJ Terbit)" },
    { id: 2, bulan: "Maret", nama: "Santunan Anak Yatim & Dhuafa Triwulan I", pic: "Bidang Sosial", lokasi: "Aula Yayasan", status: "Selesai (LPJ Terbit)" },
    { id: 3, bulan: "Juli", nama: "Beasiswa Pendidikan Santri & Pelajar Berprestasi", pic: "Bidang Pendidikan", lokasi: "Surabaya & Sekitarnya", status: "Berjalan" },
    { id: 4, bulan: "Desember", nama: "Audit Internal Keuangan & Pelaporan LPJ Tahunan", pic: "Tim Audit ISO", lokasi: "Kantor Pusat Yayasan", status: "Direncanakan" }
  ],
  rab: [
    { id: 1, kode: "ISAK-FIN-01", triwulan: "TW1", bulan: "Januari 2026", uraian: "Operasional Kesekretariatan & Sistem Tata Kelola Digital", anggaran: 15000000, realisasi: 14250000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 2, kode: "ISAK-SOC-02", triwulan: "TW1", bulan: "Maret 2026", uraian: "Program Santunan Yatim & Paket Sembako Triwulan I", anggaran: 45000000, realisasi: 45000000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 3, kode: "ISAK-EDU-03", triwulan: "TW2", bulan: "Mei 2026", uraian: "Bantuan Sarana Pendidikan & Beasiswa Tahfidz", anggaran: 60000000, realisasi: 58500000, status: "Terverifikasi ISO (LPJ Lengkap)" },
    { id: 4, kode: "ISAK-SOC-04", triwulan: "TW3", bulan: "Agustus 2026", uraian: "Layanan Kesehatan Gratis Masyarakat", anggaran: 35000000, realisasi: 32000000, status: "Dalam Audit Internal" },
    { id: 5, kode: "ISAK-AUD-05", triwulan: "TW4", bulan: "Desember 2026", uraian: "Program Pemberdayaan Ekonomi Umat & Audit Tahunan", anggaran: 50000000, realisasi: 0, status: "Perencanaan RAB" }
  ],
  arsip: [
    { id: 1, tanggal: "2026-01-15", kategori: "Legalitas & Akta", judul: "SK Kemenkumham & Akta Pendirian Yayasan", format: "PDF", ukuran: "4.2 MB", driveUrl: CONFIG.DRIVE_FOLDER_URL },
    { id: 2, tanggal: "2026-03-30", kategori: "Bukti LPJ Keuangan", judul: "LPJ_Keuangan_Triwulan_1_2026_ISAK35.pdf", format: "PDF", ukuran: "18.5 MB", driveUrl: CONFIG.DRIVE_FOLDER_URL }
  ],
  suratRecords: [],
  approvedSurat: [],
  sheetsUrl: CONFIG.DRIVE_FOLDER_URL
};

let appData = JSON.parse(localStorage.getItem("ynw_portal_data_v4")) || defaultData;
if (!Array.isArray(appData.approvedSurat)) appData.approvedSurat = [];

async function persistData(syncToCloud = true) {
  localStorage.setItem("ynw_portal_data_v4", JSON.stringify(appData));
  renderAll();

  if (syncToCloud && isAdmin) {
    try {
      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body: JSON.stringify({
          action: "syncDatabase",
          adminEmail: CONFIG.ADMIN_EMAIL,
          adminPassHash: sessionStorage.getItem("ynw_admin_hash") || "",
          payload: {
            struktur: appData.struktur,
            agenda: appData.agenda,
            rab: appData.rab,
            arsip: appData.arsip,
            suratRecords: appData.suratRecords
          }
        })
      });
    } catch (e) {}
  }
}

async function loadFromCloudDatabase() {
  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getDatabase`);
    const data = await res.json();
    if (data && data.status === "success") {
      if (data.sheetsUrl) {
        appData.sheetsUrl = data.sheetsUrl;
        const btn = document.getElementById("btnOpenSheetsLogbook");
        if (btn) btn.href = data.sheetsUrl;
      }
      if (data.database) {
        const db = data.database;
        if (Array.isArray(db.struktur) && db.struktur.length > 0) appData.struktur = db.struktur;
        if (Array.isArray(db.agenda) && db.agenda.length > 0) appData.agenda = db.agenda;
        if (Array.isArray(db.rab) && db.rab.length > 0) appData.rab = db.rab;
        if (Array.isArray(db.arsip) && db.arsip.length > 0) appData.arsip = db.arsip;
        if (Array.isArray(db.suratRecords)) appData.suratRecords = db.suratRecords;
      }

      if (Array.isArray(data.activeDrafts)) {
        data.activeDrafts.forEach(cloudDraft => {
          const idx = (appData.suratRecords || []).findIndex(r => r.id === cloudDraft.id);
          if (idx > -1) {
            appData.suratRecords[idx] = { ...appData.suratRecords[idx], ...cloudDraft };
          } else {
            appData.suratRecords.unshift(cloudDraft);
          }
        });
      }

      const sheetApproved = Array.isArray(data.approvedSurat)
        ? data.approvedSurat
        : (data.database && Array.isArray(data.database.approvedSurat) ? data.database.approvedSurat : []);

      appData.approvedSurat = sheetApproved;

      sheetApproved.forEach(sa => {
        const match = (appData.suratRecords || []).find(
          r => String(r.nomor || "").trim().toLowerCase() === String(sa.nomor || "").trim().toLowerCase()
        );
        if (match) {
          match.status = "Disetujui & Terkirim";
          match.approvedDate = sa.tanggalSah;
          match.pdfUrl = sa.fileUrl;
        }
      });

      localStorage.setItem("ynw_portal_data_v4", JSON.stringify(appData));
      renderAll();
      if (isAdmin) generateNextSuratNumber(false);
    }
  } catch (e) {}
}

// ============================================================================
// INISIALISASI & KONTROL AKSES
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initSignaturePad();
  updateAuthUI();
  renderAll();
  if (isAdmin) {
    generateNextSuratNumber(false);
    updateEditorPaperScale();
  }
  loadFromCloudDatabase();
  checkQuotaFromServer();
  checkIncomingApprovalLink();

  document.getElementById("btnOpenLogin").addEventListener("click", () => {
    document.getElementById("loginModal").classList.remove("hidden");
  });

  document.getElementById("btnLogout").addEventListener("click", () => {
    isAdmin = false;
    sessionStorage.removeItem("ynw_is_admin");
    sessionStorage.removeItem("ynw_admin_hash");
    switchTab("dashboard");
    updateAuthUI();
    showAlert("Anda telah keluar dari Ruang Admin. Tampilan kembali ke Mode Publik.");
  });
});

function initNavigation() {
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      if (target === "arsip" && !isAdmin) return;
      switchTab(target);
      if (target === "arsip") loadFromCloudDatabase();
    });
  });
}

function switchTab(tabName) {
  if (tabName === "arsip" && !isAdmin) tabName = "dashboard";
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-section").forEach(sec => sec.classList.add("hidden"));
  const activeSec = document.getElementById(`tab-${tabName}`);
  if (activeSec) activeSec.classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function showAlert(msg) {
  const el = document.getElementById("globalAlert");
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 6500);
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const pass = document.getElementById("loginPassword").value;
  const errEl = document.getElementById("loginError");
  const inputHash = await sha256Hex(pass);

  if (email === CONFIG.ADMIN_EMAIL && inputHash === CONFIG.ADMIN_PASS_HASH) {
    isAdmin = true;
    sessionStorage.setItem("ynw_is_admin", "true");
    sessionStorage.setItem("ynw_admin_hash", inputHash);
    errEl.classList.add("hidden");
    closeModal("loginModal");
    updateAuthUI();
    generateNextSuratNumber(false);
    updateEditorPaperScale();
    loadFromCloudDatabase();
    showAlert("Otorisasi berhasil. Selamat datang Admin (yeyendwi@untag-sby.ac.id).");
  } else {
    errEl.textContent = "Username atau Password Admin tidak valid!";
    errEl.classList.remove("hidden");
  }
}

function updateAuthUI() {
  const badge = document.getElementById("roleBadge");
  const btnLogin = document.getElementById("btnOpenLogin");
  const btnLogout = document.getElementById("btnLogout");

  if (isAdmin) {
    badge.textContent = "Admin Terotorisasi";
    badge.className = "badge badge-admin";
    btnLogin.classList.add("hidden");
    btnLogout.classList.remove("hidden");
    document.querySelectorAll(".admin-only").forEach(el => el.classList.remove("hidden"));
    const btnSheets = document.getElementById("btnOpenSheetsLogbook");
    if (btnSheets && appData.sheetsUrl) btnSheets.href = appData.sheetsUrl;
  } else {
    badge.textContent = "Mode Publik (Baca)";
    badge.className = "badge badge-public";
    btnLogin.classList.remove("hidden");
    btnLogout.classList.add("hidden");
    document.querySelectorAll(".admin-only").forEach(el => el.classList.add("hidden"));
    const arsipTab = document.getElementById("tab-arsip");
    if (arsipTab && !arsipTab.classList.contains("hidden")) switchTab("dashboard");
  }
  renderAll();
}

// ============================================================================
// RENDER DASHBOARD, STRUKTUR, AGENDA, & RAB
// ============================================================================
function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function renderAll() {
  renderDashboard();
  renderStruktur();
  renderAgenda();
  renderRab();
  if (isAdmin) {
    renderArsip();
    renderApprovedSuratOnly();
    renderRevisionAlerts();
  }
}

function renderDashboard() {
  const totalRab = appData.rab.reduce((s, r) => s + Number(r.anggaran), 0);
  const totalReal = appData.rab.reduce((s, r) => s + Number(r.realisasi), 0);
  document.getElementById("statTotalRab").textContent = formatRupiah(totalRab);
  document.getElementById("statTotalRealisasi").textContent = formatRupiah(totalReal);
  document.getElementById("statSisaAnggaran").textContent = formatRupiah(totalRab - totalReal);
  document.getElementById("statAgendaCount").textContent = `${appData.agenda.length} Program`;

  const twMap = { TW1: "Triwulan I", TW2: "Triwulan II", TW3: "Triwulan III", TW4: "Triwulan IV" };
  document.getElementById("triwulanSummaryList").innerHTML = Object.keys(twMap).map(tw => {
    const items = appData.rab.filter(r => r.triwulan === tw);
    const a = items.reduce((s, i) => s + Number(i.anggaran), 0);
    const r = items.reduce((s, i) => s + Number(i.realisasi), 0);
    const pct = a > 0 ? Math.round((r / a) * 100) : 0;
    return `<div style="padding:10px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; font-size:13.5px; font-weight:700;">
      <span>${twMap[tw]}</span><span>${formatRupiah(r)} / ${formatRupiah(a)} (${pct}%)</span></div>`;
  }).join("");

  document.getElementById("upcomingAgendaList").innerHTML = appData.agenda.slice(0, 4).map(ag => `
    <div style="padding:10px 0; border-bottom:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
      <div><strong style="font-size:13.5px;">${ag.nama}</strong><div style="font-size:12px; color:#64748b;">Bulan: ${ag.bulan} • PIC: ${ag.pic}</div></div>
      <span class="badge badge-iso">${ag.status}</span>
    </div>`).join("");
}

function renderStruktur() {
  document.getElementById("strukturGrid").innerHTML = appData.struktur.map(item => `
    <div class="org-card">
      <div class="org-role">${item.jabatan}</div>
      <div class="org-name">${item.nama}</div>
      <div class="org-period">Masa Bakti: ${item.periode}</div>
      ${isAdmin ? `<div style="margin-top:14px; display:flex; gap:8px;">
        <button class="btn btn-sm btn-outline" onclick="editStruktur(${item.id})">Ubah Nama</button>
        <button class="btn btn-sm btn-danger" onclick="deleteStruktur(${item.id})">Hapus</button>
      </div>` : ""}
    </div>`).join("");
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
  persistData(true);
  showAlert("Struktur kepengurusan diperbarui & disinkronkan ke Google Sheets.");
}

function deleteStruktur(id) {
  if (!isAdmin || !confirm("Hapus pengurus ini?")) return;
  appData.struktur = appData.struktur.filter(s => s.id !== id);
  persistData(true);
}

function renderAgenda() {
  const filter = document.getElementById("filterBulanAgenda").value;
  const list = filter === "ALL" ? appData.agenda : appData.agenda.filter(a => a.bulan === filter);
  document.getElementById("agendaTableBody").innerHTML = list.map(ag => `
    <tr>
      <td><strong>${ag.bulan}</strong></td><td>${ag.nama}</td><td>${ag.pic}</td><td>${ag.lokasi}</td>
      <td><span class="badge badge-iso">${ag.status}</span></td>
      ${isAdmin ? `<td><button class="btn btn-sm btn-danger" onclick="deleteAgenda(${ag.id})">Hapus</button></td>` : ""}
    </tr>`).join("");
}

function openAgendaModal() {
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
  persistData(true);
  showAlert("Agenda bulanan ditambahkan & disinkronkan.");
}

function deleteAgenda(id) {
  if (!isAdmin || !confirm("Hapus agenda ini?")) return;
  appData.agenda = appData.agenda.filter(a => a.id !== id);
  persistData(true);
}

function renderRab() {
  const filter = document.getElementById("filterPeriodeRab").value;
  const list = filter === "ALL" ? appData.rab : appData.rab.filter(r => r.triwulan === filter);
  document.getElementById("rabTableBody").innerHTML = list.map(r => `
    <tr>
      <td><code>${r.kode}</code></td>
      <td><strong>${r.triwulan}</strong><br><small>${r.bulan}</small></td>
      <td>${r.uraian}</td>
      <td>${formatRupiah(r.anggaran)}</td>
      <td>${formatRupiah(r.realisasi)}</td>
      <td>${formatRupiah(Number(r.anggaran) - Number(r.realisasi))}</td>
      <td><span class="badge badge-iso">${r.status}</span></td>
      ${isAdmin ? `<td><button class="btn btn-sm btn-danger" onclick="deleteRab(${r.id})">Hapus</button></td>` : ""}
    </tr>`).join("");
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
  persistData(true);
  showAlert("Data RAB & LPJ ISAK 35 disimpan & disinkronkan.");
}

function deleteRab(id) {
  if (!isAdmin || !confirm("Hapus pos RAB ini?")) return;
  appData.rab = appData.rab.filter(r => r.id !== id);
  persistData(true);
}

function exportRabCSV() {
  if (!isAdmin) return;
  let csv = "Kode ISAK/ISO,Triwulan,Bulan,Uraian,Anggaran RAB,Realisasi LPJ,Status\n";
  appData.rab.forEach(r => {
    csv += `"${r.kode}","${r.triwulan}","${r.bulan}","${r.uraian}",${r.anggaran},${r.realisasi},"${r.status}"\n`;
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  link.download = "Laporan_RAB_LPJ_ISAK35_Yayasan_Nur_Insan_Wachid.csv";
  link.click();
}

// ============================================================================
// AUTO-NUMBERING ANTI-DUPLIKAT & EDITOR PROPORSIONAL MARGIN KERTAS
// ============================================================================
function toRomanMonth(m) {
  const romans = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  return romans[m] || "XII";
}

function getAllUsedNomorList() {
  const fromDrafts = (appData.suratRecords || []).map(r => ({
    id: r.id,
    nomor: String(r.nomor || "").trim(),
    status: r.status || "Terdaftar"
  }));
  const fromSheets = (appData.approvedSurat || []).map(sa => ({
    id: "SHEET-" + sa.nomor,
    nomor: String(sa.nomor || "").trim(),
    status: sa.status || "SAH TTD & STEMPEL"
  }));
  return [...fromSheets, ...fromDrafts];
}

function generateNextSuratNumber(forceOverwrite = false) {
  const editingId = document.getElementById("editingDraftId")?.value;
  if (editingId && !forceOverwrite) return;

  const jenis = document.getElementById("suratJenis")?.value || "SK";
  const now = new Date();
  const romanMonth = toRomanMonth(now.getMonth());
  const year = now.getFullYear();

  let maxSeq = 0;
  getAllUsedNomorList().forEach(rec => {
    const match = String(rec.nomor || "").match(/^(\d{3})\//);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxSeq) maxSeq = num;
    }
  });

  const nextSeq = String(maxSeq + 1).padStart(3, "0");
  const candidate = `${nextSeq}/${jenis}-YNW/${romanMonth}/${year}`;
  const nomorInput = document.getElementById("suratNomor");
  if (nomorInput) {
    nomorInput.value = candidate;
    validateNomorUniqueness();
  }
}

function validateNomorUniqueness() {
  const nomorInput = document.getElementById("suratNomor");
  const statusEl = document.getElementById("nomorStatusText");
  const submitBtn = document.getElementById("btnKirimKetua");
  const editingId = document.getElementById("editingDraftId")?.value || "";
  if (!nomorInput || !statusEl) return true;

  const val = nomorInput.value.trim().toLowerCase();
  if (!val) {
    statusEl.textContent = "Nomor surat wajib diisi.";
    statusEl.style.color = "#dc2626";
    if (submitBtn) submitBtn.disabled = true;
    return false;
  }

  const duplicate = getAllUsedNomorList().find(
    r => r.nomor.toLowerCase() === val && r.id !== editingId
  );

  if (duplicate) {
    statusEl.textContent = `DITOLAK: Nomor "${nomorInput.value}" sudah terpakai (${duplicate.status}). Gunakan nomor urut berikutnya!`;
    statusEl.style.color = "#dc2626";
    if (submitBtn) submitBtn.disabled = true;
    return false;
  }

  statusEl.textContent = editingId
    ? `Mode Revisi Aktif: Nomor "${nomorInput.value}" tetap digunakan untuk perbaikan ini.`
    : `Nomor "${nomorInput.value}" valid, unik, dan terkunci untuk surat ini.`;
  statusEl.style.color = "#065f46";
  if (submitBtn) submitBtn.disabled = false;
  return true;
}

function updateEditorPaperScale() {
  const size = document.getElementById("suratPaperSize")?.value || "A4";
  const badge = document.getElementById("paperMarginBadge");
  const textarea = document.getElementById("suratIsi");
  if (!badge || !textarea) return;

  if (size === "F4") {
    badge.textContent = "Kertas F4 (21.5×33 cm) • Area Teks 16.5 cm";
    textarea.rows = 13;
  } else {
    badge.textContent = "Kertas A4 (21×29.7 cm) • Area Teks 16 cm";
    textarea.rows = 10;
  }
}

// ============================================================================
// BUILD HTML SURAT DENGAN KOP JPG FULL-WIDTH AUTO-FIT PDF & STEMPEL BIRU
// ============================================================================
function imageToBase64DataUrl(srcPath) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0);
      resolve(c.toDataURL(srcPath.endsWith(".jpg") ? "image/jpeg" : "image/png", 0.96));
    };
    img.onerror = () => resolve(srcPath);
    img.src = srcPath;
  });
}

async function buildSuratHTML(draftObj, includeStampAndSign = false, signatureDataUrl = "") {
  const kopSrc = await imageToBase64DataUrl("kop-surat.jpg");
  const stampSrc = includeStampAndSign ? await imageToBase64DataUrl("stempel-yayasan.png") : "";
  const isiFormatted = (draftObj.isi || "").replace(/\n/g, "<br>");
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const paperSize = draftObj.paperSize || "A4";
  const pageRule = paperSize === "F4" ? "215mm 330mm" : "A4 portrait";

  const ttdBlock = includeStampAndSign
    ? `<div style="position:relative; height:108px; margin:4px auto;">
         <img src="${stampSrc}" alt="Stempel Resmi Yayasan" style="position:absolute; left:6px; top:-6px; width:108px; height:108px; object-fit:contain; opacity:0.86; pointer-events:none;">
         <img src="${signatureDataUrl}" alt="TTD Ketua Umum" style="position:relative; z-index:2; height:80px; margin-top:14px;">
       </div>`
    : `<div style="height:85px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:12px; font-style:italic;">
         [Menunggu Pengesahan TTD & Stempel Ketua Umum]
       </div>`;

  return `
    <style>
      @page { size: ${pageRule}; margin: 18mm 22mm 22mm 22mm; }
    </style>
    <div style="width:100%; font-family:'Times New Roman', Times, serif; color:#000000; box-sizing:border-box;">
      <div style="width:100%; margin-bottom:18px;">
        <img src="${kopSrc}" alt="Kop Surat Yayasan Masjid Nur Insan Wachid" style="width:100%; max-width:100%; height:auto; display:block;">
      </div>

      <table style="width:100%; margin-bottom:18px; font-size:14.5px; border-collapse:collapse;">
        <tr><td style="width:95px; padding:2px 0;">Nomor</td><td style="padding:2px 0;">: ${draftObj.nomor}</td><td style="text-align:right; padding:2px 0;">Surabaya, ${tgl}</td></tr>
        <tr><td style="padding:2px 0;">Lampiran</td><td style="padding:2px 0;">: -</td><td></td></tr>
        <tr><td style="padding:2px 0;">Perihal</td><td style="padding:2px 0;">: <strong>${draftObj.perihal}</strong></td><td></td></tr>
      </table>

      <p style="font-size:14.5px; margin-bottom:16px; line-height:1.5;">Kepada Yth.<br><strong>${draftObj.penerima}</strong><br>Di Tempat</p>
      <p style="font-size:14.5px; margin-bottom:12px;"><em>Assalamu'alaikum Warahmatullahi Wabarakatuh,</em></p>

      <div style="font-size:14.5px; text-align:justify; margin-bottom:20px; line-height:1.75; word-wrap:break-word;">${isiFormatted}</div>

      <p style="font-size:14.5px; margin-bottom:26px; line-height:1.6;">Demikian surat ini kami sampaikan. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.<br><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>

      <div style="width:270px; margin-left:auto; text-align:center; font-size:14.5px; page-break-inside:avoid;">
        <p style="margin-bottom:2px;">Pengurus Yayasan Masjid Nur Insan Wachid</p>
        ${ttdBlock}
        <p style="margin-top:2px;"><strong><u>Ketua Umum Yayasan</u></strong></p>
      </div>
    </div>
  `;
}

async function previewSurat() {
  if (!isAdmin) return;
  const draft = {
    nomor: document.getElementById("suratNomor").value,
    penerima: document.getElementById("suratPenerima").value,
    perihal: document.getElementById("suratPerihal").value,
    isi: document.getElementById("suratIsi").value,
    paperSize: document.getElementById("suratPaperSize").value
  };
  document.getElementById("suratPrintArea").innerHTML = await buildSuratHTML(draft, false);
  document.getElementById("suratPreviewModal").classList.remove("hidden");
}

// ============================================================================
// KIRIM PERMOHONAN TTD & SIKLUS REVISI DUA ARAH
// ============================================================================
async function handleRequestKetuaApproval(e) {
  e.preventDefault();
  if (!isAdmin) return;
  if (!validateNomorUniqueness()) return;

  const recipients = parseEmails(document.getElementById("suratEmail").value);
  if (recipients.length === 0) return alert("Masukkan minimal 1 alamat email tujuan yang valid.");

  const editingId = document.getElementById("editingDraftId").value;
  const draftId = editingId || ("YNW-" + Date.now());
  const baseUrl = window.location.origin + window.location.pathname;
  const approveLink = `${baseUrl}?approve=${draftId}`;

  const draft = {
    id: draftId,
    tanggal: new Date().toISOString().slice(0, 10),
    jenis: document.getElementById("suratJenis").value,
    paperSize: document.getElementById("suratPaperSize").value,
    nomor: document.getElementById("suratNomor").value.trim(),
    penerima: document.getElementById("suratPenerima").value.trim(),
    recipients: recipients,
    perihal: document.getElementById("suratPerihal").value.trim(),
    isi: document.getElementById("suratIsi").value.trim(),
    status: "Menunggu TTD Ketua Umum",
    revisionNote: "",
    approveLink: approveLink,
    pdfUrl: ""
  };

  const idx = appData.suratRecords.findIndex(r => r.id === draftId);
  if (idx > -1) {
    appData.suratRecords[idx] = draft;
  } else {
    appData.suratRecords.unshift(draft);
  }

  cancelEditRevision(false);
  persistData(true);

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({
        action: "requestKetuaApproval",
        adminEmail: CONFIG.ADMIN_EMAIL,
        adminPassHash: sessionStorage.getItem("ynw_admin_hash") || "",
        folderId: CONFIG.DRIVE_FOLDER_ID,
        ketuaEmail: CONFIG.KETUA_EMAIL,
        draft: draft
      })
    });
    showAlert(`Permohonan TTD surat ${draft.nomor} (${recipients.length} penerima) berhasil dikirim ke Ketua Umum (${CONFIG.KETUA_EMAIL}).`);
    generateNextSuratNumber(false);
  } catch (err) {
    showAlert("Draf tersimpan. Pastikan Code.gs V4.3 sudah di-deploy untuk mengirim email ke Ketua Umum.");
  }
}

function renderApprovedSuratOnly() {
  const container = document.getElementById("approvedSuratList");
  if (!container || !isAdmin) return;

  const fromSheet = (appData.approvedSurat || []).map(sa => ({
    nomor: sa.nomor,
    perihal: sa.perihal,
    emailInfo: sa.emailPenerima || sa.penerima || "-",
    approvedDate: sa.tanggalSah || "-",
    pdfUrl: sa.fileUrl || CONFIG.DRIVE_FOLDER_URL
  }));

  const fromLocal = (appData.suratRecords || [])
    .filter(d => d.status === "Disetujui & Terkirim" && !fromSheet.some(s => s.nomor === d.nomor))
    .map(d => ({
      nomor: d.nomor,
      perihal: d.perihal,
      emailInfo: (d.recipients || []).join(", "),
      approvedDate: d.approvedDate || d.tanggal,
      pdfUrl: d.pdfUrl || CONFIG.DRIVE_FOLDER_URL
    }));

  const approved = [...fromSheet, ...fromLocal].slice(0, 4);

  if (approved.length === 0) {
    container.innerHTML = `<p style="font-size:12.5px; color:#64748b;">Belum ada surat yang selesai ditandatangani Ketua Umum. Riwayat lengkap tercatat di Google Sheets Buku Agenda.</p>`;
    return;
  }

  container.innerHTML = approved.map(d => `
    <div style="padding:10px 12px; border:1px solid #bbf7d0; background:#f0fdf4; border-radius:8px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div style="flex:1; min-width:220px;">
        <strong style="font-size:13px; color:#065f46;">${d.nomor} — ${d.perihal}</strong>
        <div style="font-size:12px; color:#475569; word-break:break-all;">Email: ${d.emailInfo}</div>
        <div style="font-size:11.5px; color:#64748b;">Tgl Sah: ${d.approvedDate}</div>
      </div>
      <a href="${d.pdfUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">Buka PDF Sah</a>
    </div>`).join("");
}

function renderRevisionAlerts() {
  const box = document.getElementById("revisionAlertBox");
  const listEl = document.getElementById("revisionListContainer");
  if (!box || !listEl || !isAdmin) return;

  const revisions = (appData.suratRecords || []).filter(d => d.status === "Perlu Revisi");
  if (revisions.length === 0) {
    box.classList.add("hidden");
    return;
  }

  box.classList.remove("hidden");
  listEl.innerHTML = revisions.map(r => `
    <div style="background:#fff; border:1px solid #fecaca; padding:8px 10px; border-radius:6px; margin-top:6px; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
      <div style="font-size:12.5px;">
        <strong>${r.nomor} (${r.perihal})</strong><br>
        <span style="color:#b91c1c;">Catatan Ketua: "${r.revisionNote || 'Mohon perbaiki redaksi surat'}"</span>
      </div>
      <button type="button" class="btn btn-sm btn-primary" onclick="loadDraftForRevision('${r.id}')">Perbaiki di Form</button>
    </div>`).join("");
}

function loadDraftForRevision(draftId) {
  const draft = (appData.suratRecords || []).find(d => d.id === draftId);
  if (!draft) return;

  document.getElementById("editingDraftId").value = draft.id;
  document.getElementById("suratJenis").value = draft.jenis || "SK";
  document.getElementById("suratPaperSize").value = draft.paperSize || "A4";
  document.getElementById("suratNomor").value = draft.nomor;
  document.getElementById("suratPenerima").value = draft.penerima;
  document.getElementById("suratEmail").value = (draft.recipients || []).join(", ");
  document.getElementById("suratPerihal").value = draft.perihal;
  document.getElementById("suratIsi").value = draft.isi;

  document.getElementById("btnKirimKetua").textContent = "Kirim Ulang Hasil Revisi ke Ketua Umum";
  document.getElementById("btnBatalRevisi").classList.remove("hidden");
  updateRecipientCounter();
  updateEditorPaperScale();
  validateNomorUniqueness();
  document.getElementById("suratForm").scrollIntoView({ behavior: "smooth" });
}

function cancelEditRevision(resetNumber = true) {
  document.getElementById("editingDraftId").value = "";
  document.getElementById("suratPenerima").value = "";
  document.getElementById("suratEmail").value = "";
  document.getElementById("suratPerihal").value = "";
  document.getElementById("suratIsi").value = "";
  document.getElementById("btnKirimKetua").textContent = "Kirim Permohonan TTD ke Ketua Umum";
  document.getElementById("btnBatalRevisi").classList.add("hidden");
  updateRecipientCounter();
  if (resetNumber) generateNextSuratNumber(true);
}

// ============================================================================
// ARSIP FILE RINGKAS (5 TERBARU + LIVE SEARCH RIBUAN DATA) — DIRECT FILE LINK
// ============================================================================
function renderArsip() {
  if (!isAdmin) return;
  const query = (document.getElementById("searchArsipInput")?.value || "").trim().toLowerCase();
  const countInfo = document.getElementById("arsipCountInfo");

  const filtered = query
    ? appData.arsip.filter(doc =>
        String(doc.judul || "").toLowerCase().includes(query) ||
        String(doc.kategori || "").toLowerCase().includes(query) ||
        String(doc.tanggal || "").toLowerCase().includes(query)
      )
    : appData.arsip.slice(0, 5);

  if (countInfo) {
    countInfo.textContent = query
      ? `Ditemukan ${filtered.length} dokumen yang cocok dengan pencarian "${query}".`
      : `Menampilkan ${Math.min(5, appData.arsip.length)} arsip terbaru dari total ${appData.arsip.length} dokumen tercatat.`;
  }

  document.getElementById("arsipTableBody").innerHTML = filtered.map(doc => `
    <tr>
      <td>${doc.tanggal}</td>
      <td><span class="badge badge-iso">${doc.kategori}</span></td>
      <td><strong>${doc.judul}</strong><br><small style="color:#64748b;">${doc.format} • ${doc.ukuran}</small></td>
      <td><a href="${doc.driveUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">Buka</a></td>
    </tr>`).join("");
}

function extractDriveFileIdFromResponse(data) {
  if (!data) return "";
  if (data.id) return data.id;
  if (data.fileId) return data.fileId;
  const rawUrl = String(data.fileUrl || data.driveUrl || data.webViewLink || "");
  const m = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
}

async function handleUploadArsip(e) {
  e.preventDefault();
  if (!isAdmin) return;
  const file = document.getElementById("arsipFile").files[0];
  if (!file) return;

  if (!CONFIG.ALLOWED_TYPES.includes(file.type)) return alert("Hanya format PDF, JPG, dan PNG yang diizinkan.");
  if (file.size > CONFIG.MAX_FILE_SIZE_BYTES) return alert("Ukuran file melebihi batas 1 GB!");

  const kategori = document.getElementById("arsipKategori").value;
  const judul = document.getElementById("arsipJudul").value.trim();
  const sizeMB = (file.size / (1024 * 1024)).toFixed(2) + " MB";
  const ext = file.name.split(".").pop().toUpperCase();
  const targetFileName = `${kategori}_${judul}_${file.name}`;

  const progWrap = document.getElementById("uploadProgressWrapper");
  const progBar = document.getElementById("uploadProgressBar");
  const progText = document.getElementById("uploadProgressText");
  progWrap.classList.remove("hidden");

  let uploadedFileUrl = CONFIG.DRIVE_FOLDER_URL;

  try {
    progBar.style.width = "15%";
    progText.textContent = "Menghubungkan ke Google Drive (1 GB Resumable)...";

    const initRes = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "initResumableUpload",
        adminEmail: CONFIG.ADMIN_EMAIL,
        adminPassHash: sessionStorage.getItem("ynw_admin_hash") || "",
        folderId: CONFIG.DRIVE_FOLDER_ID,
        kategori: kategori,
        judul: judul,
        fileName: targetFileName,
        mimeType: file.type,
        fileSize: file.size
      })
    });
    const initData = await initRes.json();
    if (initData.uploadUrl) {
      const fileMeta = await uploadChunksToDrive(initData.uploadUrl, file, pct => {
        progBar.style.width = pct + "%";
        progText.textContent = pct + "%";
      });
      const detectedId = extractDriveFileIdFromResponse(initData) || extractDriveFileIdFromResponse(fileMeta);
      if (detectedId) {
        uploadedFileUrl = `https://drive.google.com/file/d/${detectedId}/view?usp=drivesdk`;
      }
    }
  } catch (err) {}

  const newDoc = {
    id: Date.now(),
    tanggal: new Date().toISOString().slice(0, 10),
    kategori,
    judul,
    fileName: targetFileName,
    format: ext,
    ukuran: sizeMB,
    driveUrl: uploadedFileUrl
  };

  try {
    const logRes = await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "logArsipToSheet",
        adminEmail: CONFIG.ADMIN_EMAIL,
        adminPassHash: sessionStorage.getItem("ynw_admin_hash") || "",
        doc: newDoc
      })
    });
    const logData = await logRes.json();
    if (logData && logData.fileUrl) {
      newDoc.driveUrl = logData.fileUrl;
    }
  } catch (e) {}

  appData.arsip.unshift(newDoc);
  persistData(true);

  document.getElementById("arsipFile").value = "";
  document.getElementById("arsipJudul").value = "";
  progWrap.classList.add("hidden");
  showAlert(`File "${judul}" (${sizeMB}) berhasil diunggah ke Drive & dicatat dengan link langsung ke Google Sheets.`);
}

async function uploadChunksToDrive(uploadUrl, file, onProgress) {
  const CHUNK_SIZE = 10 * 1024 * 1024;
  let offset = 0;
  let lastJson = null;
  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    const end = Math.min(offset + CHUNK_SIZE, file.size) - 1;
    const res = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Range": `bytes ${offset}-${end}/${file.size}` },
      body: chunk
    });
    if (res.status === 200 || res.status === 201) {
      try { lastJson = await res.json(); } catch (e) {}
    }
    offset += CHUNK_SIZE;
    onProgress(Math.min(100, Math.round((offset / file.size) * 100)));
  }
  return lastJson;
}

function parseEmails(raw) {
  return raw
    .split(/[,;\n\r\s]+/)
    .map(e => e.trim())
    .filter(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
}

function updateRecipientCounter() {
  const emails = parseEmails(document.getElementById("suratEmail").value);
  document.getElementById("recipientCounterText").innerHTML =
    `Jumlah penerima terdeteksi: <strong>${emails.length} alamat email</strong> (Terkirim via BCC aman UU PDP).`;
}

async function checkQuotaFromServer() {
  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getQuota`);
    const data = await res.json();
    const badge = document.getElementById("dailyQuotaBadge");
    if (badge && data && typeof data.remainingQuota !== "undefined") {
      badge.textContent = `Sisa Kuota Hari Ini: ${data.remainingQuota} Email`;
    }
  } catch (e) {}
}

// ============================================================================
// LAYAR KHUSUS KETUA UMUM (?approve=ID) — TTD & REVISI
// ============================================================================
async function checkIncomingApprovalLink() {
  const params = new URLSearchParams(window.location.search);
  const approveId = params.get("approve");
  if (!approveId) return;
  openKetuaStandaloneView(approveId);
}

async function openKetuaStandaloneView(draftId) {
  let draft = (appData.suratRecords || []).find(d => d.id === draftId);

  if (!draft) {
    try {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getDraft&draftId=${encodeURIComponent(draftId)}`);
      const data = await res.json();
      if (data && data.draft) draft = data.draft;
    } catch (e) {}
  }

  if (!draft) {
    showAlert("Draf surat tidak ditemukan atau sudah disahkan sebelumnya.");
    return;
  }

  window._currentKetuaDraft = draft;
  document.getElementById("publicMainWrapper").classList.add("hidden");
  document.getElementById("ketuaStandaloneSection").classList.remove("hidden");
  document.getElementById("ketuaStandalonePreview").innerHTML = await buildSuratHTML(draft, false);
  setTimeout(resizeSigCanvas, 120);
}

function exitKetuaApprovalView() {
  document.getElementById("ketuaStandaloneSection").classList.add("hidden");
  document.getElementById("publicMainWrapper").classList.remove("hidden");
  window.history.replaceState({}, document.title, window.location.pathname);
}

async function returnDraftForRevision() {
  const draft = window._currentKetuaDraft;
  if (!draft) return;
  const note = document.getElementById("ketuaRevisionNote").value.trim();
  if (!note) return alert("Tuliskan catatan perbaikan singkat agar Sekretaris mengetahui bagian yang perlu direvisi.");

  const btn = document.getElementById("btnReturnRevision");
  btn.disabled = true;
  btn.textContent = "Mengirim Catatan Revisi...";

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({
        action: "returnForRevision",
        folderId: CONFIG.DRIVE_FOLDER_ID,
        adminEmail: CONFIG.ADMIN_EMAIL,
        ketuaEmail: CONFIG.KETUA_EMAIL,
        draft: draft,
        revisionNote: note
      })
    });

    const idx = (appData.suratRecords || []).findIndex(d => d.id === draft.id);
    if (idx > -1) {
      appData.suratRecords[idx].status = "Perlu Revisi";
      appData.suratRecords[idx].revisionNote = note;
      persistData(false);
    }

    exitKetuaApprovalView();
    showAlert(`Surat ${draft.nomor} telah dikembalikan ke Sekretaris (${CONFIG.ADMIN_EMAIL}) beserta catatan revisi.`);
  } catch (e) {
    alert("Gagal mengirim catatan revisi.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Kembalikan ke Sekretaris untuk Revisi";
  }
}

async function submitKetuaApproval() {
  const draft = window._currentKetuaDraft;
  if (!draft) return;

  const btn = document.getElementById("btnSubmitKetua");
  btn.disabled = true;
  btn.textContent = "Memproses PDF Berstempel & Mengirim Email...";

  const signatureDataUrl = sigCanvas.toDataURL("image/png");
  const finalSuratHtml = await buildSuratHTML(draft, true, signatureDataUrl);
  const approvedDate = new Date().toISOString().slice(0, 10);

  try {
    await fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({
        action: "approveAndBlastSurat",
        folderId: CONFIG.DRIVE_FOLDER_ID,
        adminEmail: CONFIG.ADMIN_EMAIL,
        ketuaEmail: CONFIG.KETUA_EMAIL,
        draft: draft,
        finalSuratHtml: finalSuratHtml
      })
    });

    const idx = (appData.suratRecords || []).findIndex(d => d.id === draft.id);
    if (idx > -1) {
      appData.suratRecords[idx].status = "Disetujui & Terkirim";
      appData.suratRecords[idx].approvedDate = approvedDate;
      appData.suratRecords[idx].pdfUrl = CONFIG.DRIVE_FOLDER_URL;
    } else {
      appData.suratRecords.unshift({
        ...draft,
        status: "Disetujui & Terkirim",
        approvedDate: approvedDate,
        pdfUrl: CONFIG.DRIVE_FOLDER_URL
      });
    }

    appData.arsip.unshift({
      id: Date.now(),
      tanggal: approvedDate,
      kategori: "Surat Keluar",
      judul: `${draft.nomor} - ${draft.perihal} (${draft.recipients.length} Penerima)`,
      format: "PDF",
      ukuran: "Sah Berstempel",
      driveUrl: CONFIG.DRIVE_FOLDER_URL
    });

    persistData(false);
    exitKetuaApprovalView();
    loadFromCloudDatabase();
    showAlert(`Alhamdulillah! Surat ${draft.nomor} berhasil ditandatangani, distempel biru resmi, dicatat di Google Sheets, dan dikirim ke ${draft.recipients.length} alamat email tujuan.`);
  } catch (err) {
    alert("Gagal terhubung ke server pengiriman surat.");
  } finally {
    btn.disabled = false;
    btn.textContent = "Setujui, Tempel Stempel Biru & Kirim ke Semua Tujuan";
  }
}

// ============================================================================
// SIGNATURE PAD HELPER
// ============================================================================
let sigCanvas, sigCtx, isDrawing = false;

function resizeSigCanvas() {
  sigCanvas = document.getElementById("signaturePad");
  if (!sigCanvas) return;
  sigCtx = sigCanvas.getContext("2d");
  sigCanvas.width = sigCanvas.offsetWidth || 460;
  sigCanvas.height = 160;
  sigCtx.lineWidth = 2.5;
  sigCtx.lineCap = "round";
  sigCtx.strokeStyle = "#0f172a";
}

function initSignaturePad() {
  sigCanvas = document.getElementById("signaturePad");
  if (!sigCanvas) return;
  resizeSigCanvas();

  const getPos = e => {
    const r = sigCanvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: cx - r.left, y: cy - r.top };
  };

  sigCanvas.addEventListener("mousedown", e => { isDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); });
  sigCanvas.addEventListener("mousemove", e => { if (!isDrawing) return; const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  window.addEventListener("mouseup", () => { isDrawing = false; });

  sigCanvas.addEventListener("touchstart", e => { isDrawing = true; const p = getPos(e); sigCtx.beginPath(); sigCtx.moveTo(p.x, p.y); });
  sigCanvas.addEventListener("touchmove", e => { if (!isDrawing) return; e.preventDefault(); const p = getPos(e); sigCtx.lineTo(p.x, p.y); sigCtx.stroke(); });
  sigCanvas.addEventListener("touchend", () => { isDrawing = false; });
}

function clearSignature() {
  if (sigCtx && sigCanvas) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
}
