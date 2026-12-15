// =====================================================================
// AROMABAR — Vardiya / Personel Girişi, Deneme Listesi ve Satış Kayıt Sistemi
// Ana betikteki (index.html) global değişken ve fonksiyonları kullanır:
// t, I18N, currentLang, catalog, compareList, toggleCompare, activeBranch,
// SERIES_PRICES, getSeriesKey, getStockBadgeHtml, categoryProducts,
// catText, escapeHtml, adminSessionPin.
// =====================================================================

const STAFF_SESSION_KEY = "aromabar_staff_shift_v1";
const STAFF_EMP_CACHE_KEY = "aromabar_staff_employees_v1";
const STAFF_LAST_BRANCH_KEY = "aromabar_staff_last_branch_v1";
const STAFF_TZ = "Europe/Istanbul";

const SALE_VOLUMES = ["10 ML", "30 ML", "50 ML", "100 ML"];
const SALE_SERIES = ["CLASSIC", "LUX", "DELUX"];
const SALE_CAMPAIGNS = [
  { id: "TEK", key: "campSingle", qty: 1, priceField: "unit1" },
  { id: "IKINCI_YARI", key: "campHalf", qty: 2, priceField: "unit2" },
  { id: "UC_AL_IKI_ODE", key: "campBuy3", qty: 3, priceField: "unit3" }
];
const SALE_PAYMENTS = [
  { id: "NAKIT", key: "payCash" },
  { id: "KART", key: "payCard" },
  { id: "IBAN", key: "payIban" }
];
const SALE_BRANCHES = [{ id: "ANPA", label: "Anpa" }, { id: "MIGROS", label: "Migros" }];
// Hızlı satış ürün türleri (parfüm dışındakiler önce)
const SALE_TYPES = [
  { id: "cihaz", key: "typeCihaz" },
  { id: "nebu", key: "typeNebu" },
  { id: "cubuklu", key: "typeCubuklu" },
  { id: "su-bazli", key: "typeSu" },
  { id: "kartus", key: "typeKartus" },
  { id: "diger", key: "typeDiger" },
  { id: "parfum", key: "typeParfum" }
];

// ---------- Çeviriler ----------
const STAFF_I18N = {
  tr: {
    // Kıyaslama → Deneme Listesi
    compareAdd: "+ Dene",
    compareSelected: "✓ Denemede",
    modalCompareIn: "✓ Deneme Listesinde",
    modalCompareAdd: "+ Deneme Listesine Ekle",
    dockLabel: "Deneme Listesi:",
    dockCompare: "Listeyi Gör",
    dockClear: "Temizle",
    compareTitle: "Deneme Listesi",
    compareSub: "Denemek istediğiniz kokular — beğendiğinizi personelimize söyleyin",
    trialRemove: "Kaldır",
    trialConvert: "Satışa Dönüştür",
    trialSold: "✓ Satıldı",
    trialConvertAll2: "2'sini Birlikte Satışa Dönüştür (2. Ürün %50)",
    trialConvertAll3: "3'ünü Birlikte Satışa Dönüştür (3 Al 2 Öde)",
    trialClear: "Listeyi Temizle",
    trialEmpty: "Deneme listeniz boş.",

    staffBtn: "Vardiya / Personel",
    staffActive: "Aktif: {name}",
    staffModalTitle: "Personel Girişi & Satış Paneli",
    staffModalSubLogin: "Adınızı seçip kişisel PIN şifrenizi girin",
    staffModalSubPanel: "Kaydedilen satışlar aktif çalışanın hesabına işlenir",
    staffModalSubSwitch: "Vardiya değişimi — yeni personel kendi PIN'i ile giriş yapar",
    staffChooseName: "Ad Soyadınızı seçin",
    staffEnterPin: "4 haneli PIN şifrenizi girin",
    staffKeyClear: "Sil",
    staffKeyBack: "Geri",
    staffLoginBtn: "Vardiyayı Başlat / Panele Gir",
    staffBackToPanel: "Panele Dön",
    staffPickName: "Lütfen önce adınızı seçin.",
    staffPinShort: "PIN 4 haneli olmalıdır.",
    staffWrongPin: "Hatalı PIN, tekrar deneyin.",
    staffLocked: "Çok fazla hatalı deneme. {m} dk sonra tekrar deneyin.",
    staffNetErr: "Bağlantı hatası. İnternet bağlantısını kontrol edip tekrar deneyin.",
    staffLoadingList: "Personel listesi yükleniyor…",
    staffListErr: "Personel listesi alınamadı.",
    staffNeedLogin: "Satışı kaydetmek için önce personel girişi yapın.",
    staffExpired: "Vardiya oturumu sona erdi. Lütfen tekrar giriş yapın.",
    staffCurrent: "Şu an vardiyada: {name}",
    staffOnShift: "Vardiyada",
    staffShiftMeta: "Başlangıç: {time}{branch}",
    staffSwitch: "Personel Değiştir",
    staffEnd: "Vardiyayı Bitir",
    staffEndConfirm: "Emin misiniz? Tekrar dokunun",
    staffQuickSale: "+ Hızlı Satış Ekle",
    staffTodaySales: "Bugünkü Satışlarım",
    staffRefresh: "Yenile",
    staffNoSales: "Bugün henüz satış kaydınız yok.",
    staffSalesErr: "Satışlar yüklenemedi.",
    staffSumCount: "Satış",
    staffSumTotal: "Toplam",
    staffCancel: "İptal",
    staffCancelConfirm: "Emin misiniz?",
    staffWelcome: "Vardiya başladı: {name}",
    staffEnded: "Vardiya bitti: {name}",
    staffSaleCancelled: "Satış iptal edildi.",

    saleTitle: "Hızlı Satış",
    saleTitleConvert: "Satışa Dönüştür",
    saleBy: "Kaydeden: {name}",
    saleType: "Ürün Türü",
    salePerfumeCode: "Parfüm Kodu",
    salePerfumeCodePh: "örn: M8 DELUX",
    saleProduct: "Ürün",
    saleProductPick: "— Listeden seçin veya aşağıya yazın —",
    saleProductNamePh: "Ürün adı / açıklama",
    saleQty: "Adet",
    saleVolume: "Hacim",
    saleSeries: "Seri",
    saleCampaign: "Kampanya Seçeneği",
    saleBranch: "Şube",
    saleAmount: "Tutar (₺)",
    saleListPrice: "Liste fiyatı: {p}",
    saleResetPrice: "↺ Liste fiyatına dön",
    salePayment: "Ödeme Yöntemi",
    saleSave: "Satışı Kaydet",
    saleSaving: "Kaydediliyor…",
    saleSaved: "Satış kaydedildi: {amount}",
    saleErrBranch: "Lütfen şube seçin.",
    saleErrPayment: "Lütfen ödeme yöntemi seçin.",
    saleErrAmount: "Geçerli bir tutar girin.",
    saleErrProduct: "Ürün adı veya parfüm kodu girin.",
    saleErrFailed: "Satış kaydedilemedi: {msg}",
    saleQtyLabel: "{n} adet",

    campSingle: "Tek Ürün",
    campHalf: "2. Ürün %50 İndirimli",
    campBuy3: "3 Al 2 Öde",
    payCash: "Nakit",
    payCard: "Kredi Kartı",
    payIban: "IBAN / Havale",
    typeCihaz: "Cihaz",
    typeNebu: "Nebu Esans",
    typeCubuklu: "Çubuklu Oda Kokusu",
    typeSu: "Su Bazlı Koku",
    typeKartus: "Kartuş",
    typeDiger: "Diğer",
    typeParfum: "Parfüm",

    tabStaff: "Personel & Satışlar",
    saEmpTitle: "Çalışanlar ve PIN Şifreleri",
    saEmpDesc: "Ad Soyad ve 4 haneli PIN'i değiştirip \"Kaydet\"e dokunun. PIN alanını boş bırakırsanız mevcut PIN değişmez.",
    saEmpNamePh: "Ad Soyad",
    saEmpPinPh: "Yeni PIN",
    saEmpSave: "Kaydet",
    saEmpSaved: "{name} kaydedildi.",
    saEmpErr: "Kaydedilemedi: {msg}",
    saEmpLoading: "Çalışanlar yükleniyor…",
    saReportTitle: "Satış Raporu",
    saFrom: "Başlangıç",
    saTo: "Bitiş",
    saBranch: "Şube",
    saShow: "Göster",
    saCsv: "CSV İndir",
    saLoading: "Rapor yükleniyor…",
    saEmpty: "Seçilen tarihlerde satış yok.",
    saErr: "Rapor alınamadı: {msg}",
    saColEmployee: "Çalışan",
    saColCount: "Satış",
    saColTotal: "Toplam",
    saColDate: "Tarih / Saat",
    saColBranch: "Şube",
    saColProduct: "Ürün",
    saColDetail: "Detay",
    saColPayment: "Ödeme",
    saColAmount: "Tutar",
    saGrandTotal: "Genel Toplam",
    saLimitNote: "İlk 2000 kayıt gösteriliyor."
  },
  en: {
    compareAdd: "+ Try",
    compareSelected: "✓ On Trial",
    modalCompareIn: "✓ In Trial List",
    modalCompareAdd: "+ Add to Trial List",
    dockLabel: "Trial List:",
    dockCompare: "View List",
    dockClear: "Clear",
    compareTitle: "Trial List",
    compareSub: "Scents you'd like to try — tell our staff which one you like",
    trialRemove: "Remove",
    trialConvert: "Convert to Sale",
    trialSold: "✓ Sold",
    trialConvertAll2: "Sell Both Together (2nd Item 50% Off)",
    trialConvertAll3: "Sell All 3 Together (Buy 3 Pay 2)",
    trialClear: "Clear List",
    trialEmpty: "Your trial list is empty.",

    staffBtn: "Shift / Staff",
    staffActive: "Active: {name}",
    staffModalTitle: "Staff Login & Sales Panel",
    staffModalSubLogin: "Choose your name and enter your personal PIN",
    staffModalSubPanel: "Recorded sales go to the active staff member's account",
    staffModalSubSwitch: "Shift change — the next staff member logs in with their own PIN",
    staffChooseName: "Choose your name",
    staffEnterPin: "Enter your 4-digit PIN",
    staffKeyClear: "Clear",
    staffKeyBack: "Back",
    staffLoginBtn: "Start Shift / Open Panel",
    staffBackToPanel: "Back to Panel",
    staffPickName: "Please choose your name first.",
    staffPinShort: "The PIN must be 4 digits.",
    staffWrongPin: "Wrong PIN, please try again.",
    staffLocked: "Too many wrong attempts. Try again in {m} min.",
    staffNetErr: "Connection error. Check the internet connection and try again.",
    staffLoadingList: "Loading staff list…",
    staffListErr: "Couldn't load the staff list.",
    staffNeedLogin: "Log in as staff first to record the sale.",
    staffExpired: "The shift session has ended. Please log in again.",
    staffCurrent: "Currently on shift: {name}",
    staffOnShift: "On shift",
    staffShiftMeta: "Started: {time}{branch}",
    staffSwitch: "Switch Staff",
    staffEnd: "End Shift",
    staffEndConfirm: "Are you sure? Tap again",
    staffQuickSale: "+ Add Quick Sale",
    staffTodaySales: "My Sales Today",
    staffRefresh: "Refresh",
    staffNoSales: "You have no sales recorded today yet.",
    staffSalesErr: "Couldn't load sales.",
    staffSumCount: "Sales",
    staffSumTotal: "Total",
    staffCancel: "Cancel",
    staffCancelConfirm: "Sure?",
    staffWelcome: "Shift started: {name}",
    staffEnded: "Shift ended: {name}",
    staffSaleCancelled: "Sale cancelled.",

    saleTitle: "Quick Sale",
    saleTitleConvert: "Convert to Sale",
    saleBy: "Recorded by: {name}",
    saleType: "Product Type",
    salePerfumeCode: "Perfume Code",
    salePerfumeCodePh: "e.g. M8 DELUX",
    saleProduct: "Product",
    saleProductPick: "— Pick from the list or type below —",
    saleProductNamePh: "Product name / description",
    saleQty: "Quantity",
    saleVolume: "Volume",
    saleSeries: "Series",
    saleCampaign: "Campaign Option",
    saleBranch: "Branch",
    saleAmount: "Amount (₺)",
    saleListPrice: "List price: {p}",
    saleResetPrice: "↺ Back to list price",
    salePayment: "Payment Method",
    saleSave: "Save Sale",
    saleSaving: "Saving…",
    saleSaved: "Sale saved: {amount}",
    saleErrBranch: "Please choose a branch.",
    saleErrPayment: "Please choose a payment method.",
    saleErrAmount: "Enter a valid amount.",
    saleErrProduct: "Enter a product name or perfume code.",
    saleErrFailed: "Couldn't save the sale: {msg}",
    saleQtyLabel: "{n} pcs",

    campSingle: "Single Item",
    campHalf: "2nd Item 50% Off",
    campBuy3: "Buy 3 Pay 2",
    payCash: "Cash",
    payCard: "Credit Card",
    payIban: "IBAN / Bank Transfer",
    typeCihaz: "Device",
    typeNebu: "Nebu Essence",
    typeCubuklu: "Reed Diffuser",
    typeSu: "Water-Based Scent",
    typeKartus: "Refill",
    typeDiger: "Other",
    typeParfum: "Perfume",

    tabStaff: "Staff & Sales",
    saEmpTitle: "Staff and PINs",
    saEmpDesc: "Change the full name and 4-digit PIN, then tap \"Save\". Leave the PIN empty to keep the current one.",
    saEmpNamePh: "Full name",
    saEmpPinPh: "New PIN",
    saEmpSave: "Save",
    saEmpSaved: "{name} saved.",
    saEmpErr: "Couldn't save: {msg}",
    saEmpLoading: "Loading staff…",
    saReportTitle: "Sales Report",
    saFrom: "From",
    saTo: "To",
    saBranch: "Branch",
    saShow: "Show",
    saCsv: "Download CSV",
    saLoading: "Loading report…",
    saEmpty: "No sales in the selected dates.",
    saErr: "Couldn't load the report: {msg}",
    saColEmployee: "Staff",
    saColCount: "Sales",
    saColTotal: "Total",
    saColDate: "Date / Time",
    saColBranch: "Branch",
    saColProduct: "Product",
    saColDetail: "Details",
    saColPayment: "Payment",
    saColAmount: "Amount",
    saGrandTotal: "Grand Total",
    saLimitNote: "Showing the first 2000 records."
  },
  ar: {
    compareAdd: "+ جرّب",
    compareSelected: "✓ في التجربة",
    modalCompareIn: "✓ في قائمة التجربة",
    modalCompareAdd: "+ أضف إلى قائمة التجربة",
    dockLabel: "قائمة التجربة:",
    dockCompare: "عرض القائمة",
    dockClear: "مسح",
    compareTitle: "قائمة التجربة",
    compareSub: "العطور التي تودّ تجربتها — أخبر موظفينا بالعطر الذي أعجبك",
    trialRemove: "إزالة",
    trialConvert: "تحويل إلى بيع",
    trialSold: "✓ تم البيع",
    trialConvertAll2: "بيع الاثنين معاً (خصم 50% على الثاني)",
    trialConvertAll3: "بيع الثلاثة معاً (اشترِ 3 وادفع 2)",
    trialClear: "مسح القائمة",
    trialEmpty: "قائمة التجربة فارغة.",

    staffBtn: "المناوبة / الموظفون",
    staffActive: "النشط: {name}",
    staffModalTitle: "دخول الموظفين ولوحة المبيعات",
    staffModalSubLogin: "اختر اسمك وأدخل رمز PIN الشخصي",
    staffModalSubPanel: "تُسجَّل المبيعات في حساب الموظف النشط",
    staffModalSubSwitch: "تبديل المناوبة — يدخل الموظف التالي برمزه الخاص",
    staffChooseName: "اختر اسمك",
    staffEnterPin: "أدخل رمز PIN المكوّن من 4 أرقام",
    staffKeyClear: "مسح",
    staffKeyBack: "رجوع",
    staffLoginBtn: "بدء المناوبة / دخول اللوحة",
    staffBackToPanel: "العودة إلى اللوحة",
    staffPickName: "يرجى اختيار اسمك أولاً.",
    staffPinShort: "يجب أن يتكون الرمز من 4 أرقام.",
    staffWrongPin: "رمز PIN غير صحيح، حاول مرة أخرى.",
    staffLocked: "محاولات خاطئة كثيرة. حاول مجدداً بعد {m} دقيقة.",
    staffNetErr: "خطأ في الاتصال. تحقق من الإنترنت وحاول مرة أخرى.",
    staffLoadingList: "جارٍ تحميل قائمة الموظفين…",
    staffListErr: "تعذّر تحميل قائمة الموظفين.",
    staffNeedLogin: "سجّل دخول الموظف أولاً لتسجيل البيع.",
    staffExpired: "انتهت جلسة المناوبة. يرجى تسجيل الدخول مجدداً.",
    staffCurrent: "في المناوبة الآن: {name}",
    staffOnShift: "في المناوبة",
    staffShiftMeta: "البداية: {time}{branch}",
    staffSwitch: "تبديل الموظف",
    staffEnd: "إنهاء المناوبة",
    staffEndConfirm: "هل أنت متأكد؟ اضغط مرة أخرى",
    staffQuickSale: "+ إضافة بيع سريع",
    staffTodaySales: "مبيعاتي اليوم",
    staffRefresh: "تحديث",
    staffNoSales: "لا توجد مبيعات مسجلة لك اليوم بعد.",
    staffSalesErr: "تعذّر تحميل المبيعات.",
    staffSumCount: "المبيعات",
    staffSumTotal: "الإجمالي",
    staffCancel: "إلغاء",
    staffCancelConfirm: "متأكد؟",
    staffWelcome: "بدأت المناوبة: {name}",
    staffEnded: "انتهت المناوبة: {name}",
    staffSaleCancelled: "تم إلغاء البيع.",

    saleTitle: "بيع سريع",
    saleTitleConvert: "تحويل إلى بيع",
    saleBy: "المسجِّل: {name}",
    saleType: "نوع المنتج",
    salePerfumeCode: "رمز العطر",
    salePerfumeCodePh: "مثال: M8 DELUX",
    saleProduct: "المنتج",
    saleProductPick: "— اختر من القائمة أو اكتب أدناه —",
    saleProductNamePh: "اسم المنتج / الوصف",
    saleQty: "الكمية",
    saleVolume: "الحجم",
    saleSeries: "السلسلة",
    saleCampaign: "خيار العرض",
    saleBranch: "الفرع",
    saleAmount: "المبلغ (₺)",
    saleListPrice: "سعر القائمة: {p}",
    saleResetPrice: "↺ العودة إلى سعر القائمة",
    salePayment: "طريقة الدفع",
    saleSave: "حفظ البيع",
    saleSaving: "جارٍ الحفظ…",
    saleSaved: "تم حفظ البيع: {amount}",
    saleErrBranch: "يرجى اختيار الفرع.",
    saleErrPayment: "يرجى اختيار طريقة الدفع.",
    saleErrAmount: "أدخل مبلغاً صحيحاً.",
    saleErrProduct: "أدخل اسم المنتج أو رمز العطر.",
    saleErrFailed: "تعذّر حفظ البيع: {msg}",
    saleQtyLabel: "{n} قطعة",

    campSingle: "منتج واحد",
    campHalf: "خصم 50% على المنتج الثاني",
    campBuy3: "اشترِ 3 وادفع 2",
    payCash: "نقداً",
    payCard: "بطاقة ائتمان",
    payIban: "IBAN / تحويل بنكي",
    typeCihaz: "جهاز",
    typeNebu: "زيت نيبو",
    typeCubuklu: "معطر بالأعواد",
    typeSu: "معطر مائي",
    typeKartus: "عبوة تعبئة",
    typeDiger: "أخرى",
    typeParfum: "عطر",

    tabStaff: "الموظفون والمبيعات",
    saEmpTitle: "الموظفون ورموز PIN",
    saEmpDesc: "غيّر الاسم الكامل ورمز PIN المكوّن من 4 أرقام ثم اضغط \"حفظ\". اترك حقل الرمز فارغاً للإبقاء على الرمز الحالي.",
    saEmpNamePh: "الاسم الكامل",
    saEmpPinPh: "رمز جديد",
    saEmpSave: "حفظ",
    saEmpSaved: "تم حفظ {name}.",
    saEmpErr: "تعذّر الحفظ: {msg}",
    saEmpLoading: "جارٍ تحميل الموظفين…",
    saReportTitle: "تقرير المبيعات",
    saFrom: "من",
    saTo: "إلى",
    saBranch: "الفرع",
    saShow: "عرض",
    saCsv: "تنزيل CSV",
    saLoading: "جارٍ تحميل التقرير…",
    saEmpty: "لا توجد مبيعات في التواريخ المحددة.",
    saErr: "تعذّر تحميل التقرير: {msg}",
    saColEmployee: "الموظف",
    saColCount: "المبيعات",
    saColTotal: "الإجمالي",
    saColDate: "التاريخ / الوقت",
    saColBranch: "الفرع",
    saColProduct: "المنتج",
    saColDetail: "التفاصيل",
    saColPayment: "الدفع",
    saColAmount: "المبلغ",
    saGrandTotal: "الإجمالي العام",
    saLimitNote: "يتم عرض أول 2000 سجل."
  },
  // Farsça ve Rusça yalnızca müşteri ekranındaki Deneme Listesi için;
  // personel ve yönetim metinleri her zaman Türkçe gösterilir (tTr).
  fa: {
    compareAdd: "+ امتحان",
    compareSelected: "✓ در فهرست",
    modalCompareIn: "✓ در فهرست امتحان",
    modalCompareAdd: "+ افزودن به فهرست امتحان",
    dockLabel: "فهرست امتحان:",
    dockCompare: "دیدن فهرست",
    dockClear: "پاک کردن",
    compareTitle: "فهرست امتحان رایحه",
    compareSub: "رایحه\u200cهایی که می\u200cخواهید امتحان کنید — رایحه دلخواهتان را به همکاران ما بگویید",
    trialRemove: "حذف",
    trialConvert: "ثبت فروش",
    trialSold: "✓ فروخته شد",
    trialConvertAll2: "ثبت فروش هر دو با هم (دومی با 50% تخفیف)",
    trialConvertAll3: "ثبت فروش هر سه با هم (3 بخر، 2 بپرداز)",
    trialClear: "پاک کردن فهرست",
    trialEmpty: "فهرست امتحان شما خالی است."
  },
  ru: {
    compareAdd: "+ Попробовать",
    compareSelected: "✓ В списке",
    modalCompareIn: "✓ В списке для пробы",
    modalCompareAdd: "+ Добавить в список для пробы",
    dockLabel: "Список для пробы:",
    dockCompare: "Открыть список",
    dockClear: "Очистить",
    compareTitle: "Список для пробы",
    compareSub: "Ароматы, которые вы хотите попробовать, — скажите консультанту, какой вам понравился",
    trialRemove: "Убрать",
    trialConvert: "Оформить продажу",
    trialSold: "✓ Продано",
    trialConvertAll2: "Оформить оба вместе (2-й −50%)",
    trialConvertAll3: "Оформить все 3 вместе (3 по цене 2)",
    trialClear: "Очистить список",
    trialEmpty: "Ваш список для пробы пуст."
  }
};
Object.keys(STAFF_I18N).forEach(lang => Object.assign(I18N[lang], STAFF_I18N[lang]));

// ---------- Yardımcılar ----------
function staffLoadJson(key) {
  try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; }
}
function staffSaveJson(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {}
}

// "Ahmet Yılmaz" → "Ahmet Y." ("Personel 1" olduğu gibi kalır)
function shortStaffName(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || "";
  const last = parts[parts.length - 1];
  if (!/^\p{L}/u.test(last)) return parts.join(" ");
  return parts[0] + " " + last.charAt(0).toLocaleUpperCase("tr-TR") + ".";
}
function staffInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const last = parts[parts.length - 1];
  if (parts.length > 1 && /^\p{L}/u.test(last)) return (parts[0][0] + last[0]).toLocaleUpperCase("tr-TR");
  if (parts.length > 1) return (parts[0][0] + last).toLocaleUpperCase("tr-TR").slice(0, 3);
  return parts[0].slice(0, 2).toLocaleUpperCase("tr-TR");
}
function formatTL(n) {
  const num = Number(n) || 0;
  const frac = Number.isInteger(num) ? 0 : 2;
  return num.toLocaleString("tr-TR", { minimumFractionDigits: frac, maximumFractionDigits: 2 }) + " ₺";
}
function parseAmount(str) {
  let s = String(str || "").replace(/[^\d.,]/g, "");
  if (!s) return NaN;
  // "1.250" / "1.250,50" Türkçe biçim; "1250.5" ondalık nokta
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  return parseFloat(s);
}
function staffTime(iso, withDate) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const opts = withDate
    ? { timeZone: STAFF_TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }
    : { timeZone: STAFF_TZ, hour: "2-digit", minute: "2-digit" };
  return d.toLocaleString("tr-TR", opts);
}
function todayIstanbul() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: STAFF_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function branchLabel(id) {
  const b = SALE_BRANCHES.find(x => x.id === id);
  return b ? b.label : (id || "");
}
function paymentLabel(id) {
  const p = SALE_PAYMENTS.find(x => x.id === id);
  return p ? tTr(p.key) : id;
}
function campaignLabel(id) {
  const c = SALE_CAMPAIGNS.find(x => x.id === id);
  return c ? tTr(c.key) : "";
}
function saleDetailText(s) {
  if (s.productType === "parfum") {
    return [s.volume, s.series, campaignLabel(s.campaign)].filter(Boolean).join(" · ");
  }
  return [s.category, s.quantity > 1 ? tTr("saleQtyLabel", { n: s.quantity }) : ""].filter(Boolean).join(" · ");
}
function showStaffToast(msg, kind) {
  const el = document.getElementById("staffToast");
  el.textContent = msg;
  el.className = "staff-toast show" + (kind ? " " + kind : "");
  clearTimeout(showStaffToast._t);
  showStaffToast._t = setTimeout(() => { el.className = "staff-toast"; }, 3200);
}
async function staffApi(method, path, { body, token, admin, headers: extraHeaders } = {}) {
  const headers = { ...(extraHeaders || {}) };
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = "Bearer " + token;
  if (admin) headers["x-admin-pin"] = adminSessionPin;
  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  let data = null;
  if (res.status !== 204) { try { data = await res.json(); } catch (_) {} }
  if (!res.ok) {
    const err = new Error((data && data.error) || tTr("serverError", { s: res.status }));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
function isOpen(id) {
  return document.getElementById(id).classList.contains("open");
}
// İki dokunuşla onay (yanlışlıkla iptal/bitirmeyi önler)
function confirmTap(btn, confirmText) {
  if (btn.dataset.confirming === "1") return true;
  btn.dataset.confirming = "1";
  btn.dataset.label = btn.textContent;
  btn.textContent = confirmText;
  btn.classList.add("confirm");
  setTimeout(() => {
    if (!btn.isConnected) return;
    btn.dataset.confirming = "";
    btn.textContent = btn.dataset.label;
    btn.classList.remove("confirm");
  }, 3500);
  return false;
}

// ---------- Durum ----------
let staffSession = staffLoadJson(STAFF_SESSION_KEY); // { token, employee:{id,name}, shift:{id,branch,startedAt} }
let staffEmployees = staffLoadJson(STAFF_EMP_CACHE_KEY) || [];
let staffEmpState = staffEmployees.length ? "ok" : "loading";
let staffSelectedEmpId = null;
let staffPin = "";
let staffPendingSale = null;
let staffView = "login";
let staffTodaySales = [];
let staffSalesState = "idle";
let staffIdleSkips = 0;
let staffLoginBusy = false;
const soldTrialCodes = new Set();

function setStaffSession(sess) {
  staffSession = sess;
  staffSaveJson(STAFF_SESSION_KEY, sess);
  updateStaffButton();
  if (typeof onShortStaffSessionChange === "function") onShortStaffSessionChange();
}

function updateStaffButton() {
  const btn = document.getElementById("openStaffBtn");
  const label = document.getElementById("staffBtnLabel");
  if (!btn) return;
  if (staffSession) {
    label.textContent = tTr("staffActive", { name: shortStaffName(staffSession.employee.name) });
    btn.classList.add("active");
  } else {
    label.textContent = tTr("staffBtn");
    btn.classList.remove("active");
  }
}

// Kampanya ekranı, satış formu açıkken veri kaybını önlemek için en fazla 2 tur ertelenir
function isStaffBusy() {
  if (!isOpen("staffModal") && !isOpen("saleModal")) { staffIdleSkips = 0; return false; }
  if (staffIdleSkips >= 2) { staffIdleSkips = 0; return false; }
  staffIdleSkips++;
  return true;
}

// ---------- Personel Girişi ----------
async function loadStaffEmployees() {
  try {
    const list = await staffApi("GET", "/api/staff");
    if (Array.isArray(list)) {
      staffEmployees = list;
      staffSaveJson(STAFF_EMP_CACHE_KEY, list);
      staffEmpState = "ok";
    }
  } catch (err) {
    console.warn("Personel listesi alınamadı:", err);
    if (!staffEmployees.length) staffEmpState = "error";
  }
  if (isOpen("staffModal") && staffView === "login") renderStaffEmpGrid();
}

function renderStaffEmpGrid() {
  const grid = document.getElementById("staffEmpGrid");
  if (!staffEmployees.length) {
    grid.innerHTML = `<div class="staff-empty">${escapeHtml(tTr(staffEmpState === "error" ? "staffListErr" : "staffLoadingList"))}</div>`;
    return;
  }
  grid.innerHTML = staffEmployees.map(e => {
    const on = e.id === staffSelectedEmpId;
    const current = staffSession && staffSession.employee.id === e.id;
    return `<button type="button" class="staff-emp-btn${on ? " selected" : ""}" role="radio" aria-checked="${on}" data-emp-id="${e.id}">
      <span class="staff-emp-avatar">${escapeHtml(staffInitials(e.name))}</span>
      <span class="staff-emp-name">${escapeHtml(e.name)}</span>
      ${current ? '<span class="staff-emp-live" aria-hidden="true"></span>' : ""}
    </button>`;
  }).join("");
}

function renderPinDots() {
  document.querySelectorAll("#staffPinDots span").forEach((d, i) => d.classList.toggle("filled", i < staffPin.length));
}

function setStaffLoginError(msg) {
  const el = document.getElementById("staffLoginError");
  el.textContent = msg || "";
  el.classList.toggle("show", !!msg);
}

function showStaffLoginView({ notice, switching } = {}) {
  staffView = "login";
  staffPin = "";
  staffSelectedEmpId = null;
  renderPinDots();
  setStaffLoginError("");
  const noticeEl = document.getElementById("staffLoginNotice");
  const noticeText = notice || (staffSession ? tTr("staffCurrent", { name: staffSession.employee.name }) : "");
  noticeEl.textContent = noticeText;
  noticeEl.hidden = !noticeText;
  noticeEl.classList.toggle("warn", !!notice);
  document.getElementById("staffModalSub").textContent = tTr(switching || staffSession ? "staffModalSubSwitch" : "staffModalSubLogin");
  document.getElementById("staffBackToPanel").hidden = !(staffSession && switching);
  document.getElementById("staffLoginView").hidden = false;
  document.getElementById("staffPanelView").hidden = true;
  renderStaffEmpGrid();
}

function showStaffPanelView() {
  if (!staffSession) return showStaffLoginView();
  staffView = "panel";
  document.getElementById("staffLoginView").hidden = true;
  document.getElementById("staffPanelView").hidden = false;
  renderStaffPanel();
  loadMySales();
}

function openStaffModal(opts = {}) {
  staffPendingSale = opts.pendingSale || null;
  if (staffSession && !opts.forceLogin) showStaffPanelView();
  else showStaffLoginView({ notice: opts.notice, switching: opts.switching });
  document.getElementById("staffModal").classList.add("open");
  loadStaffEmployees();
}

function closeStaffModal() {
  document.getElementById("staffModal").classList.remove("open");
  staffPin = "";
  renderPinDots();
}

function pressStaffKey(key) {
  if (staffLoginBusy) return;
  setStaffLoginError("");
  if (key === "clear") staffPin = "";
  else if (key === "back") staffPin = staffPin.slice(0, -1);
  else if (/^\d$/.test(key) && staffPin.length < 4) staffPin += key;
  renderPinDots();
  if (staffPin.length === 4 && staffSelectedEmpId) submitStaffLogin();
}

function shakeStaffCard() {
  const card = document.querySelector("#staffModal .staff-card");
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake");
}

async function submitStaffLogin() {
  if (staffLoginBusy) return;
  if (!staffSelectedEmpId) { setStaffLoginError(tTr("staffPickName")); shakeStaffCard(); return; }
  if (staffPin.length !== 4) { setStaffLoginError(tTr("staffPinShort")); shakeStaffCard(); return; }
  const btn = document.getElementById("staffLoginBtn");
  staffLoginBusy = true;
  btn.disabled = true;
  try {
    const data = await staffApi("POST", "/api/staff/login", {
      body: {
        employeeId: staffSelectedEmpId,
        pin: staffPin,
        branch: activeBranch === "ANPA" || activeBranch === "MIGROS" ? activeBranch : null,
        previousToken: staffSession ? staffSession.token : undefined
      }
    });
    setStaffSession({ token: data.token, employee: data.employee, shift: data.shift });
    staffTodaySales = [];
    staffPin = "";
    showStaffToast(tTr("staffWelcome", { name: shortStaffName(data.employee.name) }), "ok");
    if (staffPendingSale) {
      const draft = staffPendingSale;
      staffPendingSale = null;
      closeStaffModal();
      openSaleForm(draft);
    } else {
      showStaffPanelView();
    }
  } catch (err) {
    staffPin = "";
    renderPinDots();
    if (err.status === 429 && err.data && err.data.code === "locked") setStaffLoginError(tTr("staffLocked", { m: err.data.minutes || 5 }));
    else if (err.status === 401) setStaffLoginError(tTr("staffWrongPin"));
    else if (!err.status) setStaffLoginError(tTr("staffNetErr"));
    else setStaffLoginError(err.message);
    shakeStaffCard();
  } finally {
    staffLoginBusy = false;
    btn.disabled = false;
  }
}

function handleStaffExpired(pendingSale) {
  setStaffSession(null);
  document.getElementById("saleModal").classList.remove("open");
  openStaffModal({ forceLogin: true, notice: tTr("staffExpired"), pendingSale });
}

async function endShift(btn) {
  if (!staffSession) return;
  if (!confirmTap(btn, tTr("staffEndConfirm"))) return;
  const name = staffSession.employee.name;
  const token = staffSession.token;
  setStaffSession(null);
  staffTodaySales = [];
  showStaffToast(tTr("staffEnded", { name: shortStaffName(name) }));
  showStaffLoginView();
  try { await staffApi("POST", "/api/staff/logout", { body: { token } }); } catch (_) {}
}

async function verifyStaffSession() {
  if (!staffSession) return;
  try {
    const data = await staffApi("GET", "/api/staff/me", { token: staffSession.token });
    setStaffSession({ ...staffSession, employee: data.employee, shift: data.shift });
  } catch (err) {
    if (err.status === 401) setStaffSession(null);
  }
}

// ---------- Personel Paneli ----------
function renderStaffPanel() {
  if (!staffSession) return;
  const e = staffSession.employee;
  document.getElementById("staffModalSub").textContent = tTr("staffModalSubPanel");
  document.getElementById("staffAvatar").textContent = staffInitials(e.name);
  document.getElementById("staffActiveName").textContent = e.name;
  const br = staffSession.shift && staffSession.shift.branch ? " · " + branchLabel(staffSession.shift.branch) : "";
  document.getElementById("staffActiveMeta").textContent = tTr("staffShiftMeta", { time: staffTime(staffSession.shift && staffSession.shift.startedAt), branch: br });
  renderMySales();
}

async function loadMySales() {
  if (!staffSession) return;
  if (!staffTodaySales.length) staffSalesState = "loading";
  renderMySales();
  try {
    const rows = await staffApi("GET", "/api/sales/mine", { token: staffSession.token });
    staffTodaySales = Array.isArray(rows) ? rows : [];
    staffSalesState = "ok";
  } catch (err) {
    if (err.status === 401) return handleStaffExpired(null);
    staffSalesState = "error";
  }
  renderMySales();
}

function renderMySales() {
  const list = document.getElementById("staffSalesList");
  const sum = document.getElementById("staffSummary");
  const total = staffTodaySales.reduce((a, s) => a + s.amount, 0);
  const byPay = SALE_PAYMENTS.map(p => ({
    label: tTr(p.key),
    v: staffTodaySales.filter(s => s.paymentMethod === p.id).reduce((a, s) => a + s.amount, 0)
  }));
  sum.innerHTML = `
    <div class="staff-sum-cell main"><span>${escapeHtml(tTr("staffSumTotal"))}</span><strong>${escapeHtml(formatTL(total))}</strong></div>
    <div class="staff-sum-cell"><span>${escapeHtml(tTr("staffSumCount"))}</span><strong>${staffTodaySales.length}</strong></div>
    ${byPay.map(p => `<div class="staff-sum-cell"><span>${escapeHtml(p.label)}</span><strong>${escapeHtml(formatTL(p.v))}</strong></div>`).join("")}
  `;
  if (staffSalesState === "loading" && !staffTodaySales.length) {
    list.innerHTML = `<div class="staff-empty">…</div>`;
    return;
  }
  if (staffSalesState === "error" && !staffTodaySales.length) {
    list.innerHTML = `<div class="staff-empty">${escapeHtml(tTr("staffSalesErr"))}</div>`;
    return;
  }
  if (!staffTodaySales.length) {
    list.innerHTML = `<div class="staff-empty">${escapeHtml(tTr("staffNoSales"))}</div>`;
    return;
  }
  list.innerHTML = staffTodaySales.map(s => `
    <div class="staff-sale-row">
      <div class="staff-sale-time">${escapeHtml(staffTime(s.createdAt))}</div>
      <div class="staff-sale-info">
        <strong><bdi>${escapeHtml(s.productCode && s.productCode !== s.productName ? s.productCode + " — " + s.productName : s.productName)}</bdi></strong>
        <span>${escapeHtml(saleDetailText(s))} · ${escapeHtml(branchLabel(s.branch))} · ${escapeHtml(paymentLabel(s.paymentMethod))}</span>
      </div>
      <div class="staff-sale-amount">${escapeHtml(formatTL(s.amount))}</div>
      <button type="button" class="cp-del-btn" data-cancel-sale="${s.id}">${escapeHtml(tTr("staffCancel"))}</button>
    </div>
  `).join("");
}

async function cancelSale(btn) {
  if (!staffSession) return;
  if (!confirmTap(btn, tTr("staffCancelConfirm"))) return;
  btn.disabled = true;
  try {
    await staffApi("DELETE", "/api/sales/" + encodeURIComponent(btn.dataset.cancelSale), { token: staffSession.token });
    staffTodaySales = staffTodaySales.filter(s => String(s.id) !== btn.dataset.cancelSale);
    renderMySales();
    showStaffToast(tTr("staffSaleCancelled"));
  } catch (err) {
    if (err.status === 401) return handleStaffExpired(null);
    btn.disabled = false;
    showStaffToast(err.message, "err");
  }
}

// ---------- Deneme Listesi Özet Penceresi ----------
function renderTrialModal() {
  const listEl = document.getElementById("trialList");
  const footer = document.getElementById("trialFooter");
  const items = compareList.map(k => catalog.find(p => p.Kod === k)).filter(Boolean);
  Array.from(soldTrialCodes).forEach(c => { if (!compareList.includes(c)) soldTrialCodes.delete(c); });

  if (!items.length) {
    listEl.innerHTML = `<div class="staff-empty">${escapeHtml(t("trialEmpty"))}</div>`;
    footer.innerHTML = "";
    return;
  }
  listEl.innerHTML = items.map(p => {
    const series = getSeriesKey(p);
    const badgeClass = series === "DELUX" ? "delux" : (series === "LUX" ? "lux" : "");
    const sold = soldTrialCodes.has(p.Kod);
    const enc = encodeURIComponent(p.Kod);
    return `
      <div class="trial-item${sold ? " sold" : ""}">
        <div class="trial-item-main">
          <div class="trial-item-top">
            <span class="code-badge ${badgeClass}">${escapeHtml(p.Kod)}</span>
            ${sold ? `<span class="trial-sold">${escapeHtml(t("trialSold"))}</span>` : ""}
          </div>
          <div class="trial-item-name">${escapeHtml(p.Muadil)}</div>
          <div class="trial-item-family">✦ ${escapeHtml(p.KokuAilesi)}</div>
          <div class="stock-group">${getStockBadgeHtml("Anpa", p.ANPA)}${getStockBadgeHtml("Migros", p.MIGROS)}</div>
        </div>
        <div class="trial-item-actions">
          <button type="button" class="trial-convert-btn" data-trial-sell="${enc}">${escapeHtml(t("trialConvert"))}</button>
          <button type="button" class="trial-remove-btn" data-trial-remove="${enc}">${escapeHtml(t("trialRemove"))}</button>
        </div>
      </div>`;
  }).join("");

  const n = items.length;
  footer.innerHTML = `
    ${n === 2 || n === 3 ? `<button type="button" class="trial-convert-btn wide" data-trial-sell-all="1">${escapeHtml(t(n === 2 ? "trialConvertAll2" : "trialConvertAll3"))}</button>` : ""}
    <button type="button" class="trial-remove-btn" data-trial-clear="1">${escapeHtml(t("trialClear"))}</button>
  `;
}

function perfumeDraft(items) {
  const rank = { CLASSIC: 0, LUX: 1, DELUX: 2 };
  const series = items.map(getSeriesKey).reduce((a, b) => (rank[b] > rank[a] ? b : a), "CLASSIC");
  const campaign = items.length === 3 ? "UC_AL_IKI_ODE" : (items.length === 2 ? "IKINCI_YARI" : "TEK");
  return {
    type: "parfum",
    lockedType: true,
    items: items.map(p => ({ code: p.Kod, name: p.Muadil })),
    code: items.map(p => p.Kod).join(" + "),
    name: items.map(p => p.Muadil).join(" + "),
    volume: "50 ML",
    series,
    campaign,
    fromTrial: items.map(p => p.Kod)
  };
}

function handleTrialClick(e) {
  const sell = e.target.closest("[data-trial-sell]");
  if (sell) {
    const item = catalog.find(p => p.Kod === decodeURIComponent(sell.dataset.trialSell));
    if (item) requestSale(perfumeDraft([item]));
    return;
  }
  if (e.target.closest("[data-trial-sell-all]")) {
    const items = compareList.map(k => catalog.find(p => p.Kod === k)).filter(Boolean);
    if (items.length) requestSale(perfumeDraft(items));
    return;
  }
  const rm = e.target.closest("[data-trial-remove]");
  if (rm) {
    toggleCompare(decodeURIComponent(rm.dataset.trialRemove));
    if (!compareList.length) document.getElementById("compareModal").classList.remove("open");
    else renderTrialModal();
    return;
  }
  if (e.target.closest("[data-trial-clear]")) {
    compareList.length = 0;
    soldTrialCodes.clear();
    updateCompareDock();
    renderCatalog();
    document.getElementById("compareModal").classList.remove("open");
  }
}

// ---------- Hızlı Satış Formu ----------
let saleDraft = null;

function requestSale(draft) {
  if (!staffSession) {
    openStaffModal({ forceLogin: true, notice: tTr("staffNeedLogin"), pendingSale: draft });
    return;
  }
  openSaleForm(draft);
}

function defaultSaleBranch() {
  if (activeBranch === "ANPA" || activeBranch === "MIGROS") return activeBranch;
  if (staffSession && staffSession.shift && staffSession.shift.branch) return staffSession.shift.branch;
  const last = staffLoadJson(STAFF_LAST_BRANCH_KEY);
  return last === "ANPA" || last === "MIGROS" ? last : "";
}

function openSaleForm(draft) {
  if (!staffSession) return requestSale(draft);
  saleDraft = Object.assign({
    type: "cihaz",
    lockedType: false,
    items: null,
    code: "",
    name: "",
    volume: "50 ML",
    series: "CLASSIC",
    campaign: "TEK",
    qty: 1,
    unitPrice: null,
    productId: "",
    payment: "",
    amount: null,
    amountTouched: false,
    fromTrial: null,
    returnToPanel: false
  }, draft);
  saleDraft.branch = draft.branch || defaultSaleBranch();
  document.getElementById("salePerfumeCode").value = saleDraft.lockedType ? "" : (saleDraft.type === "parfum" ? saleDraft.code : "");
  document.getElementById("saleOtherName").value = saleDraft.type !== "parfum" ? saleDraft.name : "";
  setSaleMsg("");
  recomputeSaleAmount(true);
  renderSaleForm();
  document.getElementById("saleModal").classList.add("open");
}

function closeSaleForm() {
  document.getElementById("saleModal").classList.remove("open");
  if (saleDraft && saleDraft.returnToPanel && staffSession) {
    saleDraft = null;
    openStaffModal();
    return;
  }
  saleDraft = null;
}

function saleListPrice() {
  const d = saleDraft;
  if (!d) return null;
  if (d.type === "parfum") {
    const row = (SERIES_PRICES[d.series] || SERIES_PRICES.CLASSIC).find(r => r.ml === d.volume);
    const camp = SALE_CAMPAIGNS.find(c => c.id === d.campaign) || SALE_CAMPAIGNS[0];
    return row ? row[camp.priceField] : null;
  }
  if (d.unitPrice != null && !isNaN(d.unitPrice)) return Math.round(d.unitPrice * d.qty * 100) / 100;
  return null;
}

function recomputeSaleAmount(force) {
  if (!saleDraft) return;
  if (saleDraft.amountTouched && !force) return;
  const lp = saleListPrice();
  saleDraft.amount = lp;
  saleDraft.amountTouched = false;
  document.getElementById("saleAmount").value = lp != null ? String(lp).replace(".", ",") : "";
}

function segHtml(options, value, attr) {
  return options.map(o => `<button type="button" class="sale-seg-btn${o.id === value ? " active" : ""}" aria-pressed="${o.id === value}" ${attr}="${escapeHtml(o.id)}">${escapeHtml(o.label)}</button>`).join("");
}

function renderSaleForm() {
  const d = saleDraft;
  if (!d) return;
  const isPerfume = d.type === "parfum";
  const form = document.getElementById("saleForm");
  form.classList.toggle("is-perfume", isPerfume);

  document.getElementById("saleModalTitle").textContent = tTr(d.lockedType ? "saleTitleConvert" : "saleTitle");
  document.getElementById("saleModalSub").textContent = staffSession ? tTr("saleBy", { name: staffSession.employee.name }) : "";

  // Ürün türü (yalnızca Hızlı Satış'ta)
  document.getElementById("saleTypeGroup").hidden = d.lockedType;
  document.getElementById("saleTypeSeg").innerHTML = segHtml(SALE_TYPES.map(x => ({ id: x.id, label: tTr(x.key) })), d.type, "data-sale-type");

  // Deneme listesinden gelen parfüm kartı
  const card = document.getElementById("salePerfumeCard");
  if (d.lockedType && d.items) {
    card.hidden = false;
    card.innerHTML = d.items.map(it => {
      const item = catalog.find(p => p.Kod === it.code);
      const s = item ? getSeriesKey(item) : "";
      const cls = s === "DELUX" ? "delux" : (s === "LUX" ? "lux" : "");
      return `<div class="sale-product-line"><span class="code-badge ${cls}">${escapeHtml(it.code)}</span><span>${escapeHtml(it.name)}</span></div>`;
    }).join("");
  } else {
    card.hidden = true;
    card.innerHTML = "";
  }

  document.getElementById("salePerfumePick").hidden = !(isPerfume && !d.lockedType);
  document.getElementById("saleOtherPick").hidden = isPerfume;

  if (!isPerfume) {
    const sel = document.getElementById("saleOtherProduct");
    const products = d.type === "diger" ? [] : categoryProducts.filter(p => p.category === d.type);
    sel.hidden = products.length === 0;
    sel.innerHTML = `<option value="">${escapeHtml(tTr("saleProductPick"))}</option>` +
      products.map(p => `<option value="${p.id}"${String(p.id) === String(d.productId) ? " selected" : ""}>${escapeHtml(p.name)}${p.price ? " — " + escapeHtml(p.price) : ""}</option>`).join("");
    document.getElementById("saleQtyVal").textContent = d.qty;
  }

  document.getElementById("saleVolumeSeg").innerHTML = segHtml(SALE_VOLUMES.map(v => ({ id: v, label: v.replace(" ML", " ml") })), d.volume, "data-sale-volume");
  document.getElementById("saleSeriesSeg").innerHTML = segHtml(SALE_SERIES.map(s => ({ id: s, label: s.charAt(0) + s.slice(1).toLowerCase() })), d.series, "data-sale-series");
  document.getElementById("saleCampaignSeg").innerHTML = segHtml(SALE_CAMPAIGNS.map(c => ({ id: c.id, label: tTr(c.key) })), d.campaign, "data-sale-campaign");
  document.getElementById("saleBranchSeg").innerHTML = segHtml(SALE_BRANCHES, d.branch, "data-sale-branch");
  document.getElementById("salePaymentSeg").innerHTML = segHtml(SALE_PAYMENTS.map(p => ({ id: p.id, label: tTr(p.key) })), d.payment, "data-sale-payment");

  renderSaleHint();
}

function renderSaleHint() {
  const hint = document.getElementById("saleAmountHint");
  const lp = saleListPrice();
  if (lp == null) { hint.innerHTML = ""; return; }
  const cur = parseAmount(document.getElementById("saleAmount").value);
  const differs = !isNaN(cur) && Math.abs(cur - lp) > 0.001;
  hint.innerHTML = `<span>${escapeHtml(tTr("saleListPrice", { p: formatTL(lp) }))}</span>` +
    (differs ? ` <button type="button" class="staff-link-btn" id="saleResetPrice">${escapeHtml(tTr("saleResetPrice"))}</button>` : "");
}

function setSaleMsg(text, kind) {
  const el = document.getElementById("saleMsg");
  el.textContent = text || "";
  el.className = "cp-form-msg" + (kind ? " " + kind : "");
}

function applyPerfumeCode(value) {
  const code = String(value || "").trim();
  const item = catalog.find(p => normalizeTr(p.Kod) === normalizeTr(code));
  saleDraft.code = item ? item.Kod : code;
  saleDraft.name = item ? item.Muadil : code;
  if (item) {
    saleDraft.series = getSeriesKey(item);
    recomputeSaleAmount(true);
    renderSaleForm();
  }
}

function handleSaleFormClick(e) {
  const d = saleDraft;
  if (!d) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.saleType) {
    if (d.type === b.dataset.saleType) return;
    d.type = b.dataset.saleType;
    d.productId = "";
    d.unitPrice = null;
    d.qty = 1;
    d.code = "";
    d.name = "";
    document.getElementById("saleOtherName").value = "";
    document.getElementById("salePerfumeCode").value = "";
    recomputeSaleAmount(true);
  } else if (b.dataset.saleVolume) {
    d.volume = b.dataset.saleVolume; recomputeSaleAmount(true);
  } else if (b.dataset.saleSeries) {
    d.series = b.dataset.saleSeries; recomputeSaleAmount(true);
  } else if (b.dataset.saleCampaign) {
    d.campaign = b.dataset.saleCampaign; recomputeSaleAmount(true);
  } else if (b.dataset.saleBranch) {
    d.branch = b.dataset.saleBranch;
  } else if (b.dataset.salePayment) {
    d.payment = b.dataset.salePayment;
  } else if (b.id === "saleQtyMinus" || b.id === "saleQtyPlus") {
    d.qty = Math.min(99, Math.max(1, d.qty + (b.id === "saleQtyPlus" ? 1 : -1)));
    recomputeSaleAmount(false);
  } else if (b.id === "saleResetPrice") {
    recomputeSaleAmount(true);
  } else {
    return;
  }
  setSaleMsg("");
  renderSaleForm();
}

async function submitSale(e) {
  e.preventDefault();
  const d = saleDraft;
  if (!d) return;
  if (!staffSession) return handleStaffExpired(d);

  if (d.type === "parfum" && !d.lockedType) applyPerfumeCode(document.getElementById("salePerfumeCode").value);
  if (d.type !== "parfum") d.name = document.getElementById("saleOtherName").value.trim();

  if (!(d.name || d.code)) return setSaleMsg(tTr("saleErrProduct"), "err");
  if (!d.branch) return setSaleMsg(tTr("saleErrBranch"), "err");
  const amount = parseAmount(document.getElementById("saleAmount").value);
  if (!(amount > 0)) return setSaleMsg(tTr("saleErrAmount"), "err");
  if (!d.payment) return setSaleMsg(tTr("saleErrPayment"), "err");

  const typeDef = SALE_TYPES.find(x => x.id === d.type);
  const body = {
    productType: d.type === "parfum" ? "parfum" : "urun",
    productCode: d.type === "parfum" ? d.code : "",
    productName: d.name || d.code,
    category: d.type === "parfum" ? "Parfüm" : I18N.tr[typeDef ? typeDef.key : "typeDiger"],
    volume: d.volume,
    series: d.series,
    campaign: d.campaign,
    quantity: d.qty,
    amount,
    branch: d.branch,
    paymentMethod: d.payment
  };

  const btn = document.getElementById("saleSubmitBtn");
  btn.disabled = true;
  btn.textContent = tTr("saleSaving");
  try {
    const row = await staffApi("POST", "/api/sales", { body, token: staffSession.token });
    staffSaveJson(STAFF_LAST_BRANCH_KEY, d.branch);
    staffTodaySales.unshift(row);
    (d.fromTrial || []).forEach(c => soldTrialCodes.add(c));
    showStaffToast(tTr("saleSaved", { amount: formatTL(row.amount) }), "ok");
    closeSaleForm();
    if (isOpen("compareModal")) renderTrialModal();
  } catch (err) {
    if (err.status === 401) return handleStaffExpired(d);
    setSaleMsg(tTr("saleErrFailed", { msg: err.status ? err.message : tTr("staffNetErr") }), "err");
  } finally {
    btn.disabled = false;
    btn.textContent = tTr("saleSave");
  }
}

// ---------- Yönetim Paneli: Personel & Satışlar ----------
let staffAdminRows = [];
let salesReportRows = [];

function openStaffAdminTab() {
  const today = todayIstanbul();
  const from = document.getElementById("salesFrom");
  const to = document.getElementById("salesTo");
  if (!from.value) from.value = today;
  if (!to.value) to.value = today;
  loadStaffAdmin();
  loadSalesReport();
}

function setStaffAdminMsg(text, kind) {
  const el = document.getElementById("staffAdminMsg");
  el.textContent = text || "";
  el.className = "cp-form-msg" + (kind ? " " + kind : "");
}

async function loadStaffAdmin() {
  const list = document.getElementById("staffAdminList");
  if (!staffAdminRows.length) list.innerHTML = `<div class="cp-admin-empty">${escapeHtml(tTr("saEmpLoading"))}</div>`;
  try {
    staffAdminRows = await staffApi("GET", "/api/staff/admin", { admin: true });
    renderStaffAdmin();
  } catch (err) {
    list.innerHTML = `<div class="cp-admin-empty">${escapeHtml(tTr("saEmpErr", { msg: err.message }))}</div>`;
  }
}

function renderStaffAdmin() {
  document.getElementById("staffAdminList").innerHTML = staffAdminRows.map(e => `
    <div class="sa-emp-row" data-emp-row="${e.id}">
      <span class="sa-emp-slot">${e.slot}</span>
      <input type="text" class="admin-input sa-emp-name" maxlength="60" value="${escapeHtml(e.name)}" placeholder="${escapeHtml(tTr("saEmpNamePh"))}" aria-label="${escapeHtml(tTr("saEmpNamePh"))}" />
      <input type="password" class="admin-input sa-emp-pin" maxlength="4" inputmode="numeric" pattern="\\d{4}" autocomplete="new-password" placeholder="${escapeHtml(tTr("saEmpPinPh"))}" aria-label="${escapeHtml(tTr("saEmpPinPh"))}" />
      <button type="button" class="btn-green" data-emp-save="${e.id}">${escapeHtml(tTr("saEmpSave"))}</button>
    </div>
  `).join("");
}

async function saveStaffAdminRow(btn) {
  const row = btn.closest("[data-emp-row]");
  const name = row.querySelector(".sa-emp-name").value.trim();
  const pin = row.querySelector(".sa-emp-pin").value.trim();
  if (!name) return setStaffAdminMsg(tTr("saEmpErr", { msg: tTr("saEmpNamePh") }), "err");
  if (pin && !/^\d{4}$/.test(pin)) return setStaffAdminMsg(tTr("saEmpErr", { msg: tTr("staffPinShort") }), "err");
  btn.disabled = true;
  try {
    const updated = await staffApi("PATCH", "/api/staff/" + btn.dataset.empSave, { admin: true, body: pin ? { name, pin } : { name } });
    staffAdminRows = staffAdminRows.map(r => (r.id === updated.id ? updated : r));
    row.querySelector(".sa-emp-pin").value = "";
    setStaffAdminMsg(tTr("saEmpSaved", { name: updated.name }), "ok");
    // Tabletteki listeyi ve aktif vardiya adını güncelle
    staffEmployees = staffEmployees.map(e => (e.id === updated.id ? { ...e, name: updated.name } : e));
    staffSaveJson(STAFF_EMP_CACHE_KEY, staffEmployees);
    if (staffSession && staffSession.employee.id === updated.id) {
      setStaffSession({ ...staffSession, employee: { ...staffSession.employee, name: updated.name } });
    }
  } catch (err) {
    setStaffAdminMsg(tTr("saEmpErr", { msg: err.message }), "err");
  } finally {
    btn.disabled = false;
  }
}

async function loadSalesReport() {
  const from = document.getElementById("salesFrom").value;
  const to = document.getElementById("salesTo").value || from;
  const branch = document.getElementById("salesBranch").value;
  const listEl = document.getElementById("salesReportList");
  const sumEl = document.getElementById("salesReportSummary");
  if (!from) return;
  sumEl.innerHTML = "";
  listEl.innerHTML = `<div class="cp-admin-empty">${escapeHtml(tTr("saLoading"))}</div>`;
  try {
    const qs = new URLSearchParams({ from, to });
    if (branch) qs.set("branch", branch);
    salesReportRows = await staffApi("GET", "/api/sales/report?" + qs.toString(), { admin: true });
    renderSalesReport();
  } catch (err) {
    salesReportRows = [];
    listEl.innerHTML = `<div class="cp-admin-empty">${escapeHtml(tTr("saErr", { msg: err.message }))}</div>`;
  }
}

function renderSalesReport() {
  const rows = salesReportRows;
  const listEl = document.getElementById("salesReportList");
  const sumEl = document.getElementById("salesReportSummary");
  if (!rows.length) {
    sumEl.innerHTML = "";
    listEl.innerHTML = `<div class="cp-admin-empty">${escapeHtml(tTr("saEmpty"))}</div>`;
    return;
  }
  const byEmp = new Map();
  rows.forEach(s => {
    const key = s.employeeId;
    if (!byEmp.has(key)) byEmp.set(key, { name: s.employeeName, count: 0, total: 0, NAKIT: 0, KART: 0, IBAN: 0 });
    const e = byEmp.get(key);
    e.name = e.name || s.employeeName;
    e.count++;
    e.total += s.amount;
    e[s.paymentMethod] = (e[s.paymentMethod] || 0) + s.amount;
  });
  const emps = Array.from(byEmp.values()).sort((a, b) => b.total - a.total);
  const grand = emps.reduce((g, e) => {
    g.count += e.count; g.total += e.total; g.NAKIT += e.NAKIT; g.KART += e.KART; g.IBAN += e.IBAN; return g;
  }, { count: 0, total: 0, NAKIT: 0, KART: 0, IBAN: 0 });

  const cell = v => `<td class="num">${escapeHtml(formatTL(v))}</td>`;
  sumEl.innerHTML = `
    <div class="sa-table-wrap">
      <table class="data-table sa-table">
        <thead><tr>
          <th>${escapeHtml(tTr("saColEmployee"))}</th><th>${escapeHtml(tTr("saColCount"))}</th>
          ${SALE_PAYMENTS.map(p => `<th>${escapeHtml(tTr(p.key))}</th>`).join("")}
          <th>${escapeHtml(tTr("saColTotal"))}</th>
        </tr></thead>
        <tbody>
          ${emps.map(e => `<tr><td><strong>${escapeHtml(e.name)}</strong></td><td>${e.count}</td>${cell(e.NAKIT)}${cell(e.KART)}${cell(e.IBAN)}<td class="num"><strong>${escapeHtml(formatTL(e.total))}</strong></td></tr>`).join("")}
          <tr class="sa-total-row"><td>${escapeHtml(tTr("saGrandTotal"))}</td><td>${grand.count}</td>${cell(grand.NAKIT)}${cell(grand.KART)}${cell(grand.IBAN)}<td class="num">${escapeHtml(formatTL(grand.total))}</td></tr>
        </tbody>
      </table>
    </div>`;

  listEl.innerHTML = `
    <div class="sa-table-wrap sa-list-wrap">
      <table class="data-table sa-table">
        <thead><tr>
          <th>${escapeHtml(tTr("saColDate"))}</th><th>${escapeHtml(tTr("saColBranch"))}</th><th>${escapeHtml(tTr("saColEmployee"))}</th>
          <th>${escapeHtml(tTr("saColProduct"))}</th><th>${escapeHtml(tTr("saColDetail"))}</th><th>${escapeHtml(tTr("saColPayment"))}</th><th>${escapeHtml(tTr("saColAmount"))}</th>
        </tr></thead>
        <tbody>
          ${rows.map(s => `<tr>
            <td class="nowrap">${escapeHtml(staffTime(s.createdAt, true))}</td>
            <td>${escapeHtml(branchLabel(s.branch))}</td>
            <td>${escapeHtml(s.employeeName)}</td>
            <td><bdi>${escapeHtml(s.productCode && s.productCode !== s.productName ? s.productCode + " — " + s.productName : s.productName)}</bdi></td>
            <td>${escapeHtml(saleDetailText(s))}</td>
            <td>${escapeHtml(paymentLabel(s.paymentMethod))}</td>
            <td class="num"><strong>${escapeHtml(formatTL(s.amount))}</strong></td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
    ${rows.length >= 2000 ? `<div class="cp-admin-empty">${escapeHtml(tTr("saLimitNote"))}</div>` : ""}`;
}

function downloadSalesCsv() {
  if (!salesReportRows.length) return;
  const esc = v => {
    const s = String(v == null ? "" : v);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const tr = I18N.tr;
  const head = ["Tarih", "Saat", "Şube", "Çalışan", "Ürün Kodu", "Ürün Adı", "Kategori", "Hacim", "Seri", "Kampanya", "Adet", "Tutar (TL)", "Ödeme Yöntemi"];
  const campTr = id => { const c = SALE_CAMPAIGNS.find(x => x.id === id); return c ? tr[c.key] : ""; };
  const payTr = id => { const p = SALE_PAYMENTS.find(x => x.id === id); return p ? tr[p.key] : id; };
  const lines = salesReportRows.slice().reverse().map(s => {
    const d = new Date(s.createdAt);
    return [
      d.toLocaleDateString("tr-TR", { timeZone: STAFF_TZ }),
      d.toLocaleTimeString("tr-TR", { timeZone: STAFF_TZ, hour: "2-digit", minute: "2-digit" }),
      branchLabel(s.branch), s.employeeName, s.productCode, s.productName, s.category,
      s.volume, s.series, campTr(s.campaign), s.quantity,
      String(s.amount).replace(".", ","), payTr(s.paymentMethod)
    ].map(esc).join(";");
  });
  const csv = "﻿" + [head.join(";")].concat(lines).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `aromabar-satislar-${document.getElementById("salesFrom").value}_${document.getElementById("salesTo").value}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- Dil değişiminde yenile ----------
function refreshStaffUi() {
  updateStaffButton();
  if (isOpen("staffModal")) {
    if (staffView === "panel") renderStaffPanel();
    else {
      const sw = !document.getElementById("staffBackToPanel").hidden;
      document.getElementById("staffModalSub").textContent = tTr(sw || staffSession ? "staffModalSubSwitch" : "staffModalSubLogin");
      renderStaffEmpGrid();
    }
  }
  if (isOpen("saleModal")) renderSaleForm();
  if (staffAdminRows.length) renderStaffAdmin();
  if (document.querySelector('[data-admin-panel="staff"]:not([hidden])')) renderSalesReport();
}

// ---------- Olaylar ----------
document.addEventListener("DOMContentLoaded", () => {
  updateStaffButton();
  verifyStaffSession();

  document.getElementById("openStaffBtn").addEventListener("click", () => openStaffModal());
  document.getElementById("closeStaffModal").addEventListener("click", closeStaffModal);
  document.getElementById("staffEmpGrid").addEventListener("click", e => {
    const b = e.target.closest("[data-emp-id]");
    if (!b) return;
    staffSelectedEmpId = Number(b.dataset.empId);
    setStaffLoginError("");
    renderStaffEmpGrid();
    if (staffPin.length === 4) submitStaffLogin();
  });
  document.getElementById("staffKeypad").addEventListener("click", e => {
    const b = e.target.closest("[data-key]");
    if (b) pressStaffKey(b.dataset.key);
  });
  document.getElementById("staffLoginBtn").addEventListener("click", submitStaffLogin);
  document.getElementById("staffBackToPanel").addEventListener("click", showStaffPanelView);
  document.getElementById("staffSwitchBtn").addEventListener("click", () => showStaffLoginView({ switching: true }));
  document.getElementById("staffEndBtn").addEventListener("click", e => endShift(e.currentTarget));
  document.getElementById("staffRefreshSales").addEventListener("click", loadMySales);
  document.getElementById("staffQuickSaleBtn").addEventListener("click", () => {
    closeStaffModal();
    openSaleForm({ returnToPanel: true });
  });
  document.getElementById("staffSalesList").addEventListener("click", e => {
    const b = e.target.closest("[data-cancel-sale]");
    if (b) cancelSale(b);
  });

  // Fiziksel klavye ile PIN girişi
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (isOpen("saleModal")) closeSaleForm();
      else if (isOpen("staffModal")) closeStaffModal();
      return;
    }
    if (!isOpen("staffModal") || staffView !== "login" || isOpen("saleModal")) return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (/^\d$/.test(e.key)) { pressStaffKey(e.key); e.preventDefault(); }
    else if (e.key === "Backspace") { pressStaffKey("back"); e.preventDefault(); }
    else if (e.key === "Enter") { submitStaffLogin(); e.preventDefault(); }
  });

  document.getElementById("trialList").addEventListener("click", handleTrialClick);
  document.getElementById("trialFooter").addEventListener("click", handleTrialClick);

  document.getElementById("closeSaleModal").addEventListener("click", closeSaleForm);
  document.getElementById("saleForm").addEventListener("click", handleSaleFormClick);
  document.getElementById("saleForm").addEventListener("submit", submitSale);
  document.getElementById("saleAmount").addEventListener("input", () => {
    if (saleDraft) saleDraft.amountTouched = true;
    setSaleMsg("");
    renderSaleHint();
  });
  document.getElementById("saleOtherProduct").addEventListener("change", e => {
    if (!saleDraft) return;
    const p = categoryProducts.find(x => String(x.id) === e.target.value);
    saleDraft.productId = e.target.value;
    saleDraft.unitPrice = p && p.price ? parseAmount(p.price) : null;
    if (saleDraft.unitPrice != null && isNaN(saleDraft.unitPrice)) saleDraft.unitPrice = null;
    if (p) document.getElementById("saleOtherName").value = p.name;
    recomputeSaleAmount(true);
    renderSaleHint();
  });
  const codeInput = document.getElementById("salePerfumeCode");
  codeInput.addEventListener("change", () => saleDraft && applyPerfumeCode(codeInput.value));
  codeInput.addEventListener("focus", () => {
    const dl = document.getElementById("salePerfumeCodes");
    if (dl.childElementCount !== catalog.length) {
      dl.innerHTML = catalog.map(p => `<option value="${escapeHtml(p.Kod)}">${escapeHtml(p.Muadil)}</option>`).join("");
    }
  });

  // Satış formu başka bir yoldan kapanırsa (arka plana dokunma, kampanya ekranı) taslak temizlenir
  new MutationObserver(() => {
    if (!isOpen("saleModal")) saleDraft = null;
  }).observe(document.getElementById("saleModal"), { attributes: true, attributeFilter: ["class"] });

  // Etkinlik olduğunda kampanya ekranı erteleme sayacını sıfırla
  document.addEventListener("pointerdown", () => { staffIdleSkips = 0; }, { passive: true, capture: true });

  // Kampanya ekranından dönüldüğünde PIN girişi ve bekleyen satış temizlenir
  document.getElementById("idleScreen").addEventListener("click", () => {
    staffPin = "";
    staffPendingSale = null;
    saleDraft = null;
    soldTrialCodes.clear();
    renderPinDots();
  });

  // Yönetim Paneli
  document.getElementById("staffAdminList").addEventListener("click", e => {
    const b = e.target.closest("[data-emp-save]");
    if (b) saveStaffAdminRow(b);
  });
  document.getElementById("salesReportBtn").addEventListener("click", loadSalesReport);
  document.getElementById("salesCsvBtn").addEventListener("click", downloadSalesCsv);
});
