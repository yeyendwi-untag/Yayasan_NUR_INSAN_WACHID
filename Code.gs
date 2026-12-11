/**
 * BACKEND GOOGLE APPS SCRIPT — YAYASAN MASJID NUR INSAN WACHID (V4.2 — ENTERPRISE)
 * Akun Pengirim Utama: yeyendwi@untag-sby.ac.id (Google Workspace)
 * Ketua Umum (Approval & Revisi): laskar.rocknroll@gmail.com
 */

const FOLDER_ID = "1-TnZCTuqRDEjYM4bYqZ4qzIaBhG6DY1u";
const ADMIN_USER = "yeyendwi@untag-sby.ac.id";
const ADMIN_PASS_HASH = "6148d88c0bfb6c84d9afce9c69e91644476c74327450a14e37c6374c31a676e0";
const KETUA_EMAIL = "laskar.rocknroll@gmail.com";
const MASTER_SHEET_NAME = "Buku_Agenda_Surat_YNW";

function isValidAdmin(email, passHash) {
  return String(email || "").trim().toLowerCase() === ADMIN_USER &&
         String(passHash || "").trim().toLowerCase() === ADMIN_PASS_HASH;
}

function getOrCreateMasterSpreadsheet() {
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const files = rootFolder.getFilesByName(MASTER_SHEET_NAME);
  let ss;

  if (files.hasNext()) {
    ss = SpreadsheetApp.openById(files.next().getId());
    const s1 = ss.getSheetByName("1_Surat_Keluar_Sah");
    if (s1 && s1.getRange("F1").getValue() === "Jumlah Email") {
      s1.getRange("F1").setValue("Alamat Email Penerima");
    }
  } else {
    ss = SpreadsheetApp.create(MASTER_SHEET_NAME);
    const file = DriveApp.getFileById(ss.getId());
    rootFolder.addFile(file);
    DriveApp.getRootFolder().removeFile(file);

    const s1 = ss.getSheets()[0];
    s1.setName("1_Surat_Keluar_Sah");
    s1.appendRow(["Tanggal Sah", "Nomor Surat (Unik)", "Jenis", "Perihal", "Penerima", "Alamat Email Penerima", "Status", "Link PDF Berstempel"]);
    s1.getRange("A1:H1").setFontWeight("bold").setBackground("#065f46").setFontColor("#ffffff");

    const s2 = ss.insertSheet("2_Surat_Masuk");
    s2.appendRow(["Tanggal Diterima", "Kategori", "Judul / Nomor Dokumen", "Format & Ukuran", "Link File Google Drive"]);
    s2.getRange("A1:E1").setFontWeight("bold").setBackground("#065f46").setFontColor("#ffffff");

    const s3 = ss.insertSheet("3_Arsip_LPJ_Legalitas");
    s3.appendRow(["Tanggal Arsip", "Kategori", "Judul / Nomor Dokumen", "Format & Ukuran", "Link File Google Drive"]);
    s3.getRange("A1:E1").setFontWeight("bold").setBackground("#065f46").setFontColor("#ffffff");

    const s4 = ss.insertSheet("4_Database_Portal");
    s4.appendRow(["Key", "JSON_Payload", "Last_Updated"]);
    s4.getRange("A1:C1").setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
  }

  return ss;
}

/**
 * Mengambil daftar surat sah terbaru dari Tab 1_Surat_Keluar_Sah
 */
function getApprovedSuratList(ss, limit) {
  const s1 = ss.getSheetByName("1_Surat_Keluar_Sah");
  if (!s1 || s1.getLastRow() < 2) return [];

  const rows = s1.getRange(2, 1, s1.getLastRow() - 1, 8).getValues();
  const approved = [];

  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    const statusStr = String(r[6] || "").toUpperCase();
    if (statusStr.indexOf("SAH") !== -1) {
      approved.push({
        tanggalSah: r[0] instanceof Date ? Utilities.formatDate(r[0], "Asia/Jakarta", "yyyy-MM-dd HH:mm") : String(r[0]),
        nomor: String(r[1] || ""),
        jenis: String(r[2] || ""),
        perihal: String(r[3] || ""),
        penerima: String(r[4] || ""),
        emailPenerima: String(r[5] || ""),
        status: String(r[6] || ""),
        fileUrl: String(r[7] || "")
      });
    }
    if (limit && approved.length >= limit) break;
  }

  return approved;
}

/**
 * Mengambil semua draf aktif (Menunggu TTD & Perlu Revisi) dari folder Google Drive
 */
function getActiveDraftsFromDrive() {
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");
  const files = draftFolder.getFiles();
  const drafts = [];

  while (files.hasNext()) {
    const file = files.next();
    if (file.getName().endsWith(".json")) {
      try {
        const obj = JSON.parse(file.getBlob().getDataAsString());
        drafts.push(obj);
      } catch (e) {}
    }
  }
  return drafts;
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || "";

  if (action === "getQuota") {
    return jsonResponse({
      status: "success",
      remainingQuota: MailApp.getRemainingDailyQuota()
    });
  }

  if (action === "getDatabase") {
    const ss = getOrCreateMasterSpreadsheet();
    const s4 = ss.getSheetByName("4_Database_Portal");
    let dbObj = null;
    if (s4 && s4.getLastRow() >= 2) {
      const raw = s4.getRange(2, 2).getValue();
      if (raw) dbObj = JSON.parse(raw);
    }
    const approvedSurat = getApprovedSuratList(ss, 4);
    const activeDrafts = getActiveDraftsFromDrive();

    if (dbObj) {
      dbObj.approvedSurat = approvedSurat;
    }
    return jsonResponse({
      status: "success",
      sheetsUrl: ss.getUrl(),
      database: dbObj,
      approvedSurat: approvedSurat,
      activeDrafts: activeDrafts
    });
  }

  if (action === "getDraft") {
    const draftId = e.parameter.draftId;
    const rootFolder = DriveApp.getFolderById(FOLDER_ID);
    const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");
    const files = draftFolder.getFilesByName(draftId + ".json");
    if (files.hasNext()) {
      const content = files.next().getBlob().getDataAsString();
      return jsonResponse({ status: "success", draft: JSON.parse(content) });
    }
    return jsonResponse({ status: "error", message: "Draf tidak ditemukan." });
  }

  return jsonResponse({ status: "ready", service: "Yayasan Masjid Nur Insan Wachid API V4.2" });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === "syncDatabase") {
      if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
        return jsonResponse({ status: "error", message: "Akses ditolak." });
      }
      const ss = getOrCreateMasterSpreadsheet();
      const s4 = ss.getSheetByName("4_Database_Portal");
      s4.getRange(2, 1, 1, 3).setValues([["PORTAL_STATE", JSON.stringify(data.payload), new Date().toISOString()]]);
      return jsonResponse({ status: "success", sheetsUrl: ss.getUrl() });
    }

    if (data.action === "logArsipToSheet") {
      if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
        return jsonResponse({ status: "error", message: "Akses ditolak." });
      }
      const ss = getOrCreateMasterSpreadsheet();
      const doc = data.doc;
      const targetTab = (doc.kategori === "Surat Masuk") ? "2_Surat_Masuk" : "3_Arsip_LPJ_Legalitas";
      const sheet = ss.getSheetByName(targetTab);
      sheet.appendRow([doc.tanggal, doc.kategori, doc.judul, doc.format + " (" + doc.ukuran + ")", doc.driveUrl]);
      return jsonResponse({ status: "success" });
    }

    if (data.action === "initResumableUpload") {
      if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
        return jsonResponse({ status: "error", message: "Akses ditolak." });
      }
      return createDriveResumableSession(data);
    }

    if (data.action === "requestKetuaApproval") {
      if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
        return jsonResponse({ status: "error", message: "Akses ditolak." });
      }
      return saveDraftAndNotifyKetua(data.draft);
    }

    if (data.action === "returnForRevision") {
      return handleReturnRevisionToSekretaris(data.draft, data.revisionNote);
    }

    if (data.action === "approveAndBlastSurat") {
      return finalizePdfAndBlastEmails(data);
    }

    return jsonResponse({ status: "error", message: "Aksi tidak dikenali." });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function saveDraftAndNotifyKetua(draft) {
  const ss = getOrCreateMasterSpreadsheet();
  const s1 = ss.getSheetByName("1_Surat_Keluar_Sah");

  if (s1.getLastRow() >= 2) {
    const existingNumbers = s1.getRange(2, 2, s1.getLastRow() - 1, 1).getValues().flat().map(n => String(n).trim().toLowerCase());
    if (existingNumbers.indexOf(String(draft.nomor).trim().toLowerCase()) !== -1) {
      return jsonResponse({ status: "error", message: "Nomor surat sudah terdaftar sah dan tidak dapat digunakan ulang." });
    }
  }

  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");

  const existing = draftFolder.getFilesByName(draft.id + ".json");
  while (existing.hasNext()) existing.next().setTrashed(true);
  draftFolder.createFile(draft.id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);

  const daftarEmailStr = (draft.recipients || []).join(", ");

  MailApp.sendEmail({
    to: KETUA_EMAIL,
    cc: ADMIN_USER,
    subject: "[Permohonan TTD Ketua Umum] " + draft.nomor + " - " + draft.perihal,
    htmlBody:
      "<div style='font-family:Arial,sans-serif; max-width:600px; border:1px solid #e2e8f0; border-radius:10px; padding:24px;'>" +
      "<h2 style='color:#065f46; margin-top:0;'>Permohonan Pengesahan Surat Resmi</h2>" +
      "<p>Assalamu'alaikum Warahmatullahi Wabarakatuh, Yth. <strong>Ketua Umum Yayasan Masjid Nur Insan Wachid</strong>,</p>" +
      "<p>Sekretariat telah menyusun draf surat resmi berikut dan memohon tanda tangan digital Anda:</p>" +
      "<table style='width:100%; background:#f8fafc; padding:12px; border-radius:8px; font-size:14px;'>" +
      "<tr><td style='width:130px;'><strong>Nomor Surat</strong></td><td>: " + draft.nomor + "</td></tr>" +
      "<tr><td><strong>Perihal</strong></td><td>: " + draft.perihal + "</td></tr>" +
      "<tr><td><strong>Penerima</strong></td><td>: " + draft.penerima + "</td></tr>" +
      "<tr><td><strong>Alamat Email</strong></td><td>: " + daftarEmailStr + "</td></tr>" +
      "</table>" +
      "<p style='margin-top:16px;'>Klik tombol di bawah ini untuk meninjau surat (jika ada perbaikan redaksi, Anda juga dapat mengembalikannya ke Sekretaris untuk revisi):</p>" +
      "<p style='text-align:center; margin:24px 0;'>" +
      "<a href='" + draft.approveLink + "' style='background:#065f46; color:#ffffff; padding:14px 24px; text-decoration:none; border-radius:8px; font-weight:bold; display:inline-block;'>Buka Halaman TTD & Pengesahan Surat</a>" +
      "</p>" +
      "<p style='font-size:12px; color:#64748b;'>Tautan langsung: " + draft.approveLink + "</p>" +
      "</div>"
  });

  return jsonResponse({ status: "success", draftId: draft.id });
}

function handleReturnRevisionToSekretaris(draft, revisionNote) {
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");

  draft.status = "Perlu Revisi";
  draft.revisionNote = revisionNote;

  const existing = draftFolder.getFilesByName(draft.id + ".json");
  while (existing.hasNext()) existing.next().setTrashed(true);
  draftFolder.createFile(draft.id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);

  MailApp.sendEmail({
    to: ADMIN_USER,
    cc: KETUA_EMAIL,
    subject: "[Revisi Ketua Umum] " + draft.nomor + " - " + draft.perihal,
    htmlBody:
      "<div style='font-family:Arial,sans-serif; max-width:600px; border:1px solid #fecaca; border-radius:10px; padding:24px;'>" +
      "<h2 style='color:#b91c1c; margin-top:0;'>Permintaan Revisi Draf Surat</h2>" +
      "<p>Ketua Umum telah meninjau draf surat <strong>" + draft.nomor + " (" + draft.perihal + ")</strong> dan meminta perbaikan berikut:</p>" +
      "<blockquote style='background:#fef2f2; border-left:4px solid #dc2626; padding:12px; margin:16px 0; font-size:14px;'>" +
      "<strong>Catatan Ketua Umum:</strong><br>" + revisionNote +
      "</blockquote>" +
      "<p>Nomor surat <strong>" + draft.nomor + "</strong> tetap dipertahankan. Silakan login ke Ruang Admin website untuk memperbaiki dan mengajukan ulang tanda tangan.</p>" +
      "</div>"
  });

  return jsonResponse({ status: "success" });
}

function finalizePdfAndBlastEmails(data) {
  const draft = data.draft;
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const arsipFolder = getOrCreateSubFolder(rootFolder, "Arsip_Surat_Keluar_Sah_Berstempel");

  // Hapus draf sementara karena surat sudah sah
  const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");
  const existingDrafts = draftFolder.getFilesByName(draft.id + ".json");
  while (existingDrafts.hasNext()) existingDrafts.next().setTrashed(true);

  const htmlBlob = Utilities.newBlob(data.finalSuratHtml, "text/html", "surat_sah.html");
  const pdfBlob = htmlBlob.getAs("application/pdf");
  const safeNomor = draft.nomor.replace(/[^a-zA-Z0-9_-]/g, "_");
  pdfBlob.setName("SAH_" + safeNomor + "_" + draft.perihal + ".pdf");

  const savedFile = arsipFolder.createFile(pdfBlob);
  const fileUrl = savedFile.getUrl();

  const ss = getOrCreateMasterSpreadsheet();
  const s1 = ss.getSheetByName("1_Surat_Keluar_Sah");
  const tglSah = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm");
  const recipients = draft.recipients || [];
  const daftarEmailStr = recipients.join(", ");

  s1.appendRow([
    tglSah,
    draft.nomor,
    draft.jenis || "RESMI",
    draft.perihal,
    draft.penerima,
    daftarEmailStr,
    "SAH TTD & STEMPEL",
    fileUrl
  ]);

  const BATCH_SIZE = 50;
  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const batch = recipients.slice(i, i + BATCH_SIZE);
    MailApp.sendEmail({
      to: ADMIN_USER,
      bcc: batch.join(","),
      subject: "[Resmi] Yayasan Masjid Nur Insan Wachid - " + draft.perihal + " (" + draft.nomor + ")",
      htmlBody:
        "<p>Assalamu'alaikum Warahmatullahi Wabarakatuh,</p>" +
        "<p>Yth. <strong>" + draft.penerima + "</strong>,</p>" +
        "<p>Terlampir kami sampaikan surat resmi dari <strong>Yayasan Masjid Nur Insan Wachid</strong> dengan nomor <strong>" + draft.nomor + "</strong> perihal <em>" + draft.perihal + "</em> yang telah disahkan dan ditandatangani oleh Ketua Umum Yayasan.</p>" +
        "<p>Hormat kami,<br><strong>Sekretariat Yayasan Masjid Nur Insan Wachid</strong></p>",
      attachments: [pdfBlob]
    });
  }

  MailApp.sendEmail({
    to: KETUA_EMAIL,
    subject: "[Sah & Terkirim] " + draft.nomor + " - " + draft.perihal,
    htmlBody: "<p>Surat nomor <strong>" + draft.nomor + "</strong> telah sah bertanda tangan & berstempel biru, tercatat di Buku Agenda Google Sheets, dan berhasil dikirim ke alamat: <strong>" + daftarEmailStr + "</strong>.</p>",
    attachments: [pdfBlob]
  });

  return jsonResponse({
    status: "success",
    fileId: savedFile.getId(),
    fileUrl: fileUrl,
    totalSent: recipients.length,
    approvedSurat: getApprovedSuratList(ss, 4)
  });
}

function createDriveResumableSession(data) {
  const allowedMimes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
  if (allowedMimes.indexOf(data.mimeType) === -1) {
    return jsonResponse({ status: "error", message: "Hanya PDF, JPG, dan PNG yang diizinkan." });
  }
  if (data.fileSize > 1073741824) {
    return jsonResponse({ status: "error", message: "Ukuran file melebihi batas 1 GB." });
  }

  const url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable";
  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json; charset=UTF-8",
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken(),
      "X-Upload-Content-Type": data.mimeType,
      "X-Upload-Content-Length": String(data.fileSize)
    },
    payload: JSON.stringify({ name: data.fileName, parents: [FOLDER_ID] }),
    muteHttpExceptions: true
  });

  const headers = response.getAllHeaders();
  return jsonResponse({
    status: "success",
    uploadUrl: headers["Location"] || headers["location"]
  });
}

function getOrCreateSubFolder(parentFolder, name) {
  const folders = parentFolder.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parentFolder.createFolder(name);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// yang lama tapi sudah bagus

// /**
//  * BACKEND GOOGLE APPS SCRIPT — YAYASAN MASJID NUR INSAN WACHID (V3 — ENTERPRISE)
//  * Akun Pengirim Utama: yeyendwi@untag-sby.ac.id (Google Workspace)
//  * Ketua Umum (Approval TTD): laskar.rocknroll@gmail.com
//  * Folder Google Drive: 1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC
//  */

// const FOLDER_ID = "1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC";
// const ADMIN_USER = "yeyendwi@untag-sby.ac.id";
// const ADMIN_PASS_HASH = "6148d88c0bfb6c84d9afce9c69e91644476c74327450a14e37c6374c31a676e0";
// const KETUA_EMAIL = "laskar.rocknroll@gmail.com";
// const DB_FILENAME = "DATABASE_PORTAL_YNW_ISAK35.json";

// function isValidAdmin(email, passHash) {
//   return String(email || "").trim().toLowerCase() === ADMIN_USER &&
//          String(passHash || "").trim().toLowerCase() === ADMIN_PASS_HASH;
// }

// function doGet(e) {
//   const action = (e && e.parameter && e.parameter.action) || "";

//   if (action === "getQuota") {
//     return jsonResponse({
//       status: "success",
//       remainingQuota: MailApp.getRemainingDailyQuota()
//     });
//   }

//   if (action === "getDatabase") {
//     const rootFolder = DriveApp.getFolderById(FOLDER_ID);
//     const files = rootFolder.getFilesByName(DB_FILENAME);
//     if (files.hasNext()) {
//       const content = files.next().getBlob().getDataAsString();
//       return jsonResponse({ status: "success", database: JSON.parse(content) });
//     }
//     return jsonResponse({ status: "empty" });
//   }

//   if (action === "getDraft") {
//     const draftId = e.parameter.draftId;
//     const rootFolder = DriveApp.getFolderById(FOLDER_ID);
//     const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");
//     const files = draftFolder.getFilesByName(draftId + ".json");
//     if (files.hasNext()) {
//       const content = files.next().getBlob().getDataAsString();
//       return jsonResponse({ status: "success", draft: JSON.parse(content) });
//     }
//     return jsonResponse({ status: "error", message: "Draf tidak ditemukan." });
//   }

//   return jsonResponse({ status: "ready", service: "Yayasan Masjid Nur Insan Wachid API V3" });
// }

// function doPost(e) {
//   try {
//     const data = JSON.parse(e.postData.contents);

//     if (data.action === "syncDatabase") {
//       if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
//         return jsonResponse({ status: "error", message: "Akses ditolak." });
//       }
//       const rootFolder = DriveApp.getFolderById(FOLDER_ID);
//       const existing = rootFolder.getFilesByName(DB_FILENAME);
//       while (existing.hasNext()) existing.next().setTrashed(true);
//       rootFolder.createFile(DB_FILENAME, JSON.stringify(data.payload), MimeType.PLAIN_TEXT);
//       return jsonResponse({ status: "success" });
//     }

//     if (data.action === "initResumableUpload") {
//       if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
//         return jsonResponse({ status: "error", message: "Akses ditolak." });
//       }
//       return createDriveResumableSession(data);
//     }

//     if (data.action === "requestKetuaApproval") {
//       if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
//         return jsonResponse({ status: "error", message: "Akses ditolak." });
//       }
//       return saveDraftAndNotifyKetua(data.draft);
//     }

//     if (data.action === "approveAndBlastSurat") {
//       return finalizePdfAndBlastEmails(data);
//     }

//     return jsonResponse({ status: "error", message: "Aksi tidak dikenali." });
//   } catch (err) {
//     return jsonResponse({ status: "error", message: err.toString() });
//   }
// }

// function saveDraftAndNotifyKetua(draft) {
//   const rootFolder = DriveApp.getFolderById(FOLDER_ID);
//   const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");

//   const existing = draftFolder.getFilesByName(draft.id + ".json");
//   while (existing.hasNext()) existing.next().setTrashed(true);
//   draftFolder.createFile(draft.id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);

//   const jumlahTujuan = (draft.recipients || []).length;

//   MailApp.sendEmail({
//     to: KETUA_EMAIL,
//     cc: ADMIN_USER,
//     subject: "[Permohonan TTD Ketua Umum] " + draft.nomor + " - " + draft.perihal,
//     htmlBody:
//       "<div style='font-family:Arial,sans-serif; max-width:600px; border:1px solid #e2e8f0; border-radius:10px; padding:24px;'>" +
//       "<h2 style='color:#065f46; margin-top:0;'>Permohonan Pengesahan Surat Resmi</h2>" +
//       "<p>Assalamu'alaikum Warahmatullahi Wabarakatuh, Yth. <strong>Ketua Umum Yayasan Masjid Nur Insan Wachid</strong>,</p>" +
//       "<p>Sekretariat telah menyusun draf surat resmi berikut dan memohon tanda tangan digital Anda:</p>" +
//       "<table style='width:100%; background:#f8fafc; padding:12px; border-radius:8px; font-size:14px;'>" +
//       "<tr><td style='width:130px;'><strong>Nomor Surat</strong></td><td>: " + draft.nomor + "</td></tr>" +
//       "<tr><td><strong>Perihal</strong></td><td>: " + draft.perihal + "</td></tr>" +
//       "<tr><td><strong>Penerima</strong></td><td>: " + draft.penerima + " (" + jumlahTujuan + " alamat email)</td></tr>" +
//       "</table>" +
//       "<p style='margin-top:16px;'>Klik tombol di bawah ini untuk meninjau isi lengkap surat dan membubuhkan tanda tangan digital (stempel biru yayasan akan tertempel otomatis):</p>" +
//       "<p style='text-align:center; margin:24px 0;'>" +
//       "<a href='" + draft.approveLink + "' style='background:#065f46; color:#ffffff; padding:14px 24px; text-decoration:none; border-radius:8px; font-weight:bold; display:inline-block;'>Buka Halaman TTD & Pengesahan Surat</a>" +
//       "</p>" +
//       "<p style='font-size:12px; color:#64748b;'>Jika tombol tidak berfungsi, salin tautan ini ke browser HP/Laptop Anda:<br>" + draft.approveLink + "</p>" +
//       "</div>"
//   });

//   return jsonResponse({ status: "success", draftId: draft.id });
// }

// function finalizePdfAndBlastEmails(data) {
//   const draft = data.draft;
//   const rootFolder = DriveApp.getFolderById(FOLDER_ID);
//   const arsipFolder = getOrCreateSubFolder(rootFolder, "Arsip_Surat_Keluar_Sah_Berstempel");

//   const htmlBlob = Utilities.newBlob(data.finalSuratHtml, "text/html", "surat_sah.html");
//   const pdfBlob = htmlBlob.getAs("application/pdf");
//   const safeNomor = draft.nomor.replace(/[^a-zA-Z0-9_-]/g, "_");
//   pdfBlob.setName("SAH_" + safeNomor + "_" + draft.perihal + ".pdf");

//   const savedFile = arsipFolder.createFile(pdfBlob);

//   const recipients = draft.recipients || [];
//   const BATCH_SIZE = 50;

//   for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
//     const batch = recipients.slice(i, i + BATCH_SIZE);
//     MailApp.sendEmail({
//       to: ADMIN_USER,
//       bcc: batch.join(","),
//       subject: "[Resmi] Yayasan Masjid Nur Insan Wachid - " + draft.perihal + " (" + draft.nomor + ")",
//       htmlBody:
//         "<p>Assalamu'alaikum Warahmatullahi Wabarakatuh,</p>" +
//         "<p>Yth. <strong>" + draft.penerima + "</strong>,</p>" +
//         "<p>Terlampir kami sampaikan surat resmi dari <strong>Yayasan Masjid Nur Insan Wachid</strong> dengan nomor <strong>" + draft.nomor + "</strong> perihal <em>" + draft.perihal + "</em> yang telah disahkan dan ditandatangani oleh Ketua Umum Yayasan.</p>" +
//         "<p>Hormat kami,<br><strong>Sekretariat Yayasan Masjid Nur Insan Wachid</strong></p>",
//       attachments: [pdfBlob]
//     });
//   }

//   MailApp.sendEmail({
//     to: KETUA_EMAIL,
//     subject: "[Terkirim & Terarsip] " + draft.nomor + " - " + draft.perihal,
//     htmlBody: "<p>Surat nomor <strong>" + draft.nomor + "</strong> telah sah bertanda tangan & berstempel biru, tersimpan di Google Drive Yayasan, dan berhasil dikirim ke <strong>" + recipients.length + " penerima</strong>.</p>",
//     attachments: [pdfBlob]
//   });

//   return jsonResponse({
//     status: "success",
//     fileId: savedFile.getId(),
//     totalSent: recipients.length
//   });
// }

// function createDriveResumableSession(data) {
//   const allowedMimes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
//   if (allowedMimes.indexOf(data.mimeType) === -1) {
//     return jsonResponse({ status: "error", message: "Hanya PDF, JPG, dan PNG yang diizinkan." });
//   }
//   if (data.fileSize > 1073741824) {
//     return jsonResponse({ status: "error", message: "Ukuran file melebihi batas 1 GB." });
//   }

//   const url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable";
//   const response = UrlFetchApp.fetch(url, {
//     method: "post",
//     contentType: "application/json; charset=UTF-8",
//     headers: {
//       Authorization: "Bearer " + ScriptApp.getOAuthToken(),
//       "X-Upload-Content-Type": data.mimeType,
//       "X-Upload-Content-Length": String(data.fileSize)
//     },
//     payload: JSON.stringify({ name: data.fileName, parents: [FOLDER_ID] }),
//     muteHttpExceptions: true
//   });

//   const headers = response.getAllHeaders();
//   return jsonResponse({
//     status: "success",
//     uploadUrl: headers["Location"] || headers["location"]
//   });
// }

// function getOrCreateSubFolder(parentFolder, name) {
//   const folders = parentFolder.getFoldersByName(name);
//   return folders.hasNext() ? folders.next() : parentFolder.createFolder(name);
// }

// function jsonResponse(obj) {
//   return ContentService.createTextOutput(JSON.stringify(obj))
//     .setMimeType(ContentService.MimeType.JSON);
// }
