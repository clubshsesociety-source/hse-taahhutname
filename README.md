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
