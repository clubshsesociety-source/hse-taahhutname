// HSE Society — Taahhütname ayarları
// Etkinlik bilgileri linkten de gelebilir: ?etkinlik=...&tarih=2026-12-20&duzenleyen=...
// Linkte olmayanlar burada yazılan varsayılanlardan alınır; ikisinde de yoksa öğrenciye sorulur.
window.TAAHHUT_CONFIG = {
  etkinlik: "",
  tarih: "",          // YYYY-AA-GG biçiminde, ör. "2026-12-20"
  duzenleyen: "HSE Society",

  // Google Apps Script web uygulaması adresi (README'deki adımlarla alınır).
  // Boş bırakılırsa Drive'a kayıt yapılmaz, öğrenci sadece PDF'i indirir.
  appsScriptUrl: "",

  // Drive kullanılmıyorsa öğrencinin PDF'i göndereceği e-posta adresi (isteğe bağlı).
  teslimEposta: ""
};
