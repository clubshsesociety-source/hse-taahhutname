/**
 * HSE Community — Taahhütname gönderim servisi (Google Apps Script)
 * Siteden gelen imzalı PDF'i kulübün e-posta adresine ek olarak gönderir.
 * İsterseniz (FOLDER_ID doldurulursa) ayrıca Drive'a kaydeder ve tabloya satır ekler.
 * Kurulum: README.md, "Kulübe otomatik gönderim" bölümü.
 */

// İmzalı taahhütnamelerin gönderileceği adres
const CLUB_EMAIL = 'clubs.hsesociety@ozu.edu.tr';

// İsteğe bağlı: Drive'da da saklamak için klasör kimliği (.../folders/BURASI). Boşsa Drive kullanılmaz.
const FOLDER_ID = '';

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
    const blob = Utilities.newBlob(bytes, 'application/pdf', clean_(d.fileName || 'Taahhutname.pdf'));

    let fileUrl = '';
    if (FOLDER_ID) {
      const lock = LockService.getScriptLock();
      lock.waitLock(20000);
      try {
        const root = DriveApp.getFolderById(FOLDER_ID);
        const eventFolder = getOrCreateFolder_(root, clean_((d.tarih ? d.tarih + ' ' : '') + d.etkinlik));
        const file = eventFolder.createFile(blob);
        fileUrl = file.getUrl();
        getSheet_(root).appendRow([
          new Date(), d.ad, d.bolum, d.no, d.etkinlik, d.tarih || '', d.duzenleyen || '', fileUrl
        ]);
      } finally {
        lock.releaseLock();
      }
    }

    MailApp.sendEmail({
      to: CLUB_EMAIL,
      subject: 'Taahhütname - ' + d.ad + ' (' + d.no + ') - ' + d.etkinlik,
      body:
        'Yeni imzalı taahhütname\n\n' +
        'Ad Soyad: ' + d.ad + '\n' +
        'Bölüm: ' + d.bolum + '\n' +
        'Öğrenci No: ' + d.no + '\n' +
        'Etkinlik: ' + d.etkinlik + (d.tarih ? ' (' + d.tarih + ')' : '') + '\n' +
        'İmza zamanı: ' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm') + '\n' +
        (fileUrl ? 'Drive: ' + fileUrl + '\n' : ''),
      attachments: [blob],
      name: 'HSE Community Taahhütname'
    });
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
  sh.appendRow(['Zaman', 'Ad Soyad', 'Bölüm', 'Öğrenci No', 'Etkinlik', 'Etkinlik Tarihi', 'Düzenleyen', 'PDF']);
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

// Kurulumda bir kez elle çalıştırın: e-posta (ve kullanılıyorsa Drive) izinlerini verir,
// kulüp adresine bir deneme e-postası gönderir.
function izinVer() {
  if (FOLDER_ID) DriveApp.getFolderById(FOLDER_ID).getName();
  MailApp.sendEmail(CLUB_EMAIL, 'Taahhütname servisi kuruldu', 'Bu bir deneme e-postasıdır. Servis çalışıyor.');
}
