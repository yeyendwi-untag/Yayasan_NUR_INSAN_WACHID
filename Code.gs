/**
 * BACKEND GOOGLE APPS SCRIPT — YAYASAN NUR INSAN WACHID
 * Fitur:
 * 1. Validasi Otoritas Admin (yayasan.nurinsanwachid@gmail.com)
 * 2. Resumable Upload Google Drive hingga 1 GB (PDF, JPG, PNG)
 * 3. Auto-Generate Surat Resmi PDF + Kirim Email Otomatis + Pengarsipan ke Folder Drive
 */

const FOLDER_ID = "1oI0oVRJ7dDAwTzy_EGt-QrGOhKcQQ-LC";
const ADMIN_USER = "yayasan.nurinsanwachid@gmail.com";
const ADMIN_PASS = "yeyenmbambung17";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Validasi Kredensial Admin di sisi Server
    if (data.adminEmail !== ADMIN_USER || data.adminPass !== ADMIN_PASS) {
      return jsonResponse({ status: "error", message: "Akses ditolak: Kredensial Admin tidak sah." });
    }

    if (data.action === "initResumableUpload") {
      return createDriveResumableSession(data);
    }

    if (data.action === "generateAndSendSurat") {
      return generateSuratPdfAndSendEmail(data);
    }

    return jsonResponse({ status: "error", message: "Aksi tidak dikenali." });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

/**
 * Membuat sesi Resumable Upload Google Drive API v3
 * Mendukung ukuran file hingga 1 GB (melewati batas 50MB Apps Script)
 */
function createDriveResumableSession(data) {
  const allowedMimes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
  if (allowedMimes.indexOf(data.mimeType) === -1) {
    return jsonResponse({ status: "error", message: "Hanya format PDF, JPG, dan PNG yang diizinkan." });
  }

  if (data.fileSize > 1073741824) {
    return jsonResponse({ status: "error", message: "Ukuran file melebihi batas maksimal 1 GB." });
  }

  const metadata = {
    name: data.fileName,
    parents: [FOLDER_ID]
  };

  const url = "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable";
  const response = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json; charset=UTF-8",
    headers: {
      Authorization: "Bearer " + ScriptApp.getOAuthToken(),
      "X-Upload-Content-Type": data.mimeType,
      "X-Upload-Content-Length": String(data.fileSize)
    },
    payload: JSON.stringify(metadata),
    muteHttpExceptions: true
  });

  const headers = response.getAllHeaders();
  const uploadUrl = headers["Location"] || headers["location"];

  return jsonResponse({
    status: "success",
    uploadUrl: uploadUrl
  });
}

/**
 * Auto-Generate PDF Surat Resmi, Simpan ke Subfolder Surat Keluar di Drive, & Kirim Email
 */
function generateSuratPdfAndSendEmail(data) {
  const rootFolder = DriveApp.getFolderById(FOLDER_ID);
  const subFolder = getOrCreateSubFolder(rootFolder, "Arsip_Surat_Keluar_Otomatis");

  const htmlBlob = Utilities.newBlob(data.suratHtml, "text/html", "surat.html");
  const pdfBlob = htmlBlob.getAs("application/pdf");
  const safeNomor = data.nomor.replace(/[^a-zA-Z0-9_-]/g, "_");
  pdfBlob.setName("Surat_" + safeNomor + "_" + data.perihal + ".pdf");

  // Simpan file PDF ke Google Drive Yayasan
  const savedFile = subFolder.createFile(pdfBlob);

  // Kirim Email Resmi beserta Lampiran PDF
  MailApp.sendEmail({
    to: data.emailTujuan,
    subject: "[Resmi] Yayasan Nur Insan Wachid - " + data.perihal + " (" + data.nomor + ")",
    htmlBody:
      "<p>Yth. <strong>" + data.penerima + "</strong>,</p>" +
      "<p>Terlampir kami sampaikan surat resmi dari <strong>Yayasan Nur Insan Wachid</strong> dengan nomor <strong>" + data.nomor + "</strong> perihal <em>" + data.perihal + "</em>.</p>" +
      "<p>Hormat kami,<br><strong>Sekretariat Yayasan Nur Insan Wachid</strong></p>",
    attachments: [pdfBlob]
  });

  return jsonResponse({
    status: "success",
    fileId: savedFile.getId(),
    fileUrl: savedFile.getUrl()
  });
}

function getOrCreateSubFolder(parentFolder, name) {
  const folders = parentFolder.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder.createFolder(name);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
