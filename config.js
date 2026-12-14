// HSE Community — Taahhütname ayarları
// Etkinlik bilgileri linkten de gelebilir: ?etkinlik=...&tarih=2026-12-20&duzenleyen=...
// Linkte olmayanlar burada yazılan varsayılanlardan alınır; ikisinde de yoksa öğrenciye sorulur.
window.TAAHHUT_CONFIG = {
  etkinlik: "Yeşilay Genel Merkezi Sepetçiler Kasrı Gezisi",
  tarih: "2026-12-14", // YYYY-AA-GG biçiminde, ör. "2026-12-20"
  duzenleyen: "HSE Community",

  // Okul hesabıyla giriş zorunluluğu. googleClientId boşsa giriş istenmez.
  // Client ID alma adımları: README, "Okul hesabıyla giriş".
  googleClientId: "",
  izinliAlanAdi: "ozu.edu.tr",

  // Google Apps Script web uygulaması adresi (README'deki adımlarla alınır).
  // Boş bırakılırsa Drive'a kayıt yapılmaz, öğrenci sadece PDF'i indirir.
  appsScriptUrl: "",

  // Drive kullanılmıyorsa öğrencinin PDF'i göndereceği e-posta adresi (isteğe bağlı).
  teslimEposta: ""
};
