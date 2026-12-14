// HSE Community — Taahhütname ayarları
// Etkinlik bilgileri linkten de gelebilir: ?etkinlik=...&tarih=2026-12-20&duzenleyen=...
// Linkte olmayanlar burada yazılan varsayılanlardan alınır; ikisinde de yoksa öğrenciye sorulur.
window.TAAHHUT_CONFIG = {
  etkinlik: "Yeşilay Genel Merkezi Sepetçiler Kasrı Gezisi",
  tarih: "2026-12-14", // YYYY-AA-GG biçiminde, ör. "2026-12-20"
  duzenleyen: "HSE Community",

  // Google Apps Script web uygulaması adresi (README, "Kulübe otomatik gönderim").
  // Doluysa PDF, öğrenci "İmzala"ya basınca kulübün adresine otomatik gönderilir.
  // Boşsa öğrenci PDF'i indirip kendisi gönderir.
  appsScriptUrl: "",

  // Kulübün e-posta adresi: otomatik gönderim yoksa öğrenci PDF'i buraya gönderir.
  teslimEposta: "clubs.hsesociety@ozu.edu.tr"
};
