# HSE Community: Online Etkinlik Taahhütnamesi

Katılımcılar taahhütnameyi telefondan doldurup parmaklarıyla imzalar. Site, orijinal Özyeğin taahhütnamesinin düzeninde imzalı bir PDF üretir.

- **Drive bağlıysa:** PDF kulübün Drive klasörüne kaydedilir, "Taahhütname Kayıtları" tablosuna satır eklenir; öğrenci isterse bir kopyasını indirir.
- **Drive bağlı değilse:** Öğrenci PDF'i indirir. Telefonda "Gönder / Paylaş" ile Mail veya WhatsApp'tan, PDF ekli olarak gönderebilir.

## Her etkinlik için link

1. `.../olustur.html` sayfasını açın.
2. Etkinliğin adını, tarihini ve düzenleyeni yazın.
3. Çıkan linki kopyalayıp gruba atın. Linkten QR kod da yapabilirsiniz.

Link şu biçimde olur: `.../?etkinlik=Kapadokya+Gezisi&tarih=2026-12-20&duzenleyen=HSE+Society`
Linkte eksik kalan bilgiyi öğrenci formda kendisi doldurur.

## Okul hesabıyla giriş (bir kez kurulur, yaklaşık 5 dakika)

Formu sadece **@ozu.edu.tr** Google hesabıyla giriş yapanlar doldurabilir. Gmail gibi kişisel hesaplar reddedilir. Giriş yapılan hesap PDF'in altına "Google hesabıyla doğrulandı" notu olarak yazılır, Drive kaydında da Google'a tekrar doğrulatılır.

1. <https://console.cloud.google.com> adresine kulübün Google hesabıyla girin. Yeni bir proje açın, ör. **hse-taahhutname**.
2. **API'ler ve Hizmetler → OAuth izin ekranı**:
   - Kullanıcı türü: **Harici (External)**
   - Uygulama adı: *HSE Community Taahhütname*
   - Destek e-postası: kulübün adresi
   - Kapsam eklemeyin. Kaydedip **Uygulamayı yayınla (Publish app)** deyin. Sadece temel profil bilgisi istendiği için Google incelemesi gerekmez.
3. **API'ler ve Hizmetler → Kimlik bilgileri → Kimlik bilgisi oluştur → OAuth istemci kimliği**:
   - Uygulama türü: **Web uygulaması**
   - Yetkili JavaScript kaynakları: `https://clubshsesociety-source.github.io`
   - (Bilgisayarda denemek için ayrıca `http://localhost:8765` ekleyebilirsiniz.)
4. Verilen `....apps.googleusercontent.com` kimliğini iki yere yazın:
   - `config.js` → `googleClientId`
   - `apps-script/Code.gs` → `GOOGLE_CLIENT_ID` (Drive kaydı kullanılıyorsa)

> Instagram veya Facebook'un uygulama içi tarayıcısında Google girişi engellenir. Sayfa bunu algılayıp öğrenciye "Tarayıcıda aç" uyarısı gösterir. QR kod ve WhatsApp linkleri normal tarayıcıda açıldığı için sorun olmaz.

## Drive'a kayıt (bir kez kurulur, yaklaşık 10 dakika)

Kulübün Google hesabıyla yapın:

1. Drive'da bir klasör açın, ör. **Taahhütnameler**. Adres çubuğundaki `.../folders/` sonrası kısmı kopyalayın: bu klasör kimliğidir.
2. <https://script.google.com> adresinde **Yeni proje** açın. `apps-script/Code.gs` içeriğini yapıştırın.
3. En üstteki `FOLDER_ID` alanına klasör kimliğini yazın. İsterseniz `NOTIFY_EMAIL` alanına bildirim adresi girin. Kaydedin.
4. Üstteki işlev listesinden `izinVer` seçip **Çalıştır**'a basın ve izinleri onaylayın.
5. **Dağıt → Yeni dağıtım → Tür: Web uygulaması**.
   - *Şu kullanıcı olarak çalıştır:* **Ben**
   - *Erişimi olanlar:* **Herkes**
6. Verilen `https://script.google.com/macros/s/.../exec` adresini `config.js` içindeki `appsScriptUrl` alanına yazın ve yayınlayın.

`Code.gs`'i sonradan değiştirirseniz: **Dağıt → Dağıtımları yönet → Düzenle → Sürüm: Yeni sürüm**. Böylece adres değişmez.

Drive'da etkinlik başına bir alt klasör açılır (ör. `20.12.2026 Kapadokya Gezisi`). Kayıt tablosu ana klasöre oluşturulur.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `app.js`, `style.css` | Katılımcı formu ve PDF üretimi |
| `olustur.html` | Etkinlik linki oluşturucu (yöneticiler için) |
| `config.js` | Varsayılan etkinlik bilgileri, Drive adresi |
| `apps-script/Code.gs` | Drive'a kayıt servisi (Google Apps Script'e yapıştırılır, sitede çalışmaz) |

## Notlar

- PDF tamamen telefonda/tarayıcıda üretilir. Drive bağlı değilse bilgiler hiçbir sunucuya gitmez.
- KVKK onay cümlesi geneldir. Okulun hukuk birimi ayrı bir aydınlatma metni isterse `index.html` içine link olarak eklenebilir.
- Apps Script adresi herkese açık olduğundan, servis sadece geçerli bir PDF ve zorunlu alanlar içeren istekleri kaydeder.
