// =====================================================================
// AROMABAR — KAMPANYA / BEKLEME EKRANI AYARLARI
// PIN korumalı Yönetim Panelinden bekleme ekranı (90 sn) slaytları eklenir,
// düzenlenir, aktif/pasif yapılır ve silinir. Kayıtlar sunucuda saklanır,
// Google E-Tablodaki "KAMPANYALAR" sayfasına yazılır ve tablet önbelleğine
// (localStorage) alınarak bekleme ekranına anında yansıtılır.
// Ana betikteki (index.html) globalleri kullanır:
// adminSessionPin, escapeHtml, getSavedScriptUrl, showIdleSlide, idleSlideIndex.
// Yönetim Paneli her zaman Türkçedir; özel slayt metinleri yazıldığı haliyle gösterilir.
// =====================================================================

const CA_API = "/api/campaigns";
const CA_CACHE_KEY = "aromabar_idle_campaigns_v1";
const CA_POLL_MS = 30 * 60 * 1000;
const CA_BUILTINS = [
  { id: "1", badge: "Kampanya", title: "2. Ürüne <em>%50</em> İndirim" },
  { id: "2", badge: "Kampanya", title: "<em>3 Al</em> 2 Öde" },
  { id: "3", badge: "Parfüm Bar", title: "Muadil Koku Kataloğu" },
  { id: "4", badge: "Ev & Yaşam", title: "Evinize de <em>Aromabar</em>" }
];

let caSlides = [];        // özel slaytlar (eskiden yeniye)
let caBuiltinOff = [];    // kapatılan hazır slayt numaraları
let caSheetOn = null;     // sunucu/tablet Google E-Tablo adresi biliyor mu
let caEditingId = null;   // düzenlenen slayt (null = yeni slayt modu)
let caBusy = false;
let caLoading = null;
let caSignature = "";

try {
  const cached = JSON.parse(localStorage.getItem(CA_CACHE_KEY) || "null");
  if (cached && Array.isArray(cached.slides)) {
    caSlides = cached.slides;
    caBuiltinOff = Array.isArray(cached.builtinOff) ? cached.builtinOff.map(String) : [];
  }
} catch (_) {}

function caSaveCache() {
  try {
    localStorage.setItem(CA_CACHE_KEY, JSON.stringify({ slides: caSlides, builtinOff: caBuiltinOff, savedAt: Date.now() }));
  } catch (_) {}
}

// ---------- Yardımcılar ----------
// Başlıktaki *metin* kısmı altın renkle vurgulanır (HTML güvenli)
function caTitleHtml(title) {
  return escapeHtml(title || "").replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function caPlain(title) {
  return String(title || "").replace(/\*([^*]+)\*/g, "$1");
}

// Google Drive paylaşım bağlantısını doğrudan görsel adresine çevirir
function caImageSrc(url) {
  const u = String(url || "").trim();
  if (!u) return "";
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{10,})/);
  if (m) return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w1600";
  return u;
}

function caIsValidUrl(url) {
  if (!url) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch (_) {
    return false;
  }
}

function caHeaders(withAdmin) {
  const h = { "Content-Type": "application/json" };
  if (withAdmin) h["x-admin-pin"] = adminSessionPin;
  // Sunucuda E-Tablo adresi tanımlı değilse bu tablette kayıtlı Apps Script adresi kullanılır
  try {
    const url = typeof getSavedScriptUrl === "function" ? getSavedScriptUrl() : "";
    if (url) h["x-sheet-url"] = url;
  } catch (_) {}
  return h;
}

async function caApi(method, path, body) {
  const res = await fetch(path, {
    method,
    headers: caHeaders(method !== "GET"),
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store"
  });
  let data = null;
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) throw new Error((data && data.error) || "Sunucu hatası (" + res.status + ")");
  return data;
}

function caSheetNote(result, deleted) {
  if (result === "sent") {
    return { text: deleted ? "Google E-Tablodaki KAMPANYALAR sayfasından da silindi." : "Google E-Tablodaki KAMPANYALAR sayfasına da kaydedildi.", kind: "ok" };
  }
  if (result === "failed") return { text: "Google E-Tabloya yazılamadı; değişiklik uygulamada kaydedildi. \"E-Tabloyu Yeniden Eşitle\" ile tekrar deneyebilirsiniz.", kind: "warn" };
  if (result === "outdated") return { text: "Google E-Tablo kodu güncel değil; KAMPANYALAR sayfasına yazılamadı.", kind: "warn" };
  if (result === "off") return { text: "Google E-Tablo bağlantısı yok; değişiklik yalnızca uygulamada kaydedildi.", kind: "warn" };
  return null;
}

function caActiveCount() {
  return caSlides.filter(s => s.active).length + CA_BUILTINS.filter(b => !caBuiltinOff.includes(b.id)).length;
}

// ---------- Bekleme ekranı ----------
function caIdleSlideHtml(s) {
  const img = caImageSrc(s.imageUrl);
  return `
    <div class="idle-slide idle-slide-custom${img ? " has-img" : ""}" data-campaign="${escapeHtml(String(s.id))}" lang="tr" dir="auto">
      ${img ? `<img class="idle-slide-img" src="${escapeHtml(img)}" alt="" referrerpolicy="no-referrer" />` : ""}
      ${s.badge ? `<div class="idle-slide-tag">${escapeHtml(s.badge)}</div>` : ""}
      <div class="idle-slide-title">${caTitleHtml(s.title)}</div>
      ${s.subtitle ? `<div class="idle-slide-text">${escapeHtml(s.subtitle)}</div>` : ""}
    </div>`;
}

function renderIdleCampaigns(force) {
  const wrap = document.getElementById("idleSlides");
  if (!wrap) return;
  const active = caSlides.filter(s => s.active);
  const sig = JSON.stringify([active.map(s => [s.id, s.badge, s.title, s.subtitle, s.imageUrl]), caBuiltinOff]);
  if (!force && sig === caSignature) return;
  caSignature = sig;

  wrap.querySelectorAll(".idle-slide-custom").forEach(el => el.remove());
  // Eklenen slaytlar önce, ardından açık olan hazır slaytlar döner
  wrap.insertAdjacentHTML("afterbegin", active.map(caIdleSlideHtml).join(""));
  wrap.querySelectorAll(".idle-slide-custom img").forEach(img => {
    img.addEventListener("error", () => {
      const slide = img.closest(".idle-slide");
      img.remove();
      if (slide) slide.classList.remove("has-img");
    }, { once: true });
  });
  wrap.querySelectorAll(".idle-slide[data-builtin]").forEach(el => {
    el.classList.toggle("is-off", caBuiltinOff.includes(el.dataset.builtin));
  });

  const visible = wrap.querySelectorAll(".idle-slide:not(.is-off)").length;
  const dots = document.getElementById("idleDots");
  if (dots) dots.innerHTML = Array.from({ length: visible }, () => '<span class="idle-dot"></span>').join("");
  if (typeof showIdleSlide === "function") {
    const idx = typeof idleSlideIndex === "number" ? idleSlideIndex : 0;
    showIdleSlide(visible ? idx % visible : 0);
  }
}

// Sunucudan güncel listeyi al, önbelleğe yaz ve bekleme ekranını yenile
function loadCampaigns() {
  if (caLoading) return caLoading;
  caLoading = (async () => {
    try {
      const data = await caApi("GET", CA_API);
      if (!data || !Array.isArray(data.slides)) return;
      caSlides = data.slides;
      caBuiltinOff = Array.isArray(data.builtinOff) ? data.builtinOff.map(String) : [];
      if (typeof data.sheet === "boolean") caSheetOn = data.sheet;
      caSaveCache();
      renderIdleCampaigns();
      if (caAdminOpen()) renderCampaignAdmin();
    } catch (err) {
      // Bağlantı yoksa tablet önbelleğindeki slaytlarla devam edilir
      console.warn("Kampanya slaytları alınamadı:", err);
    } finally {
      caLoading = null;
    }
  })();
  return caLoading;
}

// ---------- Yönetim Paneli ----------
function caAdminOpen() {
  const panel = document.querySelector('[data-admin-panel="campaigns"]');
  const modal = document.getElementById("adminModal");
  return !!(panel && !panel.hidden && modal && modal.classList.contains("open"));
}

function setCaMsg(text, kind) {
  const el = document.getElementById("caFormMsg");
  if (!el) return;
  el.textContent = text || "";
  el.className = "cp-form-msg" + (kind ? " " + kind : "");
}

function caFormValues() {
  return {
    badge: document.getElementById("caBadge").value.trim(),
    title: document.getElementById("caTitle").value.trim(),
    subtitle: document.getElementById("caSubtitle").value.trim(),
    imageUrl: document.getElementById("caImage").value.trim()
  };
}

function renderCaPreview() {
  const box = document.getElementById("caPreview");
  if (!box) return;
  const v = caFormValues();
  document.querySelectorAll("#caBadgePicks [data-ca-badge]").forEach(b => {
    b.classList.toggle("active", b.dataset.caBadge === v.badge);
  });
  if (!v.badge && !v.title && !v.subtitle && !v.imageUrl) {
    box.innerHTML = `<div class="ca-preview-empty">Alanları doldurdukça slayt burada görünür.</div>`;
    return;
  }
  const img = caIsValidUrl(v.imageUrl) ? caImageSrc(v.imageUrl) : "";
  box.innerHTML = `
    ${img ? `<img src="${escapeHtml(img)}" alt="" referrerpolicy="no-referrer" />` : ""}
    ${v.badge ? `<div class="ca-preview-tag">${escapeHtml(v.badge)}</div>` : ""}
    <div class="ca-preview-title">${v.title ? caTitleHtml(v.title) : "Ana Başlık"}</div>
    ${v.subtitle ? `<div class="ca-preview-text">${escapeHtml(v.subtitle)}</div>` : ""}`;
  const imgEl = box.querySelector("img");
  if (imgEl) {
    imgEl.addEventListener("error", () => {
      imgEl.outerHTML = `<div class="ca-preview-imgerr">Görsel yüklenemedi — bağlantıyı kontrol edin</div>`;
    }, { once: true });
  }
}

function setCaFormMode(editing) {
  document.getElementById("caFormSection").classList.toggle("editing", editing);
  document.getElementById("caFormTitle").textContent = editing ? "Slaytı Düzenle" : "Yeni Slayt Ekle";
  document.getElementById("caSubmitBtn").textContent = editing ? "Değişiklikleri Kaydet" : "Slaytı Ekle";
  document.getElementById("caCancelBtn").hidden = !editing;
}

function clearCaForm() {
  ["caBadge", "caTitle", "caSubtitle", "caImage"].forEach(id => {
    const el = document.getElementById(id);
    el.value = "";
    el.classList.remove("error");
  });
  renderCaPreview();
}

function exitCaEdit() {
  caEditingId = null;
  clearCaForm();
  setCaFormMode(false);
  renderCampaignAdmin();
}

function startCaEdit(id) {
  const s = caSlides.find(x => String(x.id) === String(id));
  if (!s) return;
  caEditingId = s.id;
  document.getElementById("caBadge").value = s.badge || "";
  document.getElementById("caTitle").value = s.title || "";
  document.getElementById("caSubtitle").value = s.subtitle || "";
  document.getElementById("caImage").value = s.imageUrl || "";
  ["caTitle", "caImage"].forEach(i => document.getElementById(i).classList.remove("error"));
  setCaFormMode(true);
  setCaMsg("", "");
  renderCaPreview();
  renderCampaignAdmin();
  document.getElementById("caFormSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function caApplyItem(item) {
  const idx = caSlides.findIndex(x => String(x.id) === String(item.id));
  if (idx >= 0) caSlides[idx] = item;
  else caSlides.push(item);
  caSaveCache();
  renderIdleCampaigns();
}

async function submitCaForm(e) {
  e.preventDefault();
  if (caBusy) return;
  const v = caFormValues();
  const titleEl = document.getElementById("caTitle");
  const imageEl = document.getElementById("caImage");
  if (!v.title) {
    titleEl.classList.add("error");
    titleEl.focus();
    setCaMsg("Ana Başlık zorunludur.", "err");
    return;
  }
  if (!caIsValidUrl(v.imageUrl)) {
    imageEl.classList.add("error");
    imageEl.focus();
    setCaMsg("Görsel bağlantısı http:// veya https:// ile başlamalıdır.", "err");
    return;
  }
  const editId = caEditingId;
  const btn = document.getElementById("caSubmitBtn");
  const cancelBtn = document.getElementById("caCancelBtn");
  caBusy = true;
  btn.disabled = true;
  cancelBtn.disabled = true;
  btn.textContent = "Kaydediliyor…";
  setCaMsg("", "");
  try {
    const data = editId !== null
      ? await caApi("PUT", CA_API + "/" + editId, v)
      : await caApi("POST", CA_API, v);
    caApplyItem(data.item);
    if (typeof data.sheet === "string" && data.sheet !== "off") caSheetOn = true;
    const note = caSheetNote(data.sheet);
    const head = editId !== null
      ? `"${caPlain(data.item.title)}" güncellendi.`
      : `"${caPlain(data.item.title)}" bekleme ekranına eklendi.`;
    if (editId !== null) {
      caEditingId = null;
      setCaFormMode(false);
    }
    clearCaForm();
    renderCampaignAdmin();
    setCaMsg(head + (note ? " " + note.text : ""), note && note.kind === "warn" ? "warn" : "ok");
  } catch (err) {
    setCaMsg("Kaydedilemedi: " + err.message, "err");
  } finally {
    caBusy = false;
    btn.disabled = false;
    cancelBtn.disabled = false;
    btn.textContent = caEditingId !== null ? "Değişiklikleri Kaydet" : "Slaytı Ekle";
  }
}

async function toggleCaSlide(btn) {
  const s = caSlides.find(x => String(x.id) === String(btn.dataset.caToggle));
  if (!s) return;
  btn.disabled = true;
  try {
    const data = await caApi("PATCH", CA_API + "/" + s.id, { active: !s.active });
    caApplyItem(data.item);
    renderCampaignAdmin();
    const note = caSheetNote(data.sheet);
    setCaMsg(`"${caPlain(data.item.title)}" ${data.item.active ? "aktif yapıldı" : "pasif yapıldı"}.` + (note ? " " + note.text : ""),
      note && note.kind === "warn" ? "warn" : "ok");
  } catch (err) {
    btn.disabled = false;
    setCaMsg("Durum değiştirilemedi: " + err.message, "err");
  }
}

const caPendingDeletes = new Map();
async function deleteCaSlide(btn) {
  const id = btn.dataset.caDel;
  if (!caPendingDeletes.has(id)) {
    btn.classList.add("confirm");
    btn.textContent = "Emin misiniz? Tekrar dokunun";
    caPendingDeletes.set(id, setTimeout(() => {
      caPendingDeletes.delete(id);
      btn.classList.remove("confirm");
      btn.textContent = "Sil";
    }, 3500));
    return;
  }
  clearTimeout(caPendingDeletes.get(id));
  caPendingDeletes.delete(id);
  btn.disabled = true;
  btn.textContent = "Siliniyor…";
  try {
    const s = caSlides.find(x => String(x.id) === String(id));
    const data = await caApi("DELETE", CA_API + "/" + id);
    caSlides = caSlides.filter(x => String(x.id) !== String(id));
    caSaveCache();
    renderIdleCampaigns();
    if (String(caEditingId) === String(id)) {
      caEditingId = null;
      clearCaForm();
      setCaFormMode(false);
    }
    renderCampaignAdmin();
    const note = caSheetNote(data && data.sheet, true);
    setCaMsg(`"${caPlain(s ? s.title : "")}" silindi.` + (note ? " " + note.text : ""), note && note.kind === "warn" ? "warn" : "ok");
  } catch (err) {
    btn.disabled = false;
    btn.classList.remove("confirm");
    btn.textContent = "Sil";
    setCaMsg("Silinemedi: " + err.message, "err");
  }
}

async function toggleCaBuiltin(btn) {
  const id = btn.dataset.caBuiltin;
  const next = caBuiltinOff.includes(id) ? caBuiltinOff.filter(x => x !== id) : [...caBuiltinOff, id];
  btn.disabled = true;
  try {
    const data = await caApi("PUT", CA_API + "/builtin", { off: next });
    caBuiltinOff = Array.isArray(data.builtinOff) ? data.builtinOff.map(String) : next;
    caSaveCache();
    renderIdleCampaigns();
    renderCampaignAdmin();
  } catch (err) {
    btn.disabled = false;
    setCaMsg("Hazır slayt güncellenemedi: " + err.message, "err");
  }
}

async function syncCaSheet(btn) {
  btn.disabled = true;
  const prev = btn.textContent;
  btn.textContent = "Eşitleniyor…";
  try {
    const data = await caApi("POST", CA_API + "/sync");
    const note = caSheetNote(data && data.sheet);
    if (data && data.sheet === "sent") {
      caSheetOn = true;
      setCaMsg(`KAMPANYALAR sayfası ${caSlides.length} slaytla yeniden eşitlendi.`, "ok");
    } else {
      setCaMsg(note ? note.text : "E-Tablo eşitlenemedi.", "warn");
    }
  } catch (err) {
    setCaMsg("E-Tablo eşitlenemedi: " + err.message, "err");
  } finally {
    btn.disabled = false;
    btn.textContent = prev;
    renderCaSheetStatus();
  }
}

function renderCaSheetStatus() {
  const el = document.getElementById("caSheetStatus");
  const btn = document.getElementById("caSyncBtn");
  if (!el || !btn) return;
  if (caSheetOn === null) {
    el.hidden = true;
    btn.hidden = true;
    return;
  }
  el.hidden = false;
  el.classList.toggle("on", caSheetOn);
  el.textContent = caSheetOn ? "Google E-Tablo bağlı · KAMPANYALAR sayfası" : "Google E-Tablo bağlantısı yok";
  btn.hidden = !caSheetOn;
}

function caRowHtml(s) {
  const img = caImageSrc(s.imageUrl);
  const editing = String(s.id) === String(caEditingId);
  return `
    <div class="cp-admin-row${editing ? " editing" : ""}${s.active ? "" : " ca-off"}">
      ${img
        ? `<img class="ca-thumb" src="${escapeHtml(img)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`
        : `<div class="ca-thumb">${escapeHtml(s.badge || "AROMABAR")}</div>`}
      <div class="cp-admin-info">
        <strong class="ca-row-title">${s.badge ? `<span class="ca-row-badge">${escapeHtml(s.badge)}</span>` : ""}${caTitleHtml(s.title)}</strong>
        <span>${escapeHtml(s.subtitle || "—")}</span>
      </div>
      <span class="ca-state${s.active ? "" : " off"}">${s.active ? "Aktif" : "Pasif"}</span>
      <div class="cp-admin-actions">
        <button type="button" class="cp-edit-btn${editing ? " active" : ""}" data-ca-edit="${escapeHtml(String(s.id))}">${editing ? "Düzenleniyor" : "Düzenle"}</button>
        <button type="button" class="ca-toggle-btn${s.active ? "" : " make-active"}" data-ca-toggle="${escapeHtml(String(s.id))}">${s.active ? "Pasif Yap" : "Aktif Yap"}</button>
        <button type="button" class="cp-del-btn" data-ca-del="${escapeHtml(String(s.id))}">Sil</button>
      </div>
    </div>`;
}

function renderCampaignAdmin() {
  const list = document.getElementById("caList");
  if (!list) return;
  // Silme onayı bekleyen butonlar yeniden çizimde sıfırlanır
  caPendingDeletes.forEach(t => clearTimeout(t));
  caPendingDeletes.clear();

  list.innerHTML = `<div class="cp-admin-list">${caSlides.length === 0
    ? `<div class="cp-admin-empty">Henüz slayt eklenmedi. Yukarıdaki formdan ilk kampanya slaytınızı ekleyin.</div>`
    : caSlides.map(caRowHtml).join("")}</div>`;
  list.querySelectorAll("img.ca-thumb").forEach(img => {
    img.addEventListener("error", () => {
      const div = document.createElement("div");
      div.className = "ca-thumb";
      div.textContent = "Görsel yok";
      img.replaceWith(div);
    }, { once: true });
  });

  const builtin = document.getElementById("caBuiltinList");
  builtin.innerHTML = `<div class="cp-admin-list">${CA_BUILTINS.map(b => {
    const on = !caBuiltinOff.includes(b.id);
    return `
      <div class="cp-admin-row${on ? "" : " ca-off"}">
        <div class="ca-thumb">${escapeHtml(b.badge)}</div>
        <div class="cp-admin-info">
          <strong class="ca-row-title"><span class="ca-row-badge">${escapeHtml(b.badge)}</span>${b.title}</strong>
          <span>Hazır slayt · TR / EN / AR / FA / RU</span>
        </div>
        <span class="ca-state${on ? "" : " off"}">${on ? "Aktif" : "Pasif"}</span>
        <div class="cp-admin-actions">
          <button type="button" class="ca-toggle-btn${on ? "" : " make-active"}" data-ca-builtin="${b.id}">${on ? "Pasif Yap" : "Aktif Yap"}</button>
        </div>
      </div>`;
  }).join("")}</div>`;

  const active = caActiveCount();
  document.getElementById("caSummary").textContent = active === 0
    ? "Bekleme ekranında aktif slayt yok"
    : `Bekleme ekranında ${active} slayt dönüyor`;
  renderCaSheetStatus();
}

function openCampaignAdminTab() {
  renderCampaignAdmin();
  renderCaPreview();
  loadCampaigns();
}

document.addEventListener("DOMContentLoaded", () => {
  // Önbellekteki slaytlarla bekleme ekranını hemen hazırla, ardından sunucudan eşitle
  renderIdleCampaigns(true);
  loadCampaigns();
  setInterval(() => {
    if (!document.hidden) loadCampaigns();
  }, CA_POLL_MS);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) loadCampaigns();
  });

  const form = document.getElementById("caForm");
  if (!form) return;
  form.addEventListener("submit", submitCaForm);
  ["caBadge", "caTitle", "caSubtitle", "caImage"].forEach(id => {
    document.getElementById(id).addEventListener("input", e => {
      e.target.classList.remove("error");
      renderCaPreview();
    });
  });
  document.getElementById("caBadgePicks").addEventListener("click", e => {
    const b = e.target.closest("[data-ca-badge]");
    if (!b) return;
    document.getElementById("caBadge").value = b.dataset.caBadge;
    renderCaPreview();
  });
  document.getElementById("caCancelBtn").addEventListener("click", () => {
    exitCaEdit();
    setCaMsg("", "");
  });
  document.getElementById("caList").addEventListener("click", e => {
    const edit = e.target.closest("[data-ca-edit]");
    if (edit) { startCaEdit(edit.dataset.caEdit); return; }
    const tog = e.target.closest("[data-ca-toggle]");
    if (tog) { toggleCaSlide(tog); return; }
    const del = e.target.closest("[data-ca-del]");
    if (del) deleteCaSlide(del);
  });
  document.getElementById("caBuiltinList").addEventListener("click", e => {
    const b = e.target.closest("[data-ca-builtin]");
    if (b) toggleCaBuiltin(b);
  });
  document.getElementById("caSyncBtn").addEventListener("click", e => syncCaSheet(e.currentTarget));

  // Panel kapanınca düzenleme modu ve form temizlenir
  const adminModal = document.getElementById("adminModal");
  new MutationObserver(() => {
    if (adminModal.classList.contains("open")) return;
    if (caEditingId !== null) {
      caEditingId = null;
      setCaFormMode(false);
    }
    clearCaForm();
    setCaMsg("", "");
  }).observe(adminModal, { attributes: true, attributeFilter: ["class"] });
});
