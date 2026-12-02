/**
 * BACKEND GOOGLE APPS SCRIPT — YAYASAN MASJID NUR INSAN WACHID (V3 — ENTERPRISE)
 * Akun Pengirim Utama: yeyendwi@untag-sby.ac.id (Google Workspace)
 * Ketua Umum (Approval TTD): laskar.rocknroll@gmail.com
 * Folder Google Drive: 1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC
 */

const FOLDER_ID = "1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC";
const ADMIN_USER = "yeyendwi@untag-sby.ac.id";
const ADMIN_PASS_HASH = "6148d88c0bfb6c84d9afce9c69e91644476c74327450a14e37c6374c31a676e0";
const KETUA_EMAIL = "laskar.rocknroll@gmail.com";
const DB_FILENAME = "DATABASE_PORTAL_YNW_ISAK35.json";

function isValidAdmin(email, passHash) {
  return String(email || "").trim().toLowerCase() === ADMIN_USER &&
         String(passHash || "").trim().toLowerCase() === ADMIN_PASS_HASH;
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
    const rootFolder = DriveApp.getFolderById(FOLDER_ID);
    const files = rootFolder.getFilesByName(DB_FILENAME);
    if (files.hasNext()) {
      const content = files.next().getBlob().getDataAsString();
      return jsonResponse({ status: "success", database: JSON.parse(content) });
    }
    return jsonResponse({ status: "empty" });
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

  return jsonResponse({ status: "ready", service: "Yayasan Masjid Nur Insan Wachid API V3" });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === "syncDatabase") {
      if (!isValidAdmin(data.adminEmail, data.adminPassHash)) {
        return jsonResponse({ status: "error", message: "Akses ditolak." });
      }
      const rootFolder = DriveApp.getFolderById(FOLDER_ID);
      const existing = rootFolder.getFilesByName(DB_FILENAME);
      while (existing.hasNext()) existing.next().setTrashed(true);
      rootFolder.createFile(DB_FILENAME, JSON.stringify(data.payload), MimeType.PLAIN_TEXT);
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

    if (data.action === "approveAndBlastSurat") {
      return finalizePdfAndBlastEmails(data);
    }

    return jsonResponse({ status: "error", message: "Aksi tidak dikenali." });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function saveDraftAndNotifyKetua(draft) {
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const draftFolder = getOrCreateSubFolder(rootFolder, "Draf_Menunggu_TTD_Ketua");

  const existing = draftFolder.getFilesByName(draft.id + ".json");
  while (existing.hasNext()) existing.next().setTrashed(true);
  draftFolder.createFile(draft.id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);

  const jumlahTujuan = (draft.recipients || []).length;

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
      "<tr><td><strong>Penerima</strong></td><td>: " + draft.penerima + " (" + jumlahTujuan + " alamat email)</td></tr>" +
      "</table>" +
      "<p style='margin-top:16px;'>Klik tombol di bawah ini untuk meninjau isi lengkap surat dan membubuhkan tanda tangan digital (stempel biru yayasan akan tertempel otomatis):</p>" +
      "<p style='text-align:center; margin:24px 0;'>" +
      "<a href='" + draft.approveLink + "' style='background:#065f46; color:#ffffff; padding:14px 24px; text-decoration:none; border-radius:8px; font-weight:bold; display:inline-block;'>Buka Halaman TTD & Pengesahan Surat</a>" +
      "</p>" +
      "<p style='font-size:12px; color:#64748b;'>Jika tombol tidak berfungsi, salin tautan ini ke browser HP/Laptop Anda:<br>" + draft.approveLink + "</p>" +
      "</div>"
  });

  return jsonResponse({ status: "success", draftId: draft.id });
}

function finalizePdfAndBlastEmails(data) {
  const draft = data.draft;
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const arsipFolder = getOrCreateSubFolder(rootFolder, "Arsip_Surat_Keluar_Sah_Berstempel");

  const htmlBlob = Utilities.newBlob(data.finalSuratHtml, "text/html", "surat_sah.html");
  const pdfBlob = htmlBlob.getAs("application/pdf");
  const safeNomor = draft.nomor.replace(/[^a-zA-Z0-9_-]/g, "_");
  pdfBlob.setName("SAH_" + safeNomor + "_" + draft.perihal + ".pdf");

  const savedFile = arsipFolder.createFile(pdfBlob);

  const recipients = draft.recipients || [];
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
    subject: "[Terkirim & Terarsip] " + draft.nomor + " - " + draft.perihal,
    htmlBody: "<p>Surat nomor <strong>" + draft.nomor + "</strong> telah sah bertanda tangan & berstempel biru, tersimpan di Google Drive Yayasan, dan berhasil dikirim ke <strong>" + recipients.length + " penerima</strong>.</p>",
    attachments: [pdfBlob]
  });

  return jsonResponse({
    status: "success",
    fileId: savedFile.getId(),
    totalSent: recipients.length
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
