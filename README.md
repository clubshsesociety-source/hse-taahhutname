# HSE Community: Online Etkinlik Taahhütnamesi

Katılımcılar taahhütnameyi telefondan doldurup parmaklarıyla imzalar. Site, orijinal Özyeğin taahhütnamesinin düzeninde imzalı bir PDF üretir.

- **Otomatik gönderim kuruluysa:** Öğrenci "İmzala"ya bastığı anda PDF, **clubs.hsesociety@ozu.edu.tr** adresine ek olarak gönderilir. Öğrencinin başka bir şey yapmasına gerek kalmaz.
- **Kurulu değilse:** Öğrenci PDF'i indirir. Ekranda kulübün adresi yazar. "PDF'i e-postayla gönder" düğmesi telefonda paylaşım menüsünü açar (Mail veya Gmail seçilir), adres tek dokunuşla kopyalanabilir.

## Her etkinlik için link

1. `.../olustur.html` sayfasını açın.
2. Etkinliğin adını, tarihini ve düzenleyeni yazın.
3. Çıkan linki kopyalayıp gruba atın. Linkten QR kod da yapabilirsiniz.

Link şu biçimde olur: `.../?etkinlik=Kapadokya+Gezisi&tarih=2026-12-20&duzenleyen=HSE+Community`
Linkte eksik kalan bilgiyi öğrenci formda kendisi doldurur.

## Kulübe otomatik gönderim (bir kez kurulur, yaklaşık 5 dakika)

Bu adımları **clubs.hsesociety@ozu.edu.tr** hesabıyla yapın. Gönderim bu hesaptan, yine bu hesaba yapılır.

1. <https://script.google.com> adresinde **Yeni proje** açın. Varsayılan kodu silip `apps-script/Code.gs` içeriğini yapıştırın ve kaydedin.
2. Üstteki işlev listesinden **izinVer**'i seçip **Çalıştır**'a basın. İzinleri onaylayın ("Gelişmiş → ... projesine git" diyebilirsiniz). Kulübün adresine bir deneme e-postası gelir.
3. **Dağıt → Yeni dağıtım → Tür: Web uygulaması**:
   - *Şu kullanıcı olarak çalıştır:* **Ben**
   - *Erişimi olanlar:* **Herkes**
4. Verilen `https://script.google.com/macros/s/.../exec` adresini `config.js` içindeki `appsScriptUrl` alanına yazın ve yayınlayın (ya da adresi sitenin bakımını yapan kişiye gönderin).

`Code.gs`'i sonradan değiştirirseniz: **Dağıt → Dağıtımları yönet → Düzenle → Sürüm: Yeni sürüm**. Böylece adres değişmez.

**İsteğe bağlı, Drive'da da saklamak için:** Drive'da bir klasör açın. Adresindeki `.../folders/` sonrası kısmı `Code.gs` içindeki `FOLDER_ID` alanına yazın. Bundan sonra PDF'ler etkinlik başına bir alt klasöre kaydedilir ve "Taahhütname Kayıtları" tablosuna satır eklenir.

Google'ın günlük e-posta sınırı Workspace hesaplarında 1.500 alıcıdır; etkinlikler için fazlasıyla yeterli.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `app.js`, `style.css` | Katılımcı formu ve PDF üretimi |
| `olustur.html` | Etkinlik linki oluşturucu (yöneticiler için) |
| `config.js` | Varsayılan etkinlik bilgileri, kulüp e-posta adresi, otomatik gönderim adresi |
| `apps-script/Code.gs` | Kulübe e-posta (ve isteğe bağlı Drive) servisi. Google Apps Script'e yapıştırılır, sitede çalışmaz. |

## Notlar

- PDF tamamen telefonda/tarayıcıda üretilir. Otomatik gönderim kurulu değilse bilgiler hiçbir sunucuya gitmez.
- KVKK onay cümlesi geneldir. Okulun hukuk birimi ayrı bir aydınlatma metni isterse `index.html` içine link olarak eklenebilir.
- Apps Script adresi herkese açık olduğundan, servis sadece geçerli bir PDF ve zorunlu alanlar içeren istekleri işler.
