// =====================================================================
// AROMABAR — EKSİKLER (Eksik Ürün Listesi)
// Stand çalışanları Patron PIN'i olmadan eksik ürün yazar ve tedarik
// edilince "Tamamlandı" olarak işaretler. Ana Menüdeki rozet bekleyen
// toplam eksik sayısını gösterir.
// Ana betikteki (index.html) ve staff-sales.js'deki globalleri kullanır:
// t, I18N, catalog, categoryProducts, PRODUCT_CATEGORIES, catText,
// escapeHtml, showView, currentView, activeBranch, staffSession, staffEmployees,
// staffApi, staffTime, confirmTap, showStaffToast, shortStaffName.
// =====================================================================

const SHORT_API = "/api/shortages";
const SHORT_COUNT_CACHE_KEY = "aromabar_shortage_count_v1";
const SHORT_POLL_MS = 15 * 60 * 1000;
// Eksik bildirim formundaki 7 ürün kategorisi (kayıtta id saklanır)
const SHORT_CATEGORIES = [
  { id: "parfum", key: "shortCatPerfume" },
  { id: "cubuklu", key: "shortCatReed" },
  { id: "su-bazli", key: "shortCatWater" },
  { id: "kartus", key: "shortCatRefill" },
  { id: "nebu", key: "shortCatNebu" },
  { id: "cihaz", key: "shortCatDevice" },
  { id: "diger", key: "shortCatOther" }
];
const SHORT_LEVELS = [
  { id: "azaldi", key: "shortLevelLow" },
  { id: "bitti", key: "shortLevelOut" }
];
const SHORT_SUGGEST_MAX = 8;

const SHORT_I18N = {
  tr: {
    shortFormHint: "Tüm ürünler için eksik bildirebilirsiniz",
    shortCatReed: "Çubuklu Oda Kokuları",
    shortCatWater: "Su Bazlı Kokular",
    shortCatRefill: "Çubuklu Oda Kokusu Kartuşları",
    shortCatNebu: "Nebu Esanslar",
    shortCatDevice: "Cihazlar",
    shortLevelLabel: "Eksik Durumu",
    shortLevelLow: "Azaldı",
    shortLevelOut: "Tamamen Bitti",
    shortPerfumePh: "Parfüm kodu yazın, örn: M8",
    shortPerfumeHint: "{n} parfümden öneri çıkar. Listede olmayan bir ad da yazabilirsiniz.",
    shortFreeHint: "Ürün adını serbestçe yazın.",
    shortNoMatch: "Eşleşen parfüm yok — yazdığınız ad olduğu gibi kaydedilir.",
    shortNeedBranch: "Lütfen şube seçin (Anpa veya Migros).",
    shortNeedCategory: "Lütfen ürün kategorisini seçin.",
    shortNeedLevel: "Lütfen eksik durumunu seçin: Azaldı veya Tamamen Bitti.",
    shortNeedBy: "Lütfen bildiren personeli seçin.",
    shortByShift: "Aktif vardiya",
    shortByChange: "Değiştir",
    shortTitle: "EKSİKLER",
    shortHomeSub: "Eksik ürün yaz",
    shortHomeAria: "EKSİKLER ({n} bekleyen)",
    shortHeroSub: "Biten veya azalan ürünleri bildirin; ürün gelince \"Tedarik Edildi ✓\" ile listeden kaldırın.",
    shortHeroCount: "{n} bekleyen eksik",
    shortHeroNone: "Bekleyen eksik yok",
    shortAddTitle: "Yeni Eksik Bildir",
    shortProductLabel: "Ürün Kodu / Adı",
    shortProductPh: "Ürün adını yazın",
    shortCategoryLabel: "Ürün Kategorisi",
    shortCatPerfume: "Parfümler",
    shortCatOther: "Boş Şişe / Ambalaj / Diğer",
    shortBranchLabel: "Şube Seçimi",
    shortNoteLabel: "Açıklama / Miktar Notu (isteğe bağlı)",
    shortNotePh: "örn: Son 2 adet kaldı · 50 ml şişe bitti",
    shortByLabel: "Bildiren Personel",
    shortSubmit: "+ Eksik Listesine Ekle",
    shortSaving: "Kaydediliyor…",
    shortAdded: "Eksik listeye eklendi: {name}",
    shortNeedName: "Lütfen ürün kodunu veya adını yazın.",
    shortTabOpen: "Bekleyen ({n})",
    shortTabDone: "Tedarik Edilenler",
    shortFilterAll: "Tümü",
    shortEmptyOpen: "Bekleyen eksik yok. Biten bir ürün olduğunda yukarıdaki formdan bildirin.",
    shortEmptyDone: "Henüz tedarik edilen eksik yok.",
    shortLoading: "Eksik listesi yükleniyor…",
    shortLoadError: "Eksik listesi yüklenemedi. İnternet bağlantısını kontrol edin.",
    shortRetry: "Tekrar Dene",
    shortDoneBtn: "Tedarik Edildi ✓",
    shortReopenBtn: "↺ Geri Al",
    shortDeleteBtn: "Sil",
    shortDeleteConfirm: "Silinsin mi?",
    shortMarkedDone: "Tedarik edildi, listeden kaldırıldı: {name}",
    shortReopened: "Bekleyenlere geri alındı: {name}",
    shortDeleted: "Kayıt silindi.",
    shortBy: "Bildiren: {name}",
    shortDoneBy: "Tedarik eden: {name}",
    shortDoneAt: "Tedarik edildi {time}",
    shortQty: "× {n}",
    shortFilterBranch: "Şube",
    shortFilterCat: "Kategori",
    shortColBranch: "Şube",
    shortColCat: "Kategori",
    shortColProduct: "Ürün Kodu / Adı",
    shortColLevel: "Durum",
    shortColNote: "Not",
    shortColBy: "Bildiren",
    shortColWhen: "Tarih / Saat",
    shortLevelOutShort: "Bitti",
    shortSheetOn: "Google E-Tablo bağlı · EKSIKLER sayfası",
    shortSheetOff: "Google E-Tablo bağlantısı yok",
    shortSheetSent: "Google E-Tabloya da gönderildi.",
    shortSheetFailed: "Google E-Tabloya gönderilemedi; kayıt listede duruyor.",
    shortSheetOutdated: "Google E-Tablo kodu güncel değil; EKSIKLER sayfasına yazılamadı."
  },
  en: {
    shortFormHint: "You can report a shortage for any product",
    shortCatReed: "Reed Diffusers",
    shortCatWater: "Water-Based Scents",
    shortCatRefill: "Reed Diffuser Refills",
    shortCatNebu: "Nebu Essences",
    shortCatDevice: "Devices",
    shortLevelLabel: "Shortage Status",
    shortLevelLow: "Running Low",
    shortLevelOut: "Completely Out",
    shortPerfumePh: "Type a perfume code, e.g. M8",
    shortPerfumeHint: "Suggestions from {n} perfumes. You can also type a name that is not on the list.",
    shortFreeHint: "Type the product name freely.",
    shortNoMatch: "No matching perfume — the name will be saved as typed.",
    shortNeedBranch: "Please choose a branch (Anpa or Migros).",
    shortNeedCategory: "Please choose the product category.",
    shortNeedLevel: "Please choose the status: Running Low or Completely Out.",
    shortNeedBy: "Please choose who is reporting.",
    shortByShift: "Active shift",
    shortByChange: "Change",
    shortTitle: "SHORTAGES",
    shortHomeSub: "Report a missing item",
    shortHomeAria: "SHORTAGES ({n} pending)",
    shortHeroSub: "Report items that have run out or are running low; tap \"Supplied ✓\" to clear them once restocked.",
    shortHeroCount: "{n} pending",
    shortHeroNone: "No pending shortages",
    shortAddTitle: "Report New Shortage",
    shortProductLabel: "Product Code / Name",
    shortProductPh: "Type the product name",
    shortCategoryLabel: "Product Category",
    shortCatPerfume: "Perfumes",
    shortCatOther: "Empty Bottle / Packaging / Other",
    shortBranchLabel: "Branch",
    shortNoteLabel: "Description / Quantity Note (optional)",
    shortNotePh: "e.g. Only 2 left · 50 ml bottles ran out",
    shortByLabel: "Reported By",
    shortSubmit: "+ Add to Shortage List",
    shortSaving: "Saving…",
    shortAdded: "Added to the list: {name}",
    shortNeedName: "Please enter the product code or name.",
    shortTabOpen: "Pending ({n})",
    shortTabDone: "Supplied",
    shortFilterAll: "All",
    shortEmptyOpen: "No pending shortages. Report one with the form above when an item runs out.",
    shortEmptyDone: "No supplied shortages yet.",
    shortLoading: "Loading shortage list…",
    shortLoadError: "Could not load the shortage list. Check the internet connection.",
    shortRetry: "Try Again",
    shortDoneBtn: "Supplied ✓",
    shortReopenBtn: "↺ Undo",
    shortDeleteBtn: "Delete",
    shortDeleteConfirm: "Delete?",
    shortMarkedDone: "Supplied and removed from the list: {name}",
    shortReopened: "Moved back to pending: {name}",
    shortDeleted: "Entry deleted.",
    shortBy: "Reported by: {name}",
    shortDoneBy: "Supplied by: {name}",
    shortDoneAt: "Supplied {time}",
    shortQty: "× {n}",
    shortFilterBranch: "Branch",
    shortFilterCat: "Category",
    shortColBranch: "Branch",
    shortColCat: "Category",
    shortColProduct: "Product Code / Name",
    shortColLevel: "Status",
    shortColNote: "Note",
    shortColBy: "Reported By",
    shortColWhen: "Date / Time",
    shortLevelOutShort: "Out",
    shortSheetOn: "Google Sheet connected · EKSIKLER tab",
    shortSheetOff: "No Google Sheet connection",
    shortSheetSent: "Also sent to the Google Sheet.",
    shortSheetFailed: "Could not send to the Google Sheet; the entry is still on the list.",
    shortSheetOutdated: "The Google Sheet script is out of date; could not write to the EKSIKLER tab."
  },
  ar: {
    shortFormHint: "يمكنك الإبلاغ عن نقص لأي منتج",
    shortCatReed: "معطرات الأعواد",
    shortCatWater: "معطرات مائية",
    shortCatRefill: "عبوات إعادة تعبئة معطرات الأعواد",
    shortCatNebu: "زيوت Nebu العطرية",
    shortCatDevice: "الأجهزة",
    shortLevelLabel: "حالة النقص",
    shortLevelLow: "أوشك على النفاد",
    shortLevelOut: "نفد تماماً",
    shortPerfumePh: "اكتب رمز العطر، مثال: M8",
    shortPerfumeHint: "اقتراحات من {n} عطراً. يمكنك أيضاً كتابة اسم غير موجود في القائمة.",
    shortFreeHint: "اكتب اسم المنتج بحرية.",
    shortNoMatch: "لا يوجد عطر مطابق — سيُحفظ الاسم كما كتبته.",
    shortNeedBranch: "يرجى اختيار الفرع (Anpa أو Migros).",
    shortNeedCategory: "يرجى اختيار فئة المنتج.",
    shortNeedLevel: "يرجى اختيار الحالة: أوشك على النفاد أو نفد تماماً.",
    shortNeedBy: "يرجى اختيار الموظف المُبلِّغ.",
    shortByShift: "الوردية النشطة",
    shortByChange: "تغيير",
    shortTitle: "النواقص",
    shortHomeSub: "سجّل منتجاً ناقصاً",
    shortHomeAria: "النواقص ({n} قيد الانتظار)",
    shortHeroSub: "أبلغ عن المنتجات التي نفدت أو أوشكت على النفاد، ثم اضغط \"تم التوريد ✓\" لإزالتها بعد توفيرها.",
    shortHeroCount: "{n} قيد الانتظار",
    shortHeroNone: "لا توجد نواقص قيد الانتظار",
    shortAddTitle: "الإبلاغ عن نقص جديد",
    shortProductLabel: "رمز / اسم المنتج",
    shortProductPh: "اكتب اسم المنتج",
    shortCategoryLabel: "فئة المنتج",
    shortCatPerfume: "العطور",
    shortCatOther: "عبوات فارغة / تغليف / أخرى",
    shortBranchLabel: "الفرع",
    shortNoteLabel: "وصف / ملاحظة الكمية (اختياري)",
    shortNotePh: "مثال: بقيت قطعتان فقط · نفدت عبوات 50 مل",
    shortByLabel: "الموظف المُبلِّغ",
    shortSubmit: "+ أضف إلى قائمة النواقص",
    shortSaving: "جارٍ الحفظ…",
    shortAdded: "تمت الإضافة إلى القائمة: {name}",
    shortNeedName: "يرجى كتابة رمز المنتج أو اسمه.",
    shortTabOpen: "قيد الانتظار ({n})",
    shortTabDone: "تم توريدها",
    shortFilterAll: "الكل",
    shortEmptyOpen: "لا توجد نواقص قيد الانتظار. أبلغ عن المنتج من النموذج أعلاه عند نفاده.",
    shortEmptyDone: "لا توجد نواقص تم توريدها بعد.",
    shortLoading: "جارٍ تحميل قائمة النواقص…",
    shortLoadError: "تعذّر تحميل قائمة النواقص. تحقّق من الاتصال بالإنترنت.",
    shortRetry: "إعادة المحاولة",
    shortDoneBtn: "تم التوريد ✓",
    shortReopenBtn: "↺ تراجع",
    shortDeleteBtn: "حذف",
    shortDeleteConfirm: "تأكيد الحذف؟",
    shortMarkedDone: "تم التوريد وأُزيل من القائمة: {name}",
    shortReopened: "أُعيد إلى قيد الانتظار: {name}",
    shortDeleted: "تم حذف السجل.",
    shortBy: "أبلغ عنه: {name}",
    shortDoneBy: "ورّده: {name}",
    shortDoneAt: "تم التوريد {time}",
    shortQty: "× {n}",
    shortFilterBranch: "الفرع",
    shortFilterCat: "الفئة",
    shortColBranch: "الفرع",
    shortColCat: "الفئة",
    shortColProduct: "رمز / اسم المنتج",
    shortColLevel: "الحالة",
    shortColNote: "ملاحظة",
    shortColBy: "المُبلِّغ",
    shortColWhen: "التاريخ / الوقت",
    shortLevelOutShort: "نفد",
    shortSheetOn: "جدول Google متصل · ورقة EKSIKLER",
    shortSheetOff: "لا يوجد اتصال بجدول Google",
    shortSheetSent: "أُرسل أيضاً إلى جدول Google.",
    shortSheetFailed: "تعذّر الإرسال إلى جدول Google؛ السجل لا يزال في القائمة.",
    shortSheetOutdated: "كود جدول Google غير محدَّث؛ تعذّرت الكتابة في ورقة EKSIKLER."
  },
  // Eksikler sayfası her zaman Türkçedir (tTr); Farsça ve Rusça yalnızca
  // Ana Menüdeki EKSİKLER butonu için.
  fa: {
    shortTitle: "کمبودها",
    shortHomeSub: "ثبت کالای کم یا تمام\u200cشده",
    shortHomeAria: "کمبودها ({n} در انتظار)"
  },
  ru: {
    shortTitle: "НЕХВАТКА",
    shortHomeSub: "Отметить недостающий товар",
    shortHomeAria: "НЕХВАТКА (ожидают: {n})"
  }
};
Object.keys(SHORT_I18N).forEach(lang => Object.assign(I18N[lang], SHORT_I18N[lang]));

// ---------- Durum ----------
let shortOpen = [];
let shortDone = [];
let shortState = "idle"; // idle | loading | ok | error
let shortOpenCount = (() => {
  try {
    const n = Number(localStorage.getItem(SHORT_COUNT_CACHE_KEY));
    return Number.isFinite(n) && n >= 0 ? n : 0;
  } catch (_) { return 0; }
})();
let shortTab = "open";
let shortBranchFilter = "ALL";
let shortCatFilter = "ALL";
let shortSheetOn = null; // Google E-Tablo bağlantısı var mı (sunucu bildirir)
let shortDraft = null;
let shortSaving = false;
let shortIdleSkips = 0;
let shortSuggestItems = [];
let shortSuggestIndex = -1;

function shortShiftName() {
  return (typeof staffSession !== "undefined" && staffSession && staffSession.employee && staffSession.employee.name) || "";
}
function shortShiftBranch() {
  const b = typeof staffSession !== "undefined" && staffSession && staffSession.shift && staffSession.shift.branch;
  return ["ANPA", "MIGROS"].includes(b) ? b : "";
}
// Üst menüdeki şube seçimi (Tümü değilse) önceliklidir, yoksa aktif vardiyanın şubesi
function shortTopBranch() {
  return typeof activeBranch !== "undefined" && ["ANPA", "MIGROS"].includes(activeBranch) ? activeBranch : "";
}

function newShortDraft() {
  return {
    category: "",
    level: "",
    branch: shortTopBranch() || shortShiftBranch(),
    by: shortShiftName(),
    byManual: false
  };
}

// Sayfa her açıldığında şube ve bildiren kişi güncel bilgilerle eşitlenir
function syncShortDraftAuto() {
  const d = shortDraft || (shortDraft = newShortDraft());
  const top = shortTopBranch();
  if (top) d.branch = top;
  else if (!d.branch) d.branch = shortShiftBranch();
  const shiftName = shortShiftName();
  if (shiftName && !d.byManual) d.by = shiftName;
  if (!shiftName && !d.byManual) d.by = "";
}

// Vardiya başlatılır/bitirilirse bildiren kişi otomatik güncellenir
function onShortStaffSessionChange() {
  if (!shortDraft) return;
  shortDraft.byManual = false;
  syncShortDraftAuto();
  if (currentView === "shortages") renderShortForm();
}

// ---------- Yardımcılar ----------
function shortCategoryLabel(id) {
  if (!id) return "";
  if (id === "malzeme") return tTr("shortCatOther"); // eski kayıtlar
  const c = SHORT_CATEGORIES.find(x => x.id === id);
  if (c) return tTr(c.key);
  if (PRODUCT_CATEGORIES.some(c => c.id === id)) return catTextTr(id, "label");
  return id;
}
function shortLevelLabel(id) {
  const l = SHORT_LEVELS.find(x => x.id === id);
  return l ? tTr(l.key) : "";
}
function shortBranchLabel(id) {
  return id === "ANPA" ? "Anpa" : id === "MIGROS" ? "Migros" : "";
}
function shortWhen(iso) {
  return staffTime(iso, true);
}
function setShortCount(n) {
  shortOpenCount = Math.max(0, Number(n) || 0);
  try { localStorage.setItem(SHORT_COUNT_CACHE_KEY, String(shortOpenCount)); } catch (_) {}
  updateShortBadge();
}
function updateShortBadge() {
  const badge = document.getElementById("homeShortagesBadge");
  const btn = document.getElementById("homeShortagesBtn");
  if (!badge || !btn) return;
  badge.textContent = shortOpenCount > 99 ? "99+" : String(shortOpenCount);
  btn.classList.toggle("has-items", shortOpenCount > 0);
  btn.setAttribute("aria-label", t("shortHomeAria", { n: shortOpenCount }));
}
function setShortMsg(text, kind) {
  const el = document.getElementById("shMsg");
  el.textContent = text || "";
  el.className = "cp-form-msg" + (kind ? " " + kind : "");
}
function shortNorm(v) {
  return String(v || "").toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim();
}
function perfumeLabel(p) {
  return p.Muadil ? `${p.Kod} - ${p.Muadil}` : String(p.Kod);
}

// ---------- Parfüm otomatik tamamlama ----------
function findPerfumeSuggestions(query) {
  const q = shortNorm(query);
  if (!q) return [];
  const qTight = q.replace(/\s/g, "");
  const scored = [];
  catalog.forEach((p, idx) => {
    const kod = shortNorm(p.Kod);
    const kodTight = kod.replace(/\s/g, "");
    const muadil = shortNorm(p.Muadil);
    const full = shortNorm(perfumeLabel(p));
    let score = -1;
    if (full === q || kod === q) score = 0;
    else if (kod.startsWith(q) || kodTight.startsWith(qTight)) {
      // "M8" yazınca önce M8..., sonra M80, M86 gibi uzun kodlar
      const nextCh = kod.charAt(q.length);
      score = !nextCh || nextCh === " " ? 1 : 2;
    } else if (full.startsWith(q)) score = 3;
    else if (muadil.startsWith(q)) score = 4;
    else if (kod.includes(q)) score = 5;
    else if (muadil.includes(q)) score = 6;
    if (score >= 0) scored.push({ p, score, idx });
  });
  // Aynı koddaki seriler katalog sırasıyla (DELUX, LUX, CLASSIC), diğerleri kod sırasıyla
  scored.sort((a, b) => a.score - b.score ||
    (a.score <= 1 ? a.idx - b.idx : String(a.p.Kod).localeCompare(String(b.p.Kod), "tr", { numeric: true })));
  return scored.slice(0, SHORT_SUGGEST_MAX).map(x => x.p);
}

function highlightMatch(text, query) {
  const raw = String(text);
  const q = String(query || "").trim();
  if (!q) return escapeHtml(raw);
  const i = raw.toLocaleLowerCase("tr-TR").indexOf(q.toLocaleLowerCase("tr-TR"));
  if (i < 0) return escapeHtml(raw);
  return escapeHtml(raw.slice(0, i)) + "<mark>" + escapeHtml(raw.slice(i, i + q.length)) + "</mark>" + escapeHtml(raw.slice(i + q.length));
}

function renderShortSuggest() {
  const input = document.getElementById("shProduct");
  const list = document.getElementById("shSuggest");
  const active = shortDraft && shortDraft.category === "parfum" && document.activeElement === input;
  const q = input.value;
  shortSuggestItems = active ? findPerfumeSuggestions(q) : [];
  if (shortSuggestIndex >= shortSuggestItems.length) shortSuggestIndex = shortSuggestItems.length - 1;

  const exact = shortSuggestItems.length === 1 && shortNorm(perfumeLabel(shortSuggestItems[0])) === shortNorm(q);
  if (!active || !q.trim() || exact) {
    list.hidden = true;
    list.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    return;
  }
  if (!shortSuggestItems.length) {
    list.innerHTML = `<li class="sh-suggest-empty" role="presentation">${escapeHtml(tTr("shortNoMatch"))}</li>`;
  } else {
    list.innerHTML = shortSuggestItems.map((p, i) => `
      <li id="shSug${i}" role="option" class="sh-suggest-item ${i === shortSuggestIndex ? "active" : ""}" aria-selected="${i === shortSuggestIndex}" data-sh-sug="${i}">
        <span class="sh-sug-code" dir="ltr">${highlightMatch(p.Kod, q)}</span>
        <span class="sh-sug-name">${highlightMatch(p.Muadil || "", q)}</span>
        ${p.Kategori ? `<span class="sh-sug-cat">${escapeHtml(p.Kategori)}</span>` : ""}
      </li>`).join("");
  }
  list.hidden = false;
  input.setAttribute("aria-expanded", "true");
  if (shortSuggestIndex >= 0) input.setAttribute("aria-activedescendant", "shSug" + shortSuggestIndex);
  else input.removeAttribute("aria-activedescendant");
}

function hideShortSuggest() {
  shortSuggestIndex = -1;
  const list = document.getElementById("shSuggest");
  list.hidden = true;
  list.innerHTML = "";
  const input = document.getElementById("shProduct");
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
}

function pickShortSuggestion(i) {
  const p = shortSuggestItems[i];
  if (!p) return;
  const input = document.getElementById("shProduct");
  input.value = perfumeLabel(p);
  hideShortSuggest();
  setShortMsg("");
}

// ---------- Sunucu ----------
// Sunucuda Google E-Tablo adresi tanımlı değilse, bu tablette kayıtlı Apps Script adresi kullanılır
function shortSheetHeaders() {
  let url = "";
  try { url = typeof getSavedScriptUrl === "function" ? getSavedScriptUrl() : ""; } catch (_) {}
  return url ? { "x-sheet-url": url } : {};
}
function shortSheetMsgKey(result) {
  return result === "sent" ? "shortSheetSent"
    : result === "failed" ? "shortSheetFailed"
    : result === "outdated" ? "shortSheetOutdated" : "";
}

async function loadShortageCount() {
  try {
    const data = await staffApi("GET", SHORT_API + "/count");
    if (data && typeof data.open === "number") setShortCount(data.open);
  } catch (err) {
    console.warn("Eksik sayısı alınamadı:", err);
  }
}

async function loadShortages() {
  if (shortState !== "ok") shortState = "loading";
  renderShortList();
  try {
    const data = await staffApi("GET", SHORT_API, { headers: shortSheetHeaders() });
    if (typeof data.sheet === "boolean") shortSheetOn = data.sheet;
    shortOpen = Array.isArray(data.open) ? data.open : [];
    shortDone = Array.isArray(data.done) ? data.done : [];
    shortState = "ok";
    setShortCount(data.openCount ?? shortOpen.length);
  } catch (err) {
    console.warn("Eksik listesi alınamadı:", err);
    if (shortState !== "ok") shortState = "error";
  }
  if (currentView === "shortages") renderShortList();
}

// ---------- Görünüm ----------
function openShortagesView() {
  syncShortDraftAuto();
  showView("shortages");
  loadShortages();
  if (typeof loadStaffEmployees === "function") {
    loadStaffEmployees().then(() => currentView === "shortages" && renderShortForm()).catch(() => {});
  }
}

function renderShortagesView() {
  if (!shortDraft) shortDraft = newShortDraft();
  renderShortForm();
  renderShortList();
}

function shortStaffNames() {
  const names = (typeof staffEmployees !== "undefined" && Array.isArray(staffEmployees) ? staffEmployees : [])
    .filter(e => e && e.name && e.active !== false)
    .map(e => e.name);
  const shiftName = shortShiftName();
  if (shiftName && !names.includes(shiftName)) names.unshift(shiftName);
  if (shortDraft && shortDraft.by && !names.includes(shortDraft.by)) names.unshift(shortDraft.by);
  return names;
}

function renderShortForm() {
  const d = shortDraft || (shortDraft = newShortDraft());
  document.getElementById("shBranchSeg").innerHTML = ["ANPA", "MIGROS"].map(b => `
    <button type="button" class="sale-seg-btn ${d.branch === b ? "active" : ""}" aria-pressed="${d.branch === b}" data-sh-branch="${b}">${shortBranchLabel(b)}</button>
  `).join("");
  document.getElementById("shLevelSeg").innerHTML = SHORT_LEVELS.map(l => `
    <button type="button" class="sale-seg-btn sh-level-${l.id} ${d.level === l.id ? "active" : ""}" aria-pressed="${d.level === l.id}" data-sh-level="${l.id}">${escapeHtml(tTr(l.key))}</button>
  `).join("");
  document.getElementById("shCategorySeg").innerHTML = SHORT_CATEGORIES.map(c => `
    <button type="button" class="sale-seg-btn ${d.category === c.id ? "active" : ""}" aria-pressed="${d.category === c.id}" data-sh-cat="${c.id}">${escapeHtml(tTr(c.key))}</button>
  `).join("");

  // Ürün alanı: Parfümler seçiliyse kod önerisi, diğerlerinde serbest metin
  const input = document.getElementById("shProduct");
  const isPerfume = d.category === "parfum";
  input.placeholder = isPerfume ? tTr("shortPerfumePh") : tTr("shortProductPh");
  input.setAttribute("aria-autocomplete", isPerfume ? "list" : "none");
  document.getElementById("shProductHint").textContent = isPerfume
    ? tTr("shortPerfumeHint", { n: catalog.length })
    : (d.category ? tTr("shortFreeHint") : "");
  if (!isPerfume) hideShortSuggest();

  // Bildiren personel: aktif vardiya varsa otomatik, yoksa listeden seçim
  const shiftName = shortShiftName();
  const autoEl = document.getElementById("shByAuto");
  const bySeg = document.getElementById("shBySeg");
  const showAuto = !!shiftName && d.by === shiftName && !d.byManual;
  autoEl.hidden = !showAuto;
  autoEl.innerHTML = showAuto ? `
    <span class="sh-by-dot" aria-hidden="true"></span>
    <span class="sh-by-name">${escapeHtml(shiftName)}</span>
    <span class="sh-by-tag">${escapeHtml(tTr("shortByShift"))}</span>
    <button type="button" class="staff-link-btn sh-by-change" data-sh-by-change>${escapeHtml(tTr("shortByChange"))}</button>` : "";
  const names = shortStaffNames();
  bySeg.hidden = showAuto || names.length === 0;
  bySeg.innerHTML = names.map(n => `
    <button type="button" class="sale-seg-btn ${d.by === n ? "active" : ""}" aria-pressed="${d.by === n}" data-sh-by="${escapeHtml(n)}">${escapeHtml(shortStaffName(n))}</button>
  `).join("");

  const btn = document.getElementById("shSubmitBtn");
  btn.disabled = shortSaving;
  btn.textContent = shortSaving ? tTr("shortSaving") : tTr("shortSubmit");
}

// Eski "malzeme" kayıtları "Boş Şişe / Ambalaj / Diğer" altında gruplanır
function shortCatKey(id) {
  return id === "malzeme" ? "diger" : (id || "");
}
function shortFiltered(list) {
  return list.filter(s =>
    (shortBranchFilter === "ALL" || s.branch === shortBranchFilter) &&
    (shortCatFilter === "ALL" || shortCatKey(s.category) === shortCatFilter));
}

function renderShortFilters(source) {
  // Şube filtresi: Tümü / Anpa / Migros (sayılar seçili kategoriye göre)
  const inCat = source.filter(s => shortCatFilter === "ALL" || shortCatKey(s.category) === shortCatFilter);
  const branchCount = b => (b === "ALL" ? inCat.length : inCat.filter(s => s.branch === b).length);
  const branchEl = document.getElementById("shFilter");
  branchEl.setAttribute("aria-label", tTr("shortFilterBranch"));
  branchEl.innerHTML = `<span class="sh-filter-lbl">${escapeHtml(tTr("shortFilterBranch"))}</span>` +
    ["ALL", "ANPA", "MIGROS"].map(b => `
    <button type="button" class="sh-filter-btn ${shortBranchFilter === b ? "active" : ""}" aria-pressed="${shortBranchFilter === b}" data-sh-filter="${b}">
      ${escapeHtml(b === "ALL" ? tTr("shortFilterAll") : shortBranchLabel(b))} <span>${branchCount(b)}</span>
    </button>
  `).join("");

  // Kategori etiketleri: yalnızca listede kaydı olan kategoriler (sayılar seçili şubeye göre)
  const inBranch = source.filter(s => shortBranchFilter === "ALL" || s.branch === shortBranchFilter);
  const catCount = id => inBranch.filter(s => shortCatKey(s.category) === id).length;
  const known = SHORT_CATEGORIES.map(c => c.id);
  const extra = [...new Set(source.map(s => shortCatKey(s.category)).filter(id => id && !known.includes(id)))];
  const cats = [...known, ...extra].filter(id => source.some(s => shortCatKey(s.category) === id) || id === shortCatFilter);
  const catEl = document.getElementById("shCatFilter");
  catEl.hidden = cats.length === 0;
  catEl.setAttribute("aria-label", tTr("shortFilterCat"));
  catEl.innerHTML = `<span class="sh-filter-lbl">${escapeHtml(tTr("shortFilterCat"))}</span>` +
    [`<button type="button" class="sh-filter-btn sh-cat-chip ${shortCatFilter === "ALL" ? "active" : ""}" aria-pressed="${shortCatFilter === "ALL"}" data-sh-cat-filter="ALL">${escapeHtml(tTr("shortFilterAll"))} <span>${inBranch.length}</span></button>`]
      .concat(cats.map(id => `
    <button type="button" class="sh-filter-btn sh-cat-chip cat-${escapeHtml(id)} ${shortCatFilter === id ? "active" : ""}" aria-pressed="${shortCatFilter === id}" data-sh-cat-filter="${escapeHtml(id)}">
      ${escapeHtml(shortCategoryLabel(id))} <span>${catCount(id)}</span>
    </button>`)).join("");
}

function renderShortSheetStatus() {
  const el = document.getElementById("shSheetStatus");
  if (shortSheetOn === null) { el.hidden = true; return; }
  el.hidden = false;
  el.classList.toggle("on", shortSheetOn);
  el.innerHTML = `<span class="sh-sheet-dot" aria-hidden="true"></span>${escapeHtml(tTr(shortSheetOn ? "shortSheetOn" : "shortSheetOff"))}`;
}

function shortRowHtml(s) {
  const done = s.status === "done";
  const levelText = s.level === "bitti" ? tTr("shortLevelOutShort") : shortLevelLabel(s.level);
  const level = levelText
    ? `<span class="sh-level-badge ${s.level === "bitti" ? "out" : "low"}">${escapeHtml(levelText)}</span>`
    : (s.quantity > 1 ? `<span class="sh-item-qty" dir="ltr">${escapeHtml(tTr("shortQty", { n: s.quantity }))}</span>` : `<span class="sh-dash">—</span>`);
  const branch = s.branch
    ? `<span class="sh-tag branch b-${s.branch.toLowerCase()}">${escapeHtml(shortBranchLabel(s.branch))}</span>`
    : `<span class="sh-dash">—</span>`;
  const cat = s.category
    ? `<span class="sh-tag cat cat-${escapeHtml(shortCatKey(s.category))}">${escapeHtml(shortCategoryLabel(s.category))}</span>`
    : `<span class="sh-dash">—</span>`;
  const doneInfo = done ? [
    s.resolvedAt ? tTr("shortDoneAt", { time: shortWhen(s.resolvedAt) }) : "",
    s.resolvedBy ? tTr("shortDoneBy", { name: shortStaffName(s.resolvedBy) }) : ""
  ].filter(Boolean).join(" · ") : "";
  const cell = (key, html, extraCls) =>
    `<div class="sh-cell ${extraCls || ""}" data-label="${escapeHtml(tTr(key))}">${html}</div>`;
  return `
    <article class="sh-item sh-row ${done ? "done" : ""} ${s.level === "bitti" ? "is-out" : ""}">
      ${cell("shortColBranch", branch, "c-branch")}
      ${cell("shortColCat", cat, "c-cat")}
      ${cell("shortColProduct", `<strong class="sh-item-name">${escapeHtml(s.productName)}</strong>${doneInfo ? `<span class="sh-done-info">${escapeHtml(doneInfo)}</span>` : ""}`, "c-product")}
      ${cell("shortColLevel", level, "c-level")}
      ${cell("shortColNote", s.note ? `<span class="sh-item-note">${escapeHtml(s.note)}</span>` : `<span class="sh-dash">—</span>`, "c-note" + (s.note ? "" : " is-empty"))}
      ${cell("shortColBy", s.reportedBy ? `<span class="sh-by-txt">${escapeHtml(shortStaffName(s.reportedBy))}</span>` : `<span class="sh-dash">—</span>`, "c-by")}
      ${cell("shortColWhen", `<span class="sh-item-when" dir="ltr">${escapeHtml(shortWhen(s.createdAt))}</span>`, "c-when")}
      <div class="sh-cell c-actions sh-item-actions">
        ${done
          ? `<button type="button" class="sh-act reopen" data-sh-status="open" data-sh-id="${s.id}">${escapeHtml(tTr("shortReopenBtn"))}</button>`
          : `<button type="button" class="sh-act done" data-sh-status="done" data-sh-id="${s.id}">${escapeHtml(tTr("shortDoneBtn"))}</button>`}
        <button type="button" class="sh-act del" data-sh-del="${s.id}">${escapeHtml(tTr("shortDeleteBtn"))}</button>
      </div>
    </article>
  `;
}

function renderShortList() {
  if (currentView !== "shortages") return;
  document.getElementById("shHeroCount").innerHTML = shortOpenCount > 0
    ? `<span class="sh-count-num">${shortOpenCount}</span> ${escapeHtml(tTr("shortHeroCount", { n: "" }).trim())}`
    : `<span class="sh-count-ok">✓</span> ${escapeHtml(tTr("shortHeroNone"))}`;
  document.getElementById("shHeroCount").classList.toggle("is-zero", shortOpenCount === 0);
  document.querySelectorAll("[data-sh-tab]").forEach(b => {
    const on = b.dataset.shTab === shortTab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
    b.textContent = b.dataset.shTab === "open" ? tTr("shortTabOpen", { n: shortOpenCount }) : tTr("shortTabDone");
  });
  renderShortSheetStatus();

  const source = shortTab === "open" ? shortOpen : shortDone;
  renderShortFilters(source);

  const listEl = document.getElementById("shList");
  if (shortState === "loading" && !shortOpen.length && !shortDone.length) {
    listEl.innerHTML = `<div class="sh-empty">${escapeHtml(tTr("shortLoading"))}</div>`;
    return;
  }
  if (shortState === "error") {
    listEl.innerHTML = `<div class="sh-empty err">${escapeHtml(tTr("shortLoadError"))}
      <button type="button" class="staff-link-btn" data-sh-retry>${escapeHtml(tTr("shortRetry"))}</button></div>`;
    return;
  }
  const items = shortFiltered(source);
  if (!items.length) {
    listEl.innerHTML = `<div class="sh-empty">${escapeHtml(tTr(shortTab === "open" ? "shortEmptyOpen" : "shortEmptyDone"))}</div>`;
    return;
  }
  // Geniş ekranda tablo başlığı, dar ekranda etiketli kartlar
  const head = `
    <div class="sh-row sh-head" aria-hidden="true">
      ${["shortColBranch", "shortColCat", "shortColProduct", "shortColLevel", "shortColNote", "shortColBy", "shortColWhen"]
        .map(k => `<div class="sh-cell">${escapeHtml(tTr(k))}</div>`).join("")}
      <div class="sh-cell c-actions"></div>
    </div>`;
  listEl.innerHTML = head + items.map(shortRowHtml).join("");
}

function refreshShortagesUi() {
  updateShortBadge();
  if (currentView === "shortages") renderShortagesView();
}

// ---------- İşlemler ----------
function sortByCreatedDesc(list) {
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);
}

async function submitShortage(e) {
  e.preventDefault();
  if (shortSaving) return;
  hideShortSuggest();
  const d = shortDraft;
  const input = document.getElementById("shProduct");
  const productName = input.value.trim();
  const fail = (key, focusEl) => {
    setShortMsg(tTr(key), "err");
    if (focusEl) focusEl.focus();
  };
  if (!d.branch) return fail("shortNeedBranch");
  if (!d.category) return fail("shortNeedCategory");
  if (!productName) return fail("shortNeedName", input);
  if (!d.level) return fail("shortNeedLevel");
  if (!d.by && shortStaffNames().length) return fail("shortNeedBy");

  shortSaving = true;
  setShortMsg("");
  renderShortForm();
  try {
    const data = await staffApi("POST", SHORT_API, {
      headers: shortSheetHeaders(),
      body: {
        productName,
        category: d.category,
        branch: d.branch,
        level: d.level,
        note: document.getElementById("shNote").value.trim(),
        reportedBy: d.by
      }
    });
    if (data && data.item) shortOpen = sortByCreatedDesc([data.item, ...shortOpen.filter(s => s.id !== data.item.id)]);
    if (data) setShortCount(data.openCount);
    shortState = "ok";
    input.value = "";
    document.getElementById("shNote").value = "";
    // Şube, kategori ve bildiren kişi bir sonraki kayıt için korunur
    d.level = "";
    shortTab = "open";
    if (data && data.item && shortBranchFilter !== "ALL" && shortBranchFilter !== data.item.branch) shortBranchFilter = "ALL";
    if (data && data.item && shortCatFilter !== "ALL" && shortCatKey(data.item.category) !== shortCatFilter) shortCatFilter = "ALL";
    const sheetKey = shortSheetMsgKey(data && data.sheet);
    if (data && data.sheet && data.sheet !== "off") shortSheetOn = true;
    setShortMsg(tTr("shortAdded", { name: productName }) + (sheetKey ? " " + tTr(sheetKey) : ""),
      sheetKey && sheetKey !== "shortSheetSent" ? "warn" : "ok");
  } catch (err) {
    setShortMsg(err.message, "err");
  } finally {
    shortSaving = false;
    if (currentView === "shortages") renderShortagesView();
  }
}

async function setShortageStatus(btn) {
  const id = Number(btn.dataset.shId);
  const status = btn.dataset.shStatus;
  btn.disabled = true;
  try {
    const resolvedBy = shortShiftName() || (shortDraft && shortDraft.by) || "";
    const data = await staffApi("PATCH", `${SHORT_API}/${id}`, { headers: shortSheetHeaders(), body: { status, resolvedBy } });
    shortOpen = shortOpen.filter(s => s.id !== id);
    shortDone = shortDone.filter(s => s.id !== id);
    if (data.item) (status === "done" ? shortDone : shortOpen).unshift(data.item);
    if (status === "open") sortByCreatedDesc(shortOpen);
    setShortCount(data.openCount);
    showStaffToast(tTr(status === "done" ? "shortMarkedDone" : "shortReopened", { name: data.item ? data.item.productName : "" }), "ok");
  } catch (err) {
    showStaffToast(err.message, "err");
    if (err.status === 404) loadShortages();
  }
  renderShortList();
}

async function deleteShortage(btn) {
  if (!confirmTap(btn, tTr("shortDeleteConfirm"))) return;
  const id = Number(btn.dataset.shDel);
  btn.disabled = true;
  try {
    const data = await staffApi("DELETE", `${SHORT_API}/${id}`, { headers: shortSheetHeaders() });
    shortOpen = shortOpen.filter(s => s.id !== id);
    shortDone = shortDone.filter(s => s.id !== id);
    if (data) setShortCount(data.openCount);
    showStaffToast(tTr("shortDeleted"), "ok");
  } catch (err) {
    showStaffToast(err.message, "err");
    if (err.status === 404) loadShortages();
  }
  renderShortList();
}

// Yarım kalan kayıt varken kampanya ekranı en fazla 2 kez ertelenir
function isShortagesBusy() {
  const busy = currentView === "shortages" &&
    (document.getElementById("shProduct").value.trim() || document.getElementById("shNote").value.trim() || shortSaving);
  if (!busy) { shortIdleSkips = 0; return false; }
  if (shortIdleSkips >= 2) { shortIdleSkips = 0; return false; }
  shortIdleSkips++;
  return true;
}

// ---------- Olaylar ----------
document.addEventListener("DOMContentLoaded", () => {
  updateShortBadge();
  loadShortageCount();
  setInterval(() => {
    if (document.visibilityState !== "visible") return;
    if (currentView === "shortages") loadShortages();
    else loadShortageCount();
  }, SHORT_POLL_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") loadShortageCount();
  });

  document.getElementById("homeShortagesBtn").addEventListener("click", openShortagesView);
  document.getElementById("shForm").addEventListener("submit", submitShortage);
  document.getElementById("shForm").addEventListener("click", e => {
    const d = shortDraft;
    const cat = e.target.closest("[data-sh-cat]");
    if (cat) {
      d.category = cat.dataset.shCat;
      setShortMsg("");
      renderShortForm();
      if (d.category === "parfum") { const inp = document.getElementById("shProduct"); inp.focus(); renderShortSuggest(); }
      return;
    }
    const br = e.target.closest("[data-sh-branch]");
    if (br) { d.branch = br.dataset.shBranch; setShortMsg(""); renderShortForm(); return; }
    const lv = e.target.closest("[data-sh-level]");
    if (lv) { d.level = lv.dataset.shLevel; setShortMsg(""); renderShortForm(); return; }
    if (e.target.closest("[data-sh-by-change]")) { d.byManual = true; renderShortForm(); return; }
    const by = e.target.closest("[data-sh-by]");
    if (by) { d.by = by.dataset.shBy; d.byManual = true; setShortMsg(""); renderShortForm(); return; }
  });

  // Ürün kodu / adı: Parfümler kategorisinde öneri listesi
  const productInput = document.getElementById("shProduct");
  const suggestEl = document.getElementById("shSuggest");
  productInput.addEventListener("input", () => { setShortMsg(""); shortSuggestIndex = -1; renderShortSuggest(); });
  productInput.addEventListener("focus", () => renderShortSuggest());
  productInput.addEventListener("blur", () => setTimeout(() => {
    if (document.activeElement !== productInput) hideShortSuggest();
  }, 150));
  productInput.addEventListener("keydown", e => {
    if (suggestEl.hidden || !shortSuggestItems.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      shortSuggestIndex = (shortSuggestIndex + 1) % shortSuggestItems.length;
      renderShortSuggest();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      shortSuggestIndex = shortSuggestIndex <= 0 ? shortSuggestItems.length - 1 : shortSuggestIndex - 1;
      renderShortSuggest();
    } else if (e.key === "Enter" && shortSuggestIndex >= 0) {
      e.preventDefault();
      pickShortSuggestion(shortSuggestIndex);
    } else if (e.key === "Escape") {
      hideShortSuggest();
    }
  });
  // pointerdown: odak kaybolmadan önce seçim yapılır (dokunmatik tablet)
  suggestEl.addEventListener("pointerdown", e => {
    const li = e.target.closest("[data-sh-sug]");
    if (!li) return;
    e.preventDefault();
    pickShortSuggestion(Number(li.dataset.shSug));
  });

  // Üst menüde şube değişirse formdaki şube de güncellenir
  document.querySelectorAll(".branch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if (!shortDraft) return;
      const b = btn.dataset.branch;
      if (b === "ANPA" || b === "MIGROS") {
        shortDraft.branch = b;
        if (currentView === "shortages") renderShortForm();
      }
    });
  });

  document.querySelector(".sh-tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-sh-tab]");
    if (!b) return;
    shortTab = b.dataset.shTab;
    renderShortList();
  });
  document.getElementById("shFilter").addEventListener("click", e => {
    const b = e.target.closest("[data-sh-filter]");
    if (!b) return;
    shortBranchFilter = b.dataset.shFilter;
    renderShortList();
  });
  document.getElementById("shCatFilter").addEventListener("click", e => {
    const b = e.target.closest("[data-sh-cat-filter]");
    if (!b) return;
    shortCatFilter = b.dataset.shCatFilter;
    renderShortList();
  });
  document.getElementById("shList").addEventListener("click", e => {
    if (e.target.closest("[data-sh-retry]")) { loadShortages(); return; }
    const st = e.target.closest("[data-sh-status]");
    if (st) { setShortageStatus(st); return; }
    const del = e.target.closest("[data-sh-del]");
    if (del) deleteShortage(del);
  });

  document.addEventListener("pointerdown", () => { shortIdleSkips = 0; }, { passive: true, capture: true });

  // Kampanya ekranından dönüldüğünde yarım kalan kayıt temizlenir
  document.getElementById("idleScreen").addEventListener("click", () => {
    shortDraft = null;
    shortTab = "open";
    shortBranchFilter = "ALL";
    shortCatFilter = "ALL";
    document.getElementById("shProduct").value = "";
    document.getElementById("shNote").value = "";
    hideShortSuggest();
    setShortMsg("");
    loadShortageCount();
  });
});
