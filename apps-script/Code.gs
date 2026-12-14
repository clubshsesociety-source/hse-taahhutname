/**
 * HSE Community — Taahhütname kayıt servisi (Google Apps Script)
 * Siteden gelen imzalı PDF'i Drive'a kaydeder, tabloya satır ekler,
 * isterseniz kulübe bildirim e-postası gönderir.
 * Kurulum: README.md, "Drive'a kayıt" bölümü.
 */

// Taahhütnamelerin toplanacağı Drive klasörünün kimliği
// (klasör adresindeki .../folders/BURASI kısmı)
const FOLDER_ID = 'BURAYA_KLASOR_ID';

// Her yeni taahhütnamede bildirim alacak adres (boş bırakılabilir)
const NOTIFY_EMAIL = '';

// Okul hesabıyla giriş: sitedeki config.js ile aynı Client ID ve alan adı.
// GOOGLE_CLIENT_ID boşsa giriş kontrolü yapılmaz.
const GOOGLE_CLIENT_ID = '';
const ALLOWED_DOMAIN = 'ozu.edu.tr';

const MAX_PDF_BYTES = 3 * 1024 * 1024;

// Sitenin gönderdiği Google giriş belgesini (ID token) Google'a doğrulatır,
// doğrulanmış okul e-postasını döndürür.
function verifyGoogle_(idToken) {
  if (!GOOGLE_CLIENT_ID) return '';
  if (!idToken) throw new Error('Okul hesabıyla giriş gerekli');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken),
    { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Giriş doğrulanamadı, lütfen tekrar giriş yapın');
  const t = JSON.parse(res.getContentText());
  const email = String(t.email || '').toLowerCase();
  if (t.aud !== GOOGLE_CLIENT_ID) throw new Error('Geçersiz giriş');
  if (String(t.email_verified) !== 'true') throw new Error('E-posta doğrulanmamış');
  if (t.hd !== ALLOWED_DOMAIN || !email.endsWith('@' + ALLOWED_DOMAIN)) throw new Error('Sadece @' + ALLOWED_DOMAIN + ' hesapları kabul edilir');
  return email;
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    ['ad', 'bolum', 'no', 'etkinlik', 'pdf'].forEach(function (k) {
      if (!d[k] || String(d[k]).trim() === '') throw new Error('Eksik alan: ' + k);
    });
    const hesap = verifyGoogle_(d.idToken);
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
        new Date(), d.ad, d.bolum, d.no, hesap,
        d.etkinlik, d.tarih || '', d.duzenleyen || '', file.getUrl()
      ]);
    } finally {
      lock.releaseLock();
    }

    const subject = 'Taahhütname - ' + d.ad + ' - ' + d.etkinlik;
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Yeni ' + subject, d.ad + ' (' + d.no + ', ' + d.bolum + (hesap ? ', ' + hesap : '') + ')\n' + file.getUrl());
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
  sh.appendRow(['Zaman', 'Ad Soyad', 'Bölüm', 'Öğrenci No', 'Google Hesabı', 'Etkinlik', 'Etkinlik Tarihi', 'Düzenleyen', 'PDF']);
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
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo', { muteHttpExceptions: true });
}
