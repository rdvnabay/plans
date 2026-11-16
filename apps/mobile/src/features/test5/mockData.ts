import type { Ionicons } from "@expo/vector-icons";
import { mobileTheme } from "@/theme";
import type { PlanAreaKey, PlanAreaMeta, Prototype5Spec } from "./types";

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
    id: "bento",
    label: "Bento Matris",
    badge: "Spatial UI",
    title: "Bento Dock & Bağlamsal Kart Matrisi",
    conceptSummary:
      "Alanları tekdüze butonlar yerine hiyerarşik, asimetrik ve zengin durum rozetleri içeren Apple / Linear tarzı Bento kutuları olarak sunar.",
    uxHighlight:
      "Kullanıcı soyut bir alan adı yerine güncel odağını (örn: 'Atomik Alışkanlıklar s.140' veya 'TYT Matematik') doğrudan kartın üzerinde görerek karar verir.",
    philosophy: "Görsel derinlik, bağlamsal bilgi önceliği ve mekansal gruplama.",
    cognitiveLoad: "Düşük",
    speedRating: "⭐⭐⭐⭐⭐",
    bestFor: "Görsel zenginlik ve anlık durum farkındalığı isteyen kullanıcılar.",
    icon: "grid-outline",
  },
  {
    id: "dial",
    label: "Radyal Lens",
    badge: "Thumb Wheel",
    title: "Odak Çarkı & Ergonomik Radyal Lens",
    conceptSummary:
      "Tek başparmakla (ergonomik thumb-zone) yatay döndürülebilen, merkezde devleşen odak lensi ve haptik kaydırma hissi.",
    uxHighlight:
      "Merkezdeki lens seçildiğinde altında alt başlıklar akıcı birer damla olarak belirir; tek elle kullanımı en konforlu yaklaşımdır.",
    philosophy: "Fitts kanunu, tek el ergonomisi ve dokunsal odaklama (Focus Lens).",
    cognitiveLoad: "Minimal",
    speedRating: "⭐⭐⭐⭐",
    bestFor: "Mobil hareket halindeyken tek elle hızlı plan oluşturanlar.",
    icon: "disc-outline",
  },
  {
    id: "intent",
    label: "Akıllı Niyet",
    badge: "Predictive AI",
    title: "Niyet Öncelikli & Zamana Duyarlı Akıllı Güverte",
    conceptSummary:
      "Günün saatine ve kullanıcının geçmiş rutinlerine göre 1 tıkla hazır plan öneren akıllı asistan kartı ve mod filtreleri.",
    uxHighlight:
      "'Saat 21:00 · Kitap Vakti: 25 sayfa planla' gibi tek dokunuşla tüm formu (alan + süre + hedef) dolduran kestirme.",
    philosophy: "Öngörücü yapay zeka, sıfır karar yorgunluğu ve niyet yönlendirmesi.",
    cognitiveLoad: "Minimal",
    speedRating: "⭐⭐⭐⭐⭐",
    bestFor: "Her gün benzer saatlerde benzer rutinleri olan verimlilik odaklılar.",
    icon: "sparkles-outline",
  },
  {
    id: "accordion",
    label: "Akordeon Akış",
    badge: "Inline Drawer",
    title: "Kademeli Açılım & Sıfır-Modal Akordeon",
    conceptSummary:
      "Seçilen alanın kendi gövdesi içinde aşağıya doğru yumuşakça açılarak alt öğeleri ve hedefleri formun içine entegre etmesi.",
    uxHighlight:
      "Modal içinde ikinci bir seçici/picker açmadan tüm alt kategori ve ders seçimini tek bir organik katmanda tamamlar.",
    philosophy: "Progressive Disclosure (Kademeli Açıklık) ve modal derinliğini sıfırlama.",
    cognitiveLoad: "Dengeli",
    speedRating: "⭐⭐⭐⭐",
    bestFor: "Detaylı alt konu ve kitap seçimi yapan, modal karmaşasından kaçınanlar.",
    icon: "layers-outline",
  },
  {
    id: "hud",
    label: "Komut Çubuğu",
    badge: "Power-User HUD",
    title: "Kompakt Komut Şeridi & Nano Segment Bar",
    conceptSummary:
      "Formun 1/3'lük alanını ekranın sadece %12'sine sıkıştırarak kalan form alanlarına maksimum ferahlık bırakan profesyonel dock.",
    uxHighlight: "Ekranı kaydırmaya gerek bırakmayan ultra kompakt düzen; profesyonel klavye ve hızlı geçiş mimarisi.",
    philosophy: "Superhuman / Raycast minimalist hız ve bilgi yoğunluğu dengesi.",
    cognitiveLoad: "Düşük",
    speedRating: "⭐⭐⭐⭐⭐",
    bestFor: "Çok hızlı ve arka arkaya plan oluşturan deneyimli kullanıcılar.",
    icon: "terminal-outline",
  },
] as const;

export const PLAN_AREAS: readonly PlanAreaMeta[] = [
  {
    key: "exams",
    label: "Sınav Çalışması",
    shortLabel: "Sınav",
    icon: "school-outline",
    description: "Soru çözümü, deneme ve konu çalışması",
    quickStat: "Bugün 40 Soru bekliyor",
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
    description: "Kitap, makale ve kurgu dışı okumalar",
    quickStat: "Atomik Alışkanlıklar · s.142",
    defaultUnit: "sayfa",
    defaultAmount: 20,
    subItems: [
      { id: "book_1", title: "Atomik Alışkanlıklar", subtitle: "James Clear · Kaldığın: s.142 / 320", badge: "Aktif" },
      { id: "book_2", title: "Derin Çalışma (Deep Work)", subtitle: "Cal Newport · Kaldığın: s.58 / 260" },
      { id: "book_3", title: "Sapiens: İnsan Türünün Kısa Tarihi", subtitle: "Yuval Noah Harari · s.210 / 412" },
      { id: "book_4", title: "Bilinçaltının Gücü", subtitle: "Joseph Murphy · Yeni Başlandı" },
    ],
  },
  {
    key: "sports",
    label: "Spor & Egzersiz",
    shortLabel: "Spor",
    icon: "fitness-outline",
    description: "Kardiyo, fitness, koşu ve mobilite",
    quickStat: "Bu hafta 3 seans yapıldı",
    defaultUnit: "dk",
    defaultAmount: 45,
    subItems: [
      { id: "sport_run", title: "Açık Hava Koşusu", subtitle: "Hedef: 5.0 km tempo koşusu", badge: "Kardiyo" },
      { id: "sport_fit", title: "Fitness / Ağırlık", subtitle: "Göğüs & Kol Rutini" },
      { id: "sport_hiit", title: "HIIT & Core Egzersizi", subtitle: "30 dk yoğun aralıklı" },
      { id: "sport_yoga", title: "Esneme & Yoga", subtitle: "Akşam rahatlama seansı" },
    ],
  },
  {
    key: "courses",
    label: "Dersler & Akademi",
    shortLabel: "Dersler",
    icon: "calendar-outline",
    description: "Okul, üniversite ve online kurslar",
    quickStat: "Yarın Algoritmalar ödevi var",
    defaultUnit: "dk",
    defaultAmount: 50,
    subItems: [
      { id: "crs_algo", title: "Veri Yapıları & Algoritmalar", subtitle: "Graf Teorisi ve Ağaçlar", badge: "Ödev" },
      { id: "crs_db", title: "Veri Tabanı Sistemleri", subtitle: "SQL İleri Düzey Sorgular" },
      { id: "crs_eng", title: "Mühendislik Matematiği", subtitle: "Diferansiyel Denklemler" },
    ],
  },
  {
    key: "language",
    label: "Yabancı Dil",
    shortLabel: "Dil",
    icon: "language-outline",
    description: "Kelime, dinleme ve konuşma pratiği",
    quickStat: "18 günlük seri korunuyor",
    defaultUnit: "dk",
    defaultAmount: 25,
    subItems: [
      {
        id: "lang_en_spk",
        title: "İngilizce Konuşma (Shadowing)",
        subtitle: "TED Talks 15 dk sesli taklit",
        badge: "B2-C1",
      },
      { id: "lang_de_voc", title: "Almanca Kelime Tekrarı", subtitle: "A2 Anki 40 kelime destesi" },
      { id: "lang_en_lis", title: "İngilizce Podcast Dinleme", subtitle: "NPR Planet Money" },
    ],
  },
  {
    key: "islam",
    label: "İslami Gelişim",
    shortLabel: "İslami",
    icon: "moon-outline",
    description: "Kuran, ezber, meal ve günlük evrad",
    quickStat: "Günün cüzü: 14. Cüz",
    defaultUnit: "sayfa",
    defaultAmount: 10,
    subItems: [
      { id: "isl_quran", title: "Kuran-ı Kerim Tilaveti", subtitle: "14. Cüz · 10 sayfa tilavet", badge: "Günlük" },
      { id: "isl_meal", title: "Kuran Meali & Tefsir", subtitle: "Mülk Suresi tefsir okuması" },
      { id: "isl_zikr", title: "Akşam Zikirleri & Evrad", subtitle: "Günün tesbihatı" },
      { id: "isl_hadis", title: "Riyazü's Salihin", subtitle: "3 Hadis-i Şerif mütalaası" },
    ],
  },
  {
    key: "general",
    label: "Genel Görev / Serbest",
    shortLabel: "Genel",
    icon: "create-outline",
    description: "Kişisel işler, projeler ve serbest planlar",
    quickStat: "Doğrudan başlık yazılabilir",
    defaultUnit: "dk",
    defaultAmount: 30,
    subItems: [
      { id: "gen_review", title: "Haftalık Öncelik Planlaması", subtitle: "Ajanda ve hedef kontrolü" },
      { id: "gen_inbox", title: "E-posta & Mesaj Temizliği", subtitle: "Inbox Zero seansı" },
      { id: "gen_clean", title: "Çalışma Masası Düzeni", subtitle: "Masa & oda toparlama" },
    ],
  },
] as const;

export type QuickIntentPreset = {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  areaKey: PlanAreaKey;
  subItemId: string;
  duration: number;
  target: string;
  tag: string;
};

export const QUICK_INTENT_PRESETS: readonly QuickIntentPreset[] = [
  {
    id: "intent_deep_study",
    title: "Derin Sınav Seansı",
    icon: "school-outline",
    areaKey: "exams",
    subItemId: "tyt_mat",
    duration: 50,
    target: "40 soru",
    tag: "Yoğun Odak",
  },
  {
    id: "intent_night_read",
    title: "Gece Kitap Okuması",
    icon: "book-outline",
    areaKey: "library",
    subItemId: "book_1",
    duration: 30,
    target: "20 sayfa",
    tag: "Akşam Rutini",
  },
  {
    id: "intent_fast_workout",
    title: "Kardiyo & Terleme",
    icon: "fitness-outline",
    areaKey: "sports",
    subItemId: "sport_run",
    duration: 40,
    target: "5.0 km",
    tag: "Enerji",
  },
  {
    id: "intent_language_boost",
    title: "Hızlı Dil Pratiği",
    icon: "language-outline",
    areaKey: "language",
    subItemId: "lang_en_spk",
    duration: 25,
    target: "15 dk",
    tag: "Süreklilik",
  },
];
