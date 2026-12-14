(function () {
  "use strict";
  var cfg = window.TAAHHUT_CONFIG || {};
  var qs = new URLSearchParams(location.search);
  var form = document.getElementById("form");
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Etkinlik bilgileri: link > config > öğrenciye sor ----------
  var event = {};
  var missing = [];
  ["etkinlik", "tarih", "duzenleyen"].forEach(function (k) {
    var v = (qs.get(k) || cfg[k] || "").trim();
    event[k] = v;
    var lbl = form.querySelector('[data-key="' + k + '"]');
    if (v) { lbl.remove(); } else { missing.push(k); lbl.querySelector("input").required = true; }
  });
  if (missing.length) $("eventFields").hidden = false;

  function trDate(iso) {
    if (!iso) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return m ? m[3] + "." + m[2] + "." + m[1] : iso;
  }
  function todayTr() {
    var d = new Date();
    return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function values() {
    var f = new FormData(form);
    var g = function (k) { return (f.get(k) || "").toString().trim(); };
    return {
      etkinlik: event.etkinlik || g("etkinlik"),
      tarih: event.tarih || g("tarih"),
      duzenleyen: event.duzenleyen || g("duzenleyen"),
      ad: g("ad"), bolum: bolumText(g("bolumSec"), g("bolumDiger")),
      no: g("no") ? "S" + g("no") : ""
    };
  }

  // Bölüm: listeden seçilen ya da "Diğer" ile yazılan
  function bolumText(sec, diger) {
    if (sec === "__diger") return diger;
    if (sec === "__hazirlik") return "İngilizce Hazırlık Programı";
    return sec;
  }
  var bolumSec = form.elements.bolumSec, bolumDiger = form.elements.bolumDiger;
  bolumSec.addEventListener("change", function () {
    var other = bolumSec.value === "__diger";
    $("bolumDigerWrap").hidden = !other;
    bolumDiger.required = other;
    if (other) bolumDiger.focus();
  });

  // Öğrenci no: başta sabit "S" gösterilir; kutuya sadece rakam girilir
  var noInput = form.elements.no;
  noInput.addEventListener("input", function () {
    var clean = noInput.value.replace(/^\s*s/i, "").replace(/\D/g, "");
    if (clean !== noInput.value) noInput.value = clean;
  });

  var DOTS = "……………";
  function bodyHtml(v) {
    var b = function (x) { return x ? "<b>" + esc(x) + "</b>" : DOTS; };
    var bolum = v.bolum.replace(/\s+bölümü$/i, "");
    // "Programı" ile bitenlerde (Hazırlık, yüksek lisans vb.) "Bölümü" eklenmez
    var ek = /program[ıi]$/i.test(bolum) ? " " : " Bölümü ";
    return "Ben, " + b(bolum) + ek + b(v.no) + " numaralı öğrencisi olarak; " +
      b(trDate(v.tarih)) + " tarihinde " + b(v.duzenleyen) + " tarafından düzenlenen " +
      b(v.etkinlik) + " etkinliğine kendi rıza ve irademle dahil olduğumu belirtir, katılacağım bu etkinlik " +
      "sırasında ve etkinlik ulaşımı sağlanırken meydana gelebilecek herhangi bedeni ve maddi ve manevi " +
      "zararlardan (kayıp, sakatlık, kaza, yaralanma vb. halinde) Özyeğin Üniversitesi ve ilgili birimlerini " +
      "hiçbir şart ve koşulda sorumlu tutmayacağımı, bunlarla ilgili hiçbir talepte bulunmayacağımı, etkinlik " +
      "sırasında ilgili mevzuatlar çerçevesinde gerekli özen ve dikkati göstererek tüm kurallara uyacağımı, " +
      "etkinliklerde Özyeğin Üniversitesi tüzel kişiliği olarak sorumluluğu bulunmadığını veya Özyeğin " +
      "Üniversitesi tüzel kişiliğini temsilen herhangi bir eylemde bulunmayacağımı; üçüncü kişilere karşı " +
      "olmak üzere bütün hukuki sorumluluğun kendime ait olduğunu beyan ve taahhüt ederim.";
  }

  function refresh() {
    var v = values();
    $("legalText").innerHTML = bodyHtml(v);
    var parts = [v.etkinlik, trDate(v.tarih), v.duzenleyen].filter(Boolean);
    $("eventLine").textContent = parts.join(" · ");
  }
  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
  refresh();

  // ---------- İmza alanı ----------
  var canvas = $("sig"), ctx = canvas.getContext("2d");
  var drawing = false, hasInk = false, last = null, strokes = [], sigW = 0, sigH = 0;

  function sizeCanvas() {
    var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0b1f5c";
    // Kutu boyutu değiştiyse (tam ekran aç/kapa, telefon döndürme) mevcut imzayı
    // oranını koruyarak yeni kutuya taşı; böylece tüm çizgiler hep aynı ölçekte kalır.
    if (sigW && (sigW !== r.width || sigH !== r.height)) {
      var k = Math.min(r.width / sigW, r.height / sigH);
      var ox = (r.width - sigW * k) / 2, oy = (r.height - sigH * k) / 2;
      strokes.forEach(function (s) {
        s.forEach(function (q) { q.x = ox + q.x * k; q.y = oy + q.y * k; q.w = Math.max(1.2, q.w * Math.sqrt(k)); });
      });
    }
    sigW = r.width; sigH = r.height;
    redraw();
  }
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokes.forEach(function (s) {
      for (var i = 1; i < s.length; i++) seg(s[i - 1], s[i]);
    });
  }
  function seg(a, b) {
    ctx.lineWidth = b.w;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function pt(e) {
    var r = canvas.getBoundingClientRect();
    var p = e.pressure && e.pointerType === "pen" ? e.pressure : 0.5;
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: 1.6 + p * 2 };
  }
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = true; last = pt(e);
    strokes.push([{ x: last.x, y: last.y, w: last.w }]);
    seg(last, { x: last.x + 0.1, y: last.y + 0.1, w: last.w });
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    e.preventDefault();
    var p = pt(e);
    seg(last, p); last = p;
    strokes[strokes.length - 1].push({ x: p.x, y: p.y, w: p.w });
    if (!hasInk) { hasInk = true; $("sigPh").hidden = true; document.querySelector(".sig-box").classList.remove("bad"); $("error").textContent = ""; }
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) {
    canvas.addEventListener(t, function () { drawing = false; });
  });
  $("clearSig").addEventListener("click", function () {
    strokes = []; hasInk = false; $("sigPh").hidden = false; redraw();
  });
  $("bigSig").addEventListener("click", function () {
    var box = document.querySelector(".sig-box");
    var on = !box.classList.contains("full");
    box.classList.toggle("full", on);
    document.body.classList.toggle("noscroll", on);
    $("bigSig").textContent = on ? "Tamam" : "Tam ekranda imzala";
    if (on) box.appendChild($("bigSig")); else $("sigTools").appendChild($("bigSig"));
    requestAnimationFrame(sizeCanvas);
  });
  window.addEventListener("resize", sizeCanvas);
  sizeCanvas();

  // ---------- Okul hesabıyla giriş (Google) ----------
  // googleClientId tanımlıysa form, sadece izinli alan adındaki (ozu.edu.tr) bir Google
  // hesabıyla giriş yapılınca açılır. Drive'a kayıtta kimlik Apps Script'te Google'a ayrıca doğrulatılır.
  var auth = null;
  var domain = (cfg.izinliAlanAdi || "").toLowerCase();

  function decodeJwt(t) {
    var p = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    var bin = atob(p + "===".slice((p.length + 3) % 4));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function showForm(on) {
    form.hidden = !on;
    $("authCard").hidden = on;
    $("signedIn").hidden = !on;
    if (on) requestAnimationFrame(sizeCanvas);
  }

  function onCredential(resp) {
    var p;
    try { p = decodeJwt(resp.credential); } catch (e) { p = {}; }
    var email = String(p.email || "").toLowerCase();
    var ok = p.email_verified && email.slice(-(domain.length + 1)) === "@" + domain &&
      (!p.hd || p.hd.toLowerCase() === domain);
    if (!ok) {
      $("authError").textContent = (email ? email + " ile giriş yapıldı. " : "") +
        "Lütfen @" + domain + " uzantılı okul hesabınızı seçin.";
      if (window.google) google.accounts.id.disableAutoSelect();
      return;
    }
    auth = { email: email, token: resp.credential, exp: p.exp };
    $("authError").textContent = "";
    var si = $("signedIn");
    si.innerHTML = "<b></b> ile giriş yapıldı · <button type='button'>Hesabı değiştir</button>";
    si.querySelector("b").textContent = email;
    si.querySelector("button").onclick = function () {
      auth = null;
      if (window.google) google.accounts.id.disableAutoSelect();
      showForm(false);
    };
    if (!form.elements.ad.value && p.name) { form.elements.ad.value = p.name; refresh(); }
    showForm(true);
  }

  function initGoogle() {
    google.accounts.id.initialize({
      client_id: cfg.googleClientId,
      callback: onCredential,
      hd: domain,               // hesap seçicide okul hesaplarını öne çıkarır
      ux_mode: "popup",
      context: "signin",
      itp_support: true
    });
    google.accounts.id.renderButton($("gsiBtn"), {
      type: "standard", theme: "filled_blue", size: "large", shape: "pill",
      text: "signin_with", locale: "tr", width: Math.min(320, $("gsiBtn").clientWidth || 320)
    });
  }

  if (cfg.googleClientId) {
    $("authDomain").textContent = "@" + domain;
    showForm(false);
    if (/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|TikTok|musical_ly/i.test(navigator.userAgent)) {
      $("inAppWarn").hidden = false;
    }
    (function waitGsi(n) {
      if (window.google && google.accounts && google.accounts.id) return initGoogle();
      if (n > 100) { $("authError").textContent = "Google girişi yüklenemedi. Sayfayı yenileyin."; return; }
      setTimeout(function () { waitGsi(n + 1); }, 100);
    })(0);
  }

  // Çizim verisinden, ekran boyutundan bağımsız, net bir imza görseli üretir
  function signaturePng() {
    var lines = strokes;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, lw = 0;
    lines.forEach(function (l) { l.forEach(function (q) {
      x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); lw = Math.max(lw, q.w);
    }); });
    if (!isFinite(x0)) return null;
    var pad = lw + 4, bw = x1 - x0 + 2 * pad, bh = y1 - y0 + 2 * pad;
    var OUT_H = 360, sc = Math.min(OUT_H / bh, 900 / bw); // PDF'te ~96px yükseklik için bol çözünürlük
    var c = document.createElement("canvas");
    c.width = Math.ceil(bw * sc); c.height = Math.ceil(bh * sc);
    var g = c.getContext("2d");
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#0b1f5c";
    // Çizgi kalınlığı imzanın boyutuna göre değil, PDF'teki görünüme göre sabit olsun
    // (PDF'te imza en fazla 240x96 px alana sığdırılıyor)
    var shown = Math.min(96 / c.height, 240 / c.width);
    lines.forEach(function (l) {
      for (var i = 0; i < l.length; i++) {
        var a = l[Math.max(0, i - 1)], b = l[i];
        g.lineWidth = 2.2 / shown;
        g.beginPath();
        g.moveTo((a.x - x0 + pad) * sc, (a.y - y0 + pad) * sc);
        g.lineTo((b.x - x0 + pad) * sc + (i ? 0 : 0.1), (b.y - y0 + pad) * sc);
        g.stroke();
      }
    });
    return c.toDataURL("image/png");
  }

  // ---------- Doğrulama ----------
  function validate() {
    var firstBad = null;
    form.querySelectorAll("input, select").forEach(function (i) {
      var bad = (i.required && !i.closest("[hidden]") && (i.type === "checkbox" ? !i.checked : !i.value.trim())) ||
        (i.type === "email" && i.value && !i.checkValidity());
      i.classList.toggle("bad", bad);
      if (bad && !firstBad) firstBad = i;
    });
    var box = document.querySelector(".sig-box");
    box.classList.toggle("bad", !hasInk);
    if (firstBad) {
      $("error").textContent = firstBad.type === "checkbox" ? "Lütfen onay kutularını işaretleyin." :
        firstBad.type === "email" ? "E-posta adresi geçerli görünmüyor." : "Lütfen işaretli alanları doldurun.";
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if (!hasInk) {
      $("error").textContent = "Lütfen imzanızı atın.";
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    $("error").textContent = "";
    return true;
  }

  function slug(s) {
    var map = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "Ç": "C", "Ğ": "G", "İ": "I", "Ö": "O", "Ş": "S", "Ü": "U" };
    return s.replace(/[çğıöşüÇĞİÖŞÜ]/g, function (c) { return map[c]; })
      .replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
  }

  // ---------- PDF ----------
  async function buildPdf(v, sigUrl) {
    $("a4Body").innerHTML = bodyHtml(v);
    $("a4Ad").textContent = v.ad;
    $("a4Tarih").textContent = todayTr();
    var stamp = new Date().toLocaleString("tr-TR");
    $("a4Meta").textContent = "Elektronik olarak imzalanmıştır · " + stamp +
      (auth ? " · Google hesabıyla doğrulandı: " + auth.email : "");
    var img = $("a4Sig");
    await new Promise(function (res) { img.onload = res; img.onerror = res; img.src = sigUrl; });
    // 240x96 alana oranı koruyarak sığdır (html2canvas object-fit desteklemiyor)
    var fit = Math.min(240 / img.naturalWidth, 96 / img.naturalHeight);
    img.style.width = Math.round(img.naturalWidth * fit) + "px";
    img.style.height = Math.round(img.naturalHeight * fit) + "px";
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    var shot = await html2canvas($("a4"), { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
    var pdf = new window.jspdf.jsPDF({ unit: "pt", format: "a4", compress: true });
    pdf.addImage(shot.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 595.28, 841.89);
    pdf.setProperties({ title: "Taahhütname - " + v.ad, subject: v.etkinlik, creator: "HSE Community" });
    return pdf.output("blob");
  }

  function blobToBase64(blob) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(String(r.result).split(",")[1]); };
      r.onerror = rej;
      r.readAsDataURL(blob);
    });
  }

  async function saveToDrive(v, blob, fileName) {
    var body = JSON.stringify(Object.assign({}, v, {
      tarih: trDate(v.tarih), imzaTarihi: todayTr(), fileName: fileName, pdf: await blobToBase64(blob),
      idToken: auth ? auth.token : ""
    }));
    // text/plain: tarayıcı CORS ön kontrolü yapmaz, Apps Script doğrudan kabul eder
    var r = await fetch(cfg.appsScriptUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body });
    var j = await r.json();
    if (!j.ok) throw new Error(j.error || "Kayıt başarısız");
    return j;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!validate()) return;
    // Google oturum belgesi 1 saat geçerli; süresi dolduysa (Drive kaydı reddedilmesin) yeniden giriş iste
    if (cfg.googleClientId && cfg.appsScriptUrl && (!auth || auth.exp * 1000 < Date.now() + 60000)) {
      $("authError").textContent = "Oturumunuzun süresi doldu, lütfen tekrar giriş yapın. Girdiğiniz bilgiler korunur.";
      auth = null; showForm(false); window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    var btn = $("submitBtn");
    btn.disabled = true; btn.textContent = "PDF hazırlanıyor…";
    try {
      var v = values();
      var blob = await buildPdf(v, signaturePng());
      var fileName = "Taahhutname_" + slug(v.ad) + "_" + slug(v.no) + ".pdf";
      var url = URL.createObjectURL(blob);
      var dl = $("downloadLink");
      dl.href = url; dl.download = fileName;

      var msg = "";
      if (cfg.appsScriptUrl) {
        btn.textContent = "Kaydediliyor…";
        try {
          await saveToDrive(v, blob, fileName);
          msg = "Taahhütnameniz kulübe iletildi. İsterseniz bir kopyasını indirebilirsiniz.";
        } catch (err) {
          msg = "PDF hazır ama kulübe otomatik iletilemedi. Lütfen PDF'i indirip kulübe gönderin.";
          showSend(v, blob, fileName);
        }
      } else {
        msg = "PDF'i indirin ve kulübe gönderin.";
        showSend(v, blob, fileName);
      }
      $("doneMsg").textContent = msg;
      form.hidden = true;
      $("done").hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      $("error").textContent = "PDF oluşturulamadı. Sayfayı yenileyip tekrar deneyin.";
    } finally {
      btn.disabled = false; btn.textContent = "İmzala ve PDF oluştur";
    }
  });

  // Telefonda: PDF'i ekli olarak Mail/WhatsApp ile paylaş. Değilse mailto.
  function showSend(v, blob, fileName) {
    var link = $("mailLink");
    var file = new File([blob], fileName, { type: "application/pdf" });
    var subject = "Taahhütname - " + v.ad + " - " + (v.etkinlik || "");
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      link.hidden = false;
      link.textContent = "Gönder / Paylaş";
      link.href = "#";
      link.onclick = function (e) {
        e.preventDefault();
        navigator.share({ files: [file], title: subject, text: subject }).catch(function () {});
      };
    } else if (cfg.teslimEposta) {
      link.hidden = false;
      link.textContent = "E-postayla gönder";
      link.href = "mailto:" + cfg.teslimEposta + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent("Merhaba,\n\nİmzalı taahhütnamem ektedir.\n\n" + v.ad + " (" + v.no + ")");
      $("mailNote").hidden = false;
    }
  }
})();
