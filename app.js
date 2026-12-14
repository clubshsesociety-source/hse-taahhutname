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
  // Yumuşak kalem: noktalar arası ikinci derece eğrilerle (orta noktalardan geçerek) çizilir,
  // kalınlık çizim hızına göre değişir (hızlı = ince, yavaş = biraz kalın), dolma kalem hissi verir.
  var canvas = $("sig"), ctx = canvas.getContext("2d");
  var drawing = false, hasInk = false, strokes = [], sigW = 0, sigH = 0;
  var INK = "#0b1f5c", MIN_W = 0.9, MAX_W = 2.6;

  function sizeCanvas() {
    var r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width || !r.height) return;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Kutu boyutu değiştiyse (tam ekran aç/kapa, telefon döndürme) mevcut imzayı
    // oranını koruyarak yeni kutuya taşı; böylece tüm çizgiler hep aynı ölçekte kalır.
    if (sigW && (sigW !== r.width || sigH !== r.height)) {
      var k = Math.min(r.width / sigW, r.height / sigH);
      var ox = (r.width - sigW * k) / 2, oy = (r.height - sigH * k) / 2;
      strokes.forEach(function (s) {
        s.forEach(function (q) { q.x = ox + q.x * k; q.y = oy + q.y * k; q.w = q.w * Math.sqrt(k); });
      });
    }
    sigW = r.width; sigH = r.height;
    redraw();
  }

  // Bir çizginin i. noktasına kadar olan parçasını çizer. T: nokta dönüşümü, ws: kalınlık çarpanı.
  function drawPiece(g, pts, i, T, ws, tail) {
    var mid = function (a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
    var p, q;
    if (pts.length === 1) { // tek dokunuş: nokta
      p = T(pts[0]);
      g.beginPath(); g.arc(p.x, p.y, Math.max(pts[0].w * ws, 0.6) / 2, 0, Math.PI * 2); g.fill();
      return;
    }
    g.beginPath();
    if (tail) { // son parça: son orta noktadan çizginin bitişine
      var n = pts.length;
      p = T(mid(pts[n - 2], pts[n - 1])); q = T(pts[n - 1]);
      g.lineWidth = pts[n - 1].w * ws;
      g.moveTo(p.x, p.y); g.lineTo(q.x, q.y);
    } else if (i === 1) { // ilk parça: başlangıçtan ilk orta noktaya
      p = T(pts[0]); q = T(mid(pts[0], pts[1]));
      g.lineWidth = pts[0].w * ws;
      g.moveTo(p.x, p.y); g.lineTo(q.x, q.y);
    } else { // orta noktadan orta noktaya, köşe noktası kontrol noktası olarak
      var a = T(mid(pts[i - 2], pts[i - 1])), c = T(pts[i - 1]), b = T(mid(pts[i - 1], pts[i]));
      g.lineWidth = pts[i - 1].w * ws;
      g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y);
    }
    g.stroke();
  }
  function drawStroke(g, pts, T, ws) {
    if (pts.length === 1) return drawPiece(g, pts, 0, T, ws);
    for (var i = 1; i < pts.length; i++) drawPiece(g, pts, i, T, ws);
    drawPiece(g, pts, 0, T, ws, true);
  }
  var ID = function (q) { return q; };
  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokes.forEach(function (s) { drawStroke(ctx, s, ID, 1); });
  }

  function addPoint(e) {
    var r = canvas.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top, t = e.timeStamp || Date.now();
    var s = strokes[strokes.length - 1], prev = s[s.length - 1];
    var dist = Math.hypot(x - prev.x, y - prev.y);
    if (dist < 1.2) return false; // çok yakın noktaları atla: titremeyi önler
    var v = dist / Math.max(1, t - prev.t); // px/ms
    var target = e.pointerType === "pen" && e.pressure
      ? MIN_W + (MAX_W - MIN_W) * e.pressure
      : Math.max(MIN_W, MAX_W - v * 1.1);
    var w = prev.w * 0.7 + target * 0.3; // kalınlık yavaş değişsin
    s.push({ x: x, y: y, t: t, w: w });
    drawPiece(ctx, s, s.length - 1, ID, 1);
    return true;
  }

  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    var r = canvas.getBoundingClientRect();
    strokes.push([{ x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp || Date.now(), w: (MIN_W + MAX_W) / 2 }]);
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    e.preventDefault();
    // Telefonlar hareketleri toplu gönderir; aradaki noktaları da al ki eğri akıcı olsun
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (!list.length) list = [e];
    var added = false;
    list.forEach(function (ev) { if (addPoint(ev)) added = true; });
    if (added && !hasInk) { hasInk = true; $("sigPh").hidden = true; document.querySelector(".sig-box").classList.remove("bad"); $("error").textContent = ""; }
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    var s = strokes[strokes.length - 1];
    if (s) drawPiece(ctx, s, 0, ID, 1, s.length > 1);
    if (s && s.length === 1) { hasInk = true; $("sigPh").hidden = true; }
  }
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) {
    canvas.addEventListener(t, endStroke);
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

  // Çizim verisinden, ekran boyutundan bağımsız, net bir imza görseli üretir
  function signaturePng() {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, lw = 0;
    strokes.forEach(function (l) { l.forEach(function (q) {
      x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); lw = Math.max(lw, q.w);
    }); });
    if (!isFinite(x0)) return null;
    var pad = lw + 4, bw = x1 - x0 + 2 * pad, bh = y1 - y0 + 2 * pad;
    var sc = Math.min(360 / bh, 900 / bw); // PDF'teki boyutun ~4 katı çözünürlük
    var c = document.createElement("canvas");
    c.width = Math.ceil(bw * sc); c.height = Math.ceil(bh * sc);
    var g = c.getContext("2d");
    // PDF'te imza en fazla 240x96 px alana sığdırılıyor; çizgi orada ekrandakine yakın incelikte görünsün
    var shown = Math.min(96 / c.height, 240 / c.width);
    var ws = 0.75 / shown;
    var T = function (q) { return { x: (q.x - x0 + pad) * sc, y: (q.y - y0 + pad) * sc }; };
    strokes.forEach(function (s) { drawStroke(g, s, T, ws); });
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
    $("a4Meta").textContent = "Elektronik olarak imzalanmıştır · " + stamp;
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
      tarih: trDate(v.tarih), imzaTarihi: todayTr(), fileName: fileName, pdf: await blobToBase64(blob)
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
          msg = "Taahhütnameniz kulübe gönderildi. Teşekkürler! İsterseniz bir kopyasını indirebilirsiniz.";
        } catch (err) {
          msg = "PDF hazır ama otomatik gönderilemedi. Lütfen PDF'i " + (cfg.teslimEposta || "kulübe") + " adresine gönderin.";
          showSend(v, blob, fileName);
        }
      } else {
        msg = cfg.teslimEposta ? "Son adım: PDF'i " + cfg.teslimEposta + " adresine gönderin." : "PDF'i indirin ve kulübe gönderin.";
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

  // Otomatik gönderim yoksa: telefonda PDF'i ekli olarak paylaş (Mail/Gmail seçilir),
  // ayrıca kulüp adresi dolu bir e-posta taslağı aç.
  function showSend(v, blob, fileName) {
    var file = new File([blob], fileName, { type: "application/pdf" });
    var subject = "Taahhütname - " + v.ad + " (" + v.no + ") - " + (v.etkinlik || "");
    var to = cfg.teslimEposta || "";
    var link = $("mailLink");
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      link.hidden = false;
      link.textContent = to ? "PDF'i e-postayla gönder" : "Gönder / Paylaş";
      link.href = "#";
      link.onclick = function (e) {
        e.preventDefault();
        // Web'den hem alıcısı dolu hem ekli e-posta açılamıyor (tarayıcı kısıtı).
        // Bu yüzden adresi panoya kopyalayıp PDF ekli paylaşım menüsünü açıyoruz.
        if (to && navigator.clipboard) navigator.clipboard.writeText(to).catch(function () {});
        navigator.share({ files: [file], title: subject, text: subject }).catch(function () {});
      };
      if (to) {
        $("mailNote").hidden = false;
        $("mailNote").innerHTML = "Düğmeye basınca kulübün adresi kopyalanır ve PDF ekli olarak açılır. " +
          "<b>Mail</b> veya <b>Gmail</b>'i seçin, <b>Alıcı</b> kutusuna dokunup <b>Yapıştır</b> deyin: <b></b>";
        $("mailNote").querySelectorAll("b")[4].textContent = to;
        $("copyTo").hidden = false;
      }
    } else if (to) {
      link.hidden = false;
      link.textContent = "E-posta taslağını aç";
      link.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent("Merhaba,\n\nİmzalı taahhütnamem ektedir.\n\n" + v.ad + " (" + v.no + ")");
      link.onclick = null;
      $("mailNote").hidden = false;
      $("mailNote").textContent = "Önce PDF'i indirin; e-posta açılınca indirdiğiniz PDF'i eke ekleyin.";
      $("copyTo").hidden = false;
    }
  }
  $("copyTo").addEventListener("click", function () {
    var to = cfg.teslimEposta;
    var done = function () { $("copyTo").textContent = "Adres kopyalandı ✓"; };
    if (navigator.clipboard) navigator.clipboard.writeText(to).then(done, done); else done();
  });
})();
