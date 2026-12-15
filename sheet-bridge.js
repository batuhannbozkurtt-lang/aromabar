/**
 * AROMABAR — Netlify yerine Google E-Tablo köprüsü.
 * Uygulamadaki tüm "/api/..." çağrılarını Apps Script Web App adresine yönlendirir;
 * uygulamanın diğer dosyalarında değişiklik gerekmez.
 *
 * TEK AYAR: aşağıdaki adresi Apps Script "Web uygulaması URL'si" ile değiştirin.
 */
(function () {
  var API_URL = "https://script.google.com/macros/s/AKfycbyxtsoZZKFYFkTS4yr_zbSwhJE_aJ5I1ubb8O-NYQlJs4Tu8pb4SPeeWAViebNg_VPPuA/exec";

  var ready = /^https:\/\/script\.google\.com\/macros\//.test(API_URL);
  if (!ready) console.warn("[AROMABAR] sheet-bridge.js içindeki API_URL henüz ayarlanmadı.");

  // Katalog senkronu ve stok güncellemesi de aynı adresi kullanır
  try { if (ready) localStorage.setItem("aromabar_apps_script_url_v3", API_URL); } catch (_) {}

  var origFetch = window.fetch.bind(window);
  var json = function (data, status) {
    return new Response(status === 204 ? null : JSON.stringify(data), {
      status: status,
      headers: { "Content-Type": "application/json" }
    });
  };

  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (url.indexOf("/api/") !== 0) return origFetch(input, init);
    init = init || {};

    // Katalog PDF'i artık depodaki statik dosyadan okunur (public/aromabar-katalog.pdf)
    if (url.indexOf("/api/catalog-pdf") === 0) {
      if ((init.method || "GET") === "GET") return Promise.resolve(json({ available: false }, 200));
      return Promise.resolve(json({ error: "PDF yükleme kapalı. Dosyayı public/aromabar-katalog.pdf olarak depoya ekleyin." }, 501));
    }
    if (!ready) return Promise.resolve(json({ error: "Google E-Tablo adresi ayarlanmamış (sheet-bridge.js)" }, 503));

    var auth = "", admin = "", h = init.headers || {};
    Object.keys(h).forEach(function (k) {
      var lk = k.toLowerCase();
      if (lk === "authorization") auth = h[k];
      if (lk === "x-admin-pin") admin = h[k];
    });
    var body = null;
    if (init.body) { try { body = JSON.parse(init.body); } catch (_) {} }

    return origFetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // ön kontrol (CORS preflight) olmasın
      body: JSON.stringify({ m: (init.method || "GET").toUpperCase(), p: url, a: auth, x: admin, b: body }),
      redirect: "follow"
    }).then(function (r) { return r.json(); })
      .then(function (r) { return json(r.d, r.s || 200); })
      .catch(function () { return json({ error: "Google E-Tablo sunucusuna ulaşılamadı" }, 502); });
  };
})();
