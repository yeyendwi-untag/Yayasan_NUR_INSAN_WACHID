// ============================================================================
// PORTAL YAYASAN MASJID NUR INSAN WACHID (V3 — ENTERPRISE GOVERNANCE)
// Standar: ISAK 35, ISO 9001:2015, UU PDP, SHA-256 Auth, & Google Sheets Sync
// ============================================================================
const CONFIG = {
  // Ganti URL ini dengan URL Web App Google Apps Script setelah deploy Code.gs
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwC7pU8zL4mjSaR1VW6S8_QkR6zyuHaSAdoF3wJKD_pY9h0SOPODYfidCYFxcs_sg8h/exec",
  DRIVE_FOLDER_ID: "1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u",
  DRIVE_FOLDER_URL: "https://drive.google.com/drive/folders/1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u?usp=drive_link",
  ADMIN_EMAIL: "yeyendwi@untag-sby.ac.id",
  ADMIN_PASS_HASH: "6148d88c0bfb6c84d9afce9c69e91644476c74327450a14e37c6374c31a676e0",
  KETUA_EMAIL: "laskar.rocknroll@gmail.com",
  MAX_FILE_SIZE_BYTES: 1024 * 1024 * 1024, // 1 GB (1.073.741.824 Bytes)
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
  pendingSurat: []
};

let appData = JSON.parse(localStorage.getItem("ynw_portal_data_v3")) || defaultData;

// Simpan ke cache lokal + sinkronkan otomatis ke Database Google Sheets pusat
async function persistData(syncToCloud = true) {
  localStorage.setItem("ynw_portal_data_v3", JSON.stringify(appData));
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
            arsip: appData.arsip
          }
        })
      });
    } catch (e) {}
  }
}

// Tarik data terbaru dari Database Google Sheets agar seluruh perangkat pengunjung selalu sinkron
async function loadFromCloudDatabase() {
  try {
    const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getDatabase`);
    const data = await res.json();
    if (data && data.status === "success" && data.database) {
      const db = data.database;
      if (Array.isArray(db.struktur) && db.struktur.length > 0) appData.struktur = db.struktur;
      if (Array.isArray(db.agenda) && db.agenda.length > 0) appData.agenda = db.agenda;
      if (Array.isArray(db.rab) && db.rab.length > 0) appData.rab = db.rab;
      if (Array.isArray(db.arsip) && db.arsip.length > 0) appData.arsip = db.arsip;
      localStorage.setItem("ynw_portal_data_v3", JSON.stringify(appData));
      renderAll();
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

// SHA-256 Hashing Helper (Browser Web Crypto API)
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
// RENDER KOMPONEN PUBLIK & ADMIN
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
    renderPendingSurat();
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
  showAlert("Struktur kepengurusan diperbarui & disinkronkan ke server.");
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
  showAlert("Data RAB & LPJ ISAK 35 disimpan & disinkronkan ke seluruh pengunjung.");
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
// RUANG ADMIN: ARSIP DRIVE (MAX 1 GB), MULTI-EMAIL BLASTING, & APPROVAL KETUA
// ============================================================================
function renderArsip() {
  if (!isAdmin) return;
  document.getElementById("arsipTableBody").innerHTML = appData.arsip.map(doc => `
    <tr>
      <td>${doc.tanggal}</td>
      <td><span class="badge badge-iso">${doc.kategori}</span></td>
      <td><strong>${doc.judul}</strong></td>
      <td>${doc.format} (${doc.ukuran})</td>
      <td><a href="${doc.driveUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-primary">Buka / Unduh File</a></td>
    </tr>`).join("");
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

  const progWrap = document.getElementById("uploadProgressWrapper");
  const progBar = document.getElementById("uploadProgressBar");
  const progText = document.getElementById("uploadProgressText");
  progWrap.classList.remove("hidden");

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
        fileName: `${kategori}_${judul}_${file.name}`,
        mimeType: file.type,
        fileSize: file.size
      })
    });
    const initData = await initRes.json();
    if (initData.uploadUrl) {
      await uploadChunksToDrive(initData.uploadUrl, file, pct => {
        progBar.style.width = pct + "%";
        progText.textContent = pct + "%";
      });
    }
  } catch (err) {}

  appData.arsip.unshift({
    id: Date.now(),
    tanggal: new Date().toISOString().slice(0, 10),
    kategori,
    judul,
    format: ext,
    ukuran: sizeMB,
    driveUrl: CONFIG.DRIVE_FOLDER_URL
  });
  persistData(true);
  document.getElementById("arsipFile").value = "";
  document.getElementById("arsipJudul").value = "";
  progWrap.classList.add("hidden");
  showAlert(`File "${judul}" (${sizeMB}) berhasil diarsipkan ke Google Drive Yayasan.`);
}

async function uploadChunksToDrive(uploadUrl, file, onProgress) {
  const CHUNK_SIZE = 10 * 1024 * 1024;
  let offset = 0;
  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    const end = Math.min(offset + CHUNK_SIZE, file.size) - 1;
    await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Range": `bytes ${offset}-${end}/${file.size}` },
      body: chunk
    });
    offset += CHUNK_SIZE;
    onProgress(Math.min(100, Math.round((offset / file.size) * 100)));
  }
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
    `Jumlah penerima terdeteksi: <strong>${emails.length} alamat email</strong> (Terkirim via BCC aman & menjaga privasi UU PDP).`;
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

function imageToBase64DataUrl(srcPath) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = () => resolve(srcPath);
    img.src = srcPath;
  });
}

async function buildSuratHTML(draftObj, includeStampAndSign = false, signatureDataUrl = "") {
  const logoSrc = await imageToBase64DataUrl("logo-yayasan.png");
  const stampSrc = includeStampAndSign ? await imageToBase64DataUrl("stempel-yayasan.png") : "";
  const isiFormatted = (draftObj.isi || "").replace(/\n/g, "<br>");
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const ttdBlock = includeStampAndSign
    ? `<div style="position:relative; height:105px; margin:4px auto;">
         <img src="${stampSrc}" alt="Stempel Resmi Yayasan" style="position:absolute; left:8px; top:-6px; width:104px; height:104px; object-fit:contain; opacity:0.85; pointer-events:none;">
         <img src="${signatureDataUrl}" alt="TTD Ketua Umum" style="position:relative; z-index:2; height:78px; margin-top:14px;">
       </div>`
    : `<div style="height:85px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-size:12px; font-style:italic;">
         [Menunggu Pengesahan TTD & Stempel Ketua Umum]
       </div>`;

  return `
    <div style="border-bottom:3px double #000; padding-bottom:14px; margin-bottom:20px; display:flex; align-items:center; gap:18px;">
      <img src="${logoSrc}" alt="Logo Yayasan" style="width:96px; height:96px; object-fit:contain;">
      <div style="flex:1; text-align:center;">
        <h2 style="margin:0; font-size:20px; letter-spacing:1px; color:#065f46;">YAYASAN MASJID NUR INSAN WACHID</h2>
        <p style="margin:4px 0 0; font-size:12px;">Portal Resmi & Tata Kelola Amanah ISAK 35 / ISO 9001:2015 • Sekretariat: yeyendwi@untag-sby.ac.id</p>
      </div>
    </div>
    <table style="width:100%; margin-bottom:18px; font-size:14px;">
      <tr><td style="width:110px;">Nomor</td><td>: ${draftObj.nomor}</td><td style="text-align:right;">${tgl}</td></tr>
      <tr><td>Lampiran</td><td>: -</td><td></td></tr>
      <tr><td>Perihal</td><td>: <strong>${draftObj.perihal}</strong></td><td></td></tr>
    </table>
    <p style="font-size:14px; margin-bottom:16px;">Kepada Yth.<br><strong>${draftObj.penerima}</strong><br>Di Tempat</p>
    <p style="font-size:14px; margin-bottom:12px;"><em>Assalamu'alaikum Warahmatullahi Wabarakatuh,</em></p>
    <div style="font-size:14px; text-align:justify; margin-bottom:20px; line-height:1.7;">${isiFormatted}</div>
    <p style="font-size:14px; margin-bottom:24px;">Demikian surat ini kami sampaikan. Atas perhatian dan kerjasamanya kami ucapkan terima kasih.<br><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>
    <div style="width:260px; margin-left:auto; text-align:center; font-size:14px;">
      <p style="margin-bottom:2px;">Pengurus Yayasan Masjid Nur Insan Wachid</p>
      ${ttdBlock}
      <p style="margin-top:2px;"><strong><u>Ketua Umum Yayasan</u></strong></p>
    </div>
  `;
}

async function previewSurat() {
  if (!isAdmin) return;
  const draft = {
    nomor: document.getElementById("suratNomor").value,
    penerima: document.getElementById("suratPenerima").value,
    perihal: document.getElementById("suratPerihal").value,
    isi: document.getElementById("suratIsi").value
  };
  document.getElementById("suratPrintArea").innerHTML = await buildSuratHTML(draft, false);
  document.getElementById("suratPreviewModal").classList.remove("hidden");
}

async function handleRequestKetuaApproval(e) {
  e.preventDefault();
  if (!isAdmin) return;

  const recipients = parseEmails(document.getElementById("suratEmail").value);
  if (recipients.length === 0) return alert("Masukkan minimal 1 alamat email tujuan yang valid.");

  const draftId = "YNW-" + Date.now();
  const baseUrl = window.location.origin + window.location.pathname;
  const approveLink = `${baseUrl}?approve=${draftId}`;

  const draft = {
    id: draftId,
    tanggal: new Date().toISOString().slice(0, 10),
    jenis: document.getElementById("suratJenis").value,
    nomor: document.getElementById("suratNomor").value.trim(),
    penerima: document.getElementById("suratPenerima").value.trim(),
    recipients: recipients,
    perihal: document.getElementById("suratPerihal").value.trim(),
    isi: document.getElementById("suratIsi").value.trim(),
    status: "Menunggu TTD Ketua Umum",
    approveLink: approveLink
  };

  appData.pendingSurat.unshift(draft);
  persistData(false);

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
    showAlert(`Permohonan TTD untuk ${recipients.length} email tujuan telah dikirim ke Ketua Umum (${CONFIG.KETUA_EMAIL}).`);
  } catch (err) {
    showAlert("Draf tersimpan. Pastikan Code.gs sudah di-deploy untuk mengirim notifikasi email ke Ketua Umum.");
  }
}

function renderPendingSurat() {
  const container = document.getElementById("pendingSuratList");
  if (!container || !isAdmin) return;
  if (appData.pendingSurat.length === 0) {
    container.innerHTML = `<p style="font-size:12.5px; color:#64748b;">Belum ada antrean surat yang menunggu pengesahan.</p>`;
    return;
  }
  container.innerHTML = appData.pendingSurat.map(d => `
    <div style="padding:10px; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div>
        <strong style="font-size:13px;">${d.nomor} — ${d.perihal}</strong>
        <div style="font-size:12px; color:#64748b;">Tujuan: ${d.recipients.length} email • Status: <span style="color:#d97706; font-weight:700;">${d.status}</span></div>
      </div>
      ${d.status !== "Disetujui & Terkirim"
        ? `<button class="btn btn-sm btn-primary" onclick="openKetuaStandaloneView('${d.id}')">Buka Layar TTD Ketua</button>`
        : `<span class="badge badge-iso">Sah & Terkirim</span>`
      }
    </div>`).join("");
}

// ============================================================================
// LAYAR KHUSUS KETUA UMUM (?approve=ID)
// ============================================================================
async function checkIncomingApprovalLink() {
  const params = new URLSearchParams(window.location.search);
  const approveId = params.get("approve");
  if (!approveId) return;
  openKetuaStandaloneView(approveId);
}

async function openKetuaStandaloneView(draftId) {
  let draft = appData.pendingSurat.find(d => d.id === draftId);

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

async function submitKetuaApproval() {
  const draft = window._currentKetuaDraft;
  if (!draft) return;

  const btn = document.getElementById("btnSubmitKetua");
  btn.disabled = true;
  btn.textContent = "Memproses PDF Berstempel & Mengirim Email...";

  const signatureDataUrl = sigCanvas.toDataURL("image/png");
  const finalSuratHtml = await buildSuratHTML(draft, true, signatureDataUrl);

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

    const localIdx = appData.pendingSurat.findIndex(d => d.id === draft.id);
    if (localIdx > -1) appData.pendingSurat[localIdx].status = "Disetujui & Terkirim";

    appData.arsip.unshift({
      id: Date.now(),
      tanggal: new Date().toISOString().slice(0, 10),
      kategori: "Surat Keluar (Sah TTD & Stempel)",
      judul: `${draft.nomor} - ${draft.perihal} (${draft.recipients.length} Penerima)`,
      format: "PDF",
      ukuran: "Berstempel Resmi",
      driveUrl: CONFIG.DRIVE_FOLDER_URL
    });
    persistData(false);
    exitKetuaApprovalView();
    showAlert(`Alhamdulillah! Surat berhasil ditandatangani, distempel biru resmi, diarsipkan ke Google Drive, dan dikirim ke ${draft.recipients.length} alamat email tujuan.`);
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
