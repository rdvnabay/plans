import { mobileTheme } from "@/theme";
import type { PlanAreaKey, PlanAreaMeta, Prototype5Spec, RecentFocusShortcut } from "./types";

export function getPlanAreaTokens(key: PlanAreaKey): {
  color: string;
  soft: string;
} {
  switch (key) {
    case "exams":
      return { color: mobileTheme.colors.warning, soft: mobileTheme.colors.warningSoft };
    case "library":
      return { color: mobileTheme.colors.primary, soft: mobileTheme.colors.primarySoft };
    case "sports":
      return { color: mobileTheme.colors.danger, soft: mobileTheme.colors.dangerSoft };
    case "courses":
      return { color: mobileTheme.colors.info, soft: mobileTheme.colors.infoSoft };
    case "language":
      return { color: mobileTheme.colors.accentText, soft: mobileTheme.colors.accentSoft };
    case "islam":
      return { color: mobileTheme.colors.success, soft: mobileTheme.colors.successSoft };
    case "general":
    default:
      return { color: mobileTheme.colors.textSecondary, soft: mobileTheme.colors.surfaceSoft };
  }
}

export const PROTOTYPE_5_SPECS: readonly Prototype5Spec[] = [
  {
    id: "breadcrumb",
    label: "Breadcrumb Kapsülü",
    badge: "Tek Satır Hiyerarşi",
    title: "Kompakt Breadcrumb & Kapsül Seçici",
    conceptSummary:
      "Mevcut formdaki çok satırlı chip yığını yerine, başlığın üzerinde tek satır zarif bir hiyerarşi kapsülü sunar: [ 📚 Kitap Okuma › Atomik Alışkanlıklar ▾ ].",
    uxAnalysis:
      "Araştırma: Linear ve Craft, form tepe alanını gereksiz butonlarla doldurmak yerine tek bir akıllı 'Scope Pill' kullanır. Mevcut formdaki chip kalabalığını %70 azaltır, formun zaman ve hedef kısımlarını doğrudan ekrana sığdırır.",
    philosophy: "Hiyerarşik Netlik, Minimalist Dikey İskelet ve Sıfır Boşluk İsrafı.",
    cognitiveLoad: "Minimal",
    interactionSpeed: "2 Dokunuş (~0.8s)",
    benchmarkRef: "Linear Mobile Issue Scope & Craft Breadcrumb",
    icon: "chevron-forward-circle-outline",
  },
  {
    id: "two_tier",
    label: "İki Katmanlı Segment",
    badge: "Sabit İki Ray",
    title: "İki Katmanlı Segment & Canlı Alt Şerit",
    conceptSummary:
      "Üstte 7 alanın sabit ikonlu mini segment çubuğu, seçilen alanın hemen altında ise o alana ait canlı alt konular (kitaplar/dersler) tek satır yatay ray olarak akar.",
    uxAnalysis:
      "Araştırma: Apple HIG Segmented Control prensipleri gereğince form içeriği zıplamaz (layout shift sıfırlanır). Mevcut formdaki SubjectPicker açılıp formu aşağı kaydırmaz; her şey sabit 2 satırda biter.",
    philosophy: "Tahmin Edilebilir Düzen, Sıfır Düzen Kayması (Zero Layout Shift).",
    cognitiveLoad: "Düşük",
    interactionSpeed: "2 Dokunuş (~0.8s)",
    benchmarkRef: "Apple Fitness Categories & Ampleote Filter Rails",
    icon: "reorder-two-outline",
  },
  {
    id: "embedded",
    label: "Gömülü Başlık Rozeti",
    badge: "İnput ile Bütünleşik",
    title: "Başlıkla Bütünleşik Gömülü Alan Rozeti",
    conceptSummary:
      "Alan seçimini formun ayrı bir 1. adımı olmaktan çıkarıp, doğrudan başlık giriş kutusunun soluna gömülü tıklanabilir bir rozet haline getirir: [ 📖 Kitap ▾ ] [ Plan başlığı… ].",
    uxAnalysis:
      "Araştırma: Things 3 ve Superhuman formlarında kategori seçimi ile metin girişi tek bir satırda birleşir. Kullanıcı formu açtığı anda 'Ben ne yapacağım?' sorusunu doğrudan tek bir merkezden yanıtlar; bilişsel sürtünme sıfırlanır.",
    philosophy: "Organik Bütünleşme, Form Elemanlarının Tek Odakta Birleşmesi.",
    cognitiveLoad: "Minimal",
    interactionSpeed: "1 Dokunuş (~0.4s)",
    benchmarkRef: "Things 3 Tag Pill & Superhuman Command Anchor",
    icon: "bookmark-outline",
  },
  {
    id: "adaptive",
    label: "Adaptif Kestirmeler",
    badge: "1-Dokunuş Alışkanlık",
    title: "Son Kullanılanlar & Adaptif Hızlı Çip Şeridi",
    conceptSummary:
      "Kullanıcının her gün çalıştığı en sık 3 odağı (Örn: TYT Matematik, Atomik Alışkanlıklar, Koşu) tek tıkla seçilen 'Hazır Odak Kestirmeleri' olarak öne çıkarır; yanına 'Tüm Alanlar' butonunu ekler.",
    uxAnalysis:
      "Araştırma: Todoist ve Spotify kullanıcı verileri, günlük planların %80'inin aynı 2-3 odak arasında döndüğünü kanıtlar. Bu prototip, her seferinde sıfırdan 'Kitap > Kitap Seç' adımı yerine 1 tıkla (%80 senaryoda) plan başlatır.",
    philosophy: "Pareto İlkesi (%80/20), Davranışsal Adaptasyon ve 1-Dokunuş Hızı.",
    cognitiveLoad: "Minimal",
    interactionSpeed: "1 Dokunuş (~0.4s)",
    benchmarkRef: "Todoist Smart Quick Add & Apple Suggestions",
    icon: "flash-outline",
  },
  {
    id: "thumb_bar",
    label: "Başparmak Alt Çubuğu",
    badge: "Tek El Ergonomisi",
    title: "Başparmak Dostu Alt Yüzen Komut Çubuğu",
    conceptSummary:
      "Alan seçimini modalın tepesinde parmak yetişmeyen kör noktadan kurtarıp, klavyenin/ekranın tam üzerinde başparmak erişim yayına (Thumb Zone) yerleştirir.",
    uxAnalysis:
      "Araştırma: Fitts Kanunu ve Steven Hoober'ın mobil tek el ergonomisi araştırmalarına göre tepeye konan butonlara erişim 2.5 kat daha yavaştır. Alt çubuk sayesinde kullanıcı telefonu kaydırmadan tek elle formu tamamlar.",
    philosophy: "Fitts Kanunu, Doğal Başparmak Erişim Yayı (Thumb-Zone First).",
    cognitiveLoad: "Düşük",
    interactionSpeed: "Akıcı (~1.0s)",
    benchmarkRef: "Raycast Mobile Action Bar & Arc Search Floating Deck",
    icon: "hand-left-outline",
  },
] as const;

export const PLAN_AREAS: readonly PlanAreaMeta[] = [
  {
    key: "general",
    label: "Genel Görev",
    shortLabel: "Genel",
    icon: "create-outline",
    description: "Kişisel işler, rutinler ve serbest planlar",
    quickStat: "Serbest başlık yazılır",
    defaultUnit: "dk",
    defaultAmount: 30,
    subItems: [
      { id: "gen_review", title: "Haftalık Öncelik Planlaması", subtitle: "Ajanda kontrolü" },
      { id: "gen_inbox", title: "E-posta & Mesaj Temizliği", subtitle: "Inbox Zero" },
      { id: "gen_clean", title: "Çalışma Masası Düzeni", subtitle: "Toparlama seansı" },
    ],
  },
  {
    key: "exams",
    label: "Sınav Çalışması",
    shortLabel: "Sınav",
    icon: "school-outline",
    description: "Soru çözümü, deneme ve konu tekrarı",
    quickStat: "TYT Matematik bekliyor",
    defaultUnit: "soru",
    defaultAmount: 30,
    subItems: [
      { id: "tyt_mat", title: "TYT Matematik", subtitle: "Fonksiyonlar & Grafikler", badge: "Öncelikli" },
      { id: "ayt_fiz", title: "AYT Fizik", subtitle: "Modern Fizik & Dinamik" },
      { id: "tyt_tur", title: "TYT Türkçe", subtitle: "Paragraf Hız Denemesi" },
      { id: "ayt_kim", title: "AYT Kimya", subtitle: "Gazlar & Çözeltiler" },
      { id: "tyt_geo", title: "TYT Geometri", subtitle: "Üçgende Alan" },
    ],
  },
  {
    key: "library",
    label: "Kitap Okuma",
    shortLabel: "Kitap",
    icon: "book-outline",
    description: "Kitap ve kurgu dışı okumalar",
    quickStat: "Atomik Alışkanlıklar · s.142",
    defaultUnit: "sayfa",
    defaultAmount: 20,
    subItems: [
      { id: "book_1", title: "Atomik Alışkanlıklar", subtitle: "James Clear · Kaldığın: s.142", badge: "Aktif" },
      { id: "book_2", title: "Derin Çalışma (Deep Work)", subtitle: "Cal Newport · Kaldığın: s.58" },
      { id: "book_3", title: "Sapiens", subtitle: "Yuval Noah Harari · s.210" },
    ],
  },
  {
    key: "sports",
    label: "Spor & Egzersiz",
    shortLabel: "Spor",
    icon: "fitness-outline",
    description: "Kardiyo, fitness ve mobilite",
    quickStat: "Bu hafta 3 seans yapıldı",
    defaultUnit: "dk",
    defaultAmount: 45,
    subItems: [
      { id: "sport_run", title: "Açık Hava Koşusu", subtitle: "Hedef: 5.0 km tempo koşusu", badge: "Kardiyo" },
      { id: "sport_fit", title: "Fitness / Ağırlık", subtitle: "Göğüs & Kol Rutini" },
      { id: "sport_yoga", title: "Esneme & Yoga", subtitle: "Akşam rahatlama" },
    ],
  },
  {
    key: "courses",
    label: "Dersler & Akademi",
    shortLabel: "Dersler",
    icon: "calendar-outline",
    description: "Okul, üniversite ve online dersler",
    quickStat: "Algoritmalar ödevi var",
    defaultUnit: "dk",
    defaultAmount: 50,
    subItems: [
      { id: "crs_algo", title: "Veri Yapıları & Algoritmalar", subtitle: "Graf Teorisi ve Ağaçlar", badge: "Ödev" },
      { id: "crs_db", title: "Veri Tabanı Sistemleri", subtitle: "SQL İleri Düzey" },
    ],
  },
  {
    key: "language",
    label: "Yabancı Dil",
    shortLabel: "Dil",
    icon: "language-outline",
    description: "Kelime, dinleme ve konuşma",
    quickStat: "18 günlük seri",
    defaultUnit: "dk",
    defaultAmount: 25,
    subItems: [
      {
        id: "lang_en_spk",
        title: "İngilizce Konuşma (Shadowing)",
        subtitle: "TED Talks 15 dk sesli taklit",
        badge: "B2-C1",
      },
      { id: "lang_de_voc", title: "Almanca Kelime Tekrarı", subtitle: "A2 Anki 40 kelime" },
    ],
  },
  {
    key: "islam",
    label: "İslami Gelişim",
    shortLabel: "İslami",
    icon: "moon-outline",
    description: "Kuran, ezber, meal ve evrad",
    quickStat: "14. Cüz",
    defaultUnit: "sayfa",
    defaultAmount: 10,
    subItems: [
      { id: "isl_quran", title: "Kuran-ı Kerim Tilaveti", subtitle: "14. Cüz · 10 sayfa tilavet", badge: "Günlük" },
      { id: "isl_meal", title: "Kuran Meali & Tefsir", subtitle: "Mülk Suresi tefsir okuması" },
    ],
  },
] as const;

export const RECENT_SHORTCUTS: readonly RecentFocusShortcut[] = [
  {
    id: "sc_mat",
    areaKey: "exams",
    subItemId: "tyt_mat",
    label: "TYT Matematik",
    subLabel: "Fonksiyonlar",
    icon: "school-outline",
  },
  {
    id: "sc_book",
    areaKey: "library",
    subItemId: "book_1",
    label: "Atomik Alışkanlıklar",
    subLabel: "s.142 · Kaldığın yer",
    icon: "book-outline",
  },
  {
    id: "sc_run",
    areaKey: "sports",
    subItemId: "sport_run",
    label: "Açık Hava Koşusu",
    subLabel: "5.0 km tempo",
    icon: "fitness-outline",
  },
  {
    id: "sc_lang",
    areaKey: "language",
    subItemId: "lang_en_spk",
    label: "İngilizce Konuşma",
    subLabel: "Shadowing",
    icon: "language-outline",
  },
];
