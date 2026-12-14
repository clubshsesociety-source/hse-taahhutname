/**
 * HSE Community — Taahhütname kayıt servisi (Google Apps Script)
 * Siteden gelen imzalı PDF'i Drive'a kaydeder, tabloya satır ekler,
 * isterseniz öğrenciye ve kulübe e-posta gönderir.
 * Kurulum: README.md, "Drive'a kayıt" bölümü.
 */

// Taahhütnamelerin toplanacağı Drive klasörünün kimliği
// (klasör adresindeki .../folders/BURASI kısmı)
const FOLDER_ID = 'BURAYA_KLASOR_ID';

// Öğrenciye PDF'in bir kopyasını e-postayla gönder
const SEND_COPY_TO_STUDENT = true;

// Her yeni taahhütnamede bildirim alacak adres (boş bırakılabilir)
const NOTIFY_EMAIL = '';

const MAX_PDF_BYTES = 3 * 1024 * 1024;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    ['ad', 'bolum', 'no', 'etkinlik', 'pdf'].forEach(function (k) {
      if (!d[k] || String(d[k]).trim() === '') throw new Error('Eksik alan: ' + k);
    });
    const bytes = Utilities.base64Decode(d.pdf);
    if (bytes.length > MAX_PDF_BYTES) throw new Error('Dosya çok büyük');
    if (String.fromCharCode.apply(null, bytes.slice(0, 4)) !== '%PDF') throw new Error('Geçersiz PDF');

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    let file, sheet;
    try {
      const root = DriveApp.getFolderById(FOLDER_ID);
      const eventFolder = getOrCreateFolder_(root, clean_((d.tarih ? d.tarih + ' ' : '') + d.etkinlik));
      const blob = Utilities.newBlob(bytes, 'application/pdf', clean_(d.fileName || 'Taahhutname.pdf'));
      file = eventFolder.createFile(blob);
      sheet = getSheet_(root);
      sheet.appendRow([
        new Date(), d.ad, d.bolum, "'" + d.no, d.eposta || '',
        d.etkinlik, d.tarih || '', d.duzenleyen || '', file.getUrl()
      ]);
    } finally {
      lock.releaseLock();
    }

    const subject = 'Taahhütname - ' + d.ad + ' - ' + d.etkinlik;
    if (SEND_COPY_TO_STUDENT && d.eposta && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.eposta)) {
      MailApp.sendEmail({
        to: d.eposta,
        subject: subject,
        body: 'Merhaba ' + d.ad + ',\n\n' + d.etkinlik + ' etkinliği için imzaladığınız taahhütname ektedir.\n\nHSE Community',
        attachments: [file.getBlob()],
        name: 'HSE Community'
      });
    }
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Yeni ' + subject, d.ad + ' (' + d.no + ', ' + d.bolum + ')\n' + file.getUrl());
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doGet() {
  return json_({ ok: true, service: 'HSE Community taahhütname' });
}

function getSheet_(root) {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('SHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (e) { /* silinmişse yeniden oluştur */ }
  }
  const ss = SpreadsheetApp.create('Taahhütname Kayıtları');
  DriveApp.getFileById(ss.getId()).moveTo(root);
  const sh = ss.getSheets()[0];
  sh.appendRow(['Zaman', 'Ad Soyad', 'Bölüm', 'Öğrenci No', 'E-posta', 'Etkinlik', 'Etkinlik Tarihi', 'Düzenleyen', 'PDF']);
  sh.setFrozenRows(1);
  sh.getRange('1:1').setFontWeight('bold');
  props.setProperty('SHEET_ID', ss.getId());
  return sh;
}

function getOrCreateFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function clean_(s) {
  return String(s).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 120) || 'Etkinlik';
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Kurulumda bir kez elle çalıştırın: Drive ve Gmail izinlerini verir.
function izinVer() {
  DriveApp.getFolderById(FOLDER_ID).getName();
  MailApp.getRemainingDailyQuota();
}
