import { mobileTheme } from "@/theme";
import type { AreaLiveCardData, AreaModuleKey, AreaPrototypeSpec } from "./types";

export function getAreaColorTokens(key: AreaModuleKey): {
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
    case "budget":
      return { color: mobileTheme.colors.accent, soft: mobileTheme.colors.accentSoft };
    default:
      return { color: mobileTheme.colors.textSecondary, soft: mobileTheme.colors.surfaceSoft };
  }
}

export const AREA_PROTOTYPE_SPECS: readonly AreaPrototypeSpec[] = [
  {
    id: "bento",
    label: "Bento Dashboard",
    badge: "Canlı Veri Grid",
    title: "1. Canlı Verili Modüler Bento Dashboard",
    conceptSummary:
      "Statik fihrist liste yerine, her alanın güncel durumunu (sayfa, soru, kalan bütçe) gösteren asimetrik ve zengin bilgi kutuları.",
    expertRationale:
      "Modern dashboard mimarilerinde (Apple / Linear) ölü linkler yerine canlı durum gösterilir. Kullanıcı bir alana tıklamadan önce orada ne olduğunu (% kaç bitti, sıradaki ne) anında kavrar.",
    uxAdvantage: "Sıfır tıklamayla anlık durum farkındalığı; ölü liste sendromunu yok eder.",
    accessParadigm: "Sayfa İçi Grid",
    bestFor: "Günün tüm alanlarını tek ekranda analitik olarak görmek isteyenler.",
    benchmarkRef: "Apple Health & Linear Projects Matrix",
    icon: "grid-outline",
  },
  {
    id: "dock",
    label: "Yüzen Thumb-Dock",
    badge: "Her Ekranda Kısayol",
    title: "2. Her Ekranda Erişilebilir Yüzen Alt Dock",
    conceptSummary:
      "Alanları tek bir sayfaya hapsetmeyip, kullanıcının ister Bugün ister Ajanda ekranında parmak basılı tutarak açabildiği macOS/iPad tarzı yüzen dock.",
    expertRationale:
      "Fitts Kanunu: Kullanıcı bir alana zıplamak için önce alt sekmeye gidip oradan seçim yapmamalı. Doğal başparmak erişim alanında yüzen mikro dock, gezinme adımlarını 1 dokunuşa (~0.3s) indirir.",
    uxAdvantage: "Global erişim: Sayfa değiştirmeden doğrudan herhangi bir alana ışınlanma.",
    accessParadigm: "Yüzen Dock",
    bestFor: "Farklı alanlar arasında sık geçiş yapan aktif power-user'lar.",
    benchmarkRef: "iPadOS Dock & Raycast Quick Switcher",
    icon: "browsers-outline",
  },
  {
    id: "spotlight",
    label: "Spotlight Komut Paleti",
    badge: "Akıllı Arama & Eylem",
    title: "3. Global Spotlight & Doğrudan Eylem Paleti",
    conceptSummary:
      "Tek bir arama çubuğundan hem alanlara zıplama hem de doğrudan eylem tetikleme ('+25 Soru Çöz', 'Kitaba Devam Et', 'Gider Ekle').",
    expertRationale:
      "Direct-Manipulation UI: Kullanıcı 'Alanlar' menüsünü gezinmek istemez, 'bir şey yapmak' ister. Arama çubuğu doğrudan eylemi tetikleyerek menü katmanlarını tamamen aradan çıkarır.",
    uxAdvantage: "Hızlı klavye/dokunma ile doğrudan eylem; sıfır menü dolanması.",
    accessParadigm: "Spotlight Arama",
    bestFor: "Hedefe odaklı, klavye veya hızlı arama seven kullanıcılar.",
    benchmarkRef: "Raycast Launcher & iOS Spotlight",
    icon: "search-outline",
  },
  {
    id: "widget",
    label: "Akış İçi Widget Yığını",
    badge: "Smart Stack",
    title: "4. Bugün Ekranına Gömülü Canlı Widget Yığını",
    conceptSummary:
      "Alanlar sekmesini ayrı bir hedef olmaktan çıkarıp, ana Bugün ekranının ortasına gömülü, yatay kaydırılabilir interaktif Apple Smart Stack widget'ı yapmak.",
    expertRationale:
      "Zero-Click Information: En iyi arayüz, kullanıcının aramak zorunda kalmadığı arayüzdür. Alan durumları ana akışın doğal bir parçası olarak akar ve anında tıklanabilir mini kartlar sunar.",
    uxAdvantage: "Ayrı bir sayfaya gitme ihtiyacını ortadan kaldırır; günlük akışla birleştirir.",
    accessParadigm: "Widget Stack",
    bestFor: "Günün planı ile alanlarını tek bir akışta birleştirmek isteyenler.",
    benchmarkRef: "Apple Smart Stack & Todoist Home Widgets",
    icon: "albums-outline",
  },
  {
    id: "radar",
    label: "Yaşam Çarkı Radarı",
    badge: "Life Wheel",
    title: "5. Yaşam Çarkı & Gelişim Radarı",
    conceptSummary:
      "Kişisel gelişimdeki 'Wheel of Life' metodolojisini referans alarak 7 alanı dengeli bir dairesel radar ve denge skoru olarak sunma.",
    expertRationale:
      "Holistic Growth Psychology: Kişi sadece sınav veya sadece spor yapmaz; hayat bir dengedir. Radar görseli, hangi alanın ihmal edildiğini ve hangisinin önde gittiğini sezgisel olarak hissettirir.",
    uxAdvantage: "Kullanıcıya gelişim dengesi ve öz-farkındalık kazandıran görsel derinlik.",
    accessParadigm: "Yaşam Çemberi",
    bestFor: "Tüm hayat alanlarında bütünsel denge ve koçluk arayanlar.",
    benchmarkRef: "WHOOP Strain Balance & Wheel of Life Coaching",
    icon: "disc-outline",
  },
  {
    id: "stories",
    label: "Story Halkaları",
    badge: "Mikro Hikayeler",
    title: "6. Hikaye Halkaları & Üst Mikro Şerit",
    conceptSummary:
      "Instagram Stories tarzı üst şerit: 7 alanın tamamlanma durumunu renkli mikro halkalarla gösterir, dokunulduğunda günün hikaye özeti açılır.",
    expertRationale:
      "Sosyal medya UX alışkanlığı: Kullanıcılar dairesel durum halkalarını saniyeler içinde taramaya alışıktır. Sıfır dikey alan kaybıyla ekranın en tepesinde 7 alanın nabzını sunar.",
    uxAdvantage: "Dikeyde neredeyse hiç yer kaplamadan 7 alanın anlık nabzını gösterir.",
    accessParadigm: "Story Halkaları",
    bestFor: "Ekran ferahlığını seven ve hızlı durum taraması isteyenler.",
    benchmarkRef: "Instagram Highlights & Strava Daily Circles",
    icon: "ellipse-outline",
  },
  {
    id: "rail",
    label: "Split Category Rail",
    badge: "Tablet / Pro UI",
    title: "7. Sol Dikey Kategori Rayı & Dinamik Sahne",
    conceptSummary:
      "Sol tarafta dikey ince 7 alan ikon rayı; solda seçilen alana göre sağdaki sahne sayfa yenilenmeden anında o alanın merkezine dönüşür.",
    expertRationale:
      "Master-Detail Ergonomics: Sayfa geçiş animasyonları bilişsel odağı kesintiye uğratır. Split-Rail yaklaşımı, kullanıcının ekrandan hiç kopmadan tüm alanları tek dokunuşla incelemesini sağlar.",
    uxAdvantage: "Sıfır yükleme süresi hissi; anında modül değiştirme.",
    accessParadigm: "Split Rail",
    bestFor: "Aynı oturumda birden çok alanı hızlıca denetlemek isteyenler.",
    benchmarkRef: "Slack Workspace Rail & Notion Sidebar Navigation",
    icon: "reorder-three-outline",
  },
  {
    id: "skill_tree",
    label: "Oyunlaştırılmış Ağaç",
    badge: "Skill Tree / RPG",
    title: "8. Gelişim Beceri Ağacı & Seviye Haritası",
    conceptSummary:
      "Her alanı bir beceri dalı (Zihin, Beden, Ruh, Disiplin) olarak konumlandırıp seviye (Lv.5), XP çubukları ve günlük seri alevleri ile sunma.",
    expertRationale:
      "Gamification & Dopamine Loops (Duolingo / Habitica): İlerlemenin sayısallaştırılması ve görsel seviyeler kullanıcıda günlük alışkanlığı koruma motivasyonunu 3 kat artırır.",
    uxAdvantage: "İçsel motivasyon, seviye atlama heyecanı ve seri sadakati yaratır.",
    accessParadigm: "Oyunlaştırılmış Ağaç",
    bestFor: "Oyunlaştırma, rozetler ve seviye atlamayı motive edici bulanlar.",
    benchmarkRef: "Duolingo Skill Tree & Habitica RPG Dashboard",
    icon: "trophy-outline",
  },
  {
    id: "peek_drawer",
    label: "Pull-Down Peek Perdesi",
    badge: "Hızlı Kontrol Perdesi",
    title: "9. Hızlı Alan Kontrol Perdesi (Peek HUD)",
    conceptSummary:
      "Herhangi bir ekranda üstten hafifçe aşağı kaydırıldığında inen Android Bildirim / iOS Kontrol Merkezi benzeri kompakt alan kartları.",
    expertRationale:
      "Transient UI (Geçici Arayüz): Kullanıcı mevcut işini bırakmadan bir bilgiye göz atıp geri dönmek ister. Peek Drawer, tam ekran gezinmeyi gereksiz kılar.",
    uxAdvantage: "İşi bölmeden hızlıca bir alana göz atıp (peek) geri dönebilme.",
    accessParadigm: "Peek Çekmecesi",
    bestFor: "Başka ekrandayken anlık bir alan verisine bakmak isteyenler.",
    benchmarkRef: "iOS Control Center & Android Quick Settings",
    icon: "download-outline",
  },
  {
    id: "timeline_matrix",
    label: "Zaman Akış Matrisi",
    badge: "Günün Ritmi",
    title: "10. Zamana Duyarlı Alan Öncelik Matrisi",
    conceptSummary:
      "Alanları günün saat dilimleriyle ilişkilendiren akıllı matris (Sabah: Spor & Rutin, Öğlen: Ders & Sınav, Akşam: Kitap & İbadet).",
    expertRationale:
      "Cognitive Contextual Filtering: Sabah saat 08:00'de kitap analizi göstermek bilişsel gürültüdür. Saate göre önceliklendirme, kullanıcının o an ihtiyaç duyduğu alanı ilk sıraya çıkarır.",
    uxAdvantage: "Gereksiz seçenekleri eleyerek karar yorgunluğunu sıfıra indirir.",
    accessParadigm: "Zaman Matrisi",
    bestFor: "Günün saatlerine göre planlı ve ritmik yaşayanlar.",
    benchmarkRef: "Google Pixel At a Glance & Things 3 Today/Evening Filter",
    icon: "time-outline",
  },
] as const;

export const LIVE_AREAS_DATA: readonly AreaLiveCardData[] = [
  {
    key: "exams",
    title: "Sınav Hazırlığı",
    shortLabel: "Sınav",
    category: "study",
    icon: "school-outline",
    description: "Hedef: TYT-AYT İlk 10.000",
    statValue: "40 / 60",
    statLabel: "Bugünkü Soru",
    progressPercent: 67,
    streakDays: 14,
    quickActionLabel: "+ Soru Çöz",
    timeSlot: "afternoon",
    level: 5,
    xp: 280,
    nextLevelXp: 400,
    lastActivity: "TYT Matematik · 25 soru",
    route: "/exams",
  },
  {
    key: "library",
    title: "Kitaplar & Okuma",
    shortLabel: "Kitap",
    category: "growth",
    icon: "book-outline",
    description: "Atomik Alışkanlıklar",
    statValue: "s. 142 / 320",
    statLabel: "Sayfa İlerlemesi",
    progressPercent: 44,
    streakDays: 21,
    quickActionLabel: "+ Okuma Kaydet",
    timeSlot: "evening",
    level: 4,
    xp: 190,
    nextLevelXp: 250,
    lastActivity: "Dün akşam 18 sayfa",
    route: "/library",
  },
  {
    key: "sports",
    title: "Spor & Egzersiz",
    shortLabel: "Spor",
    category: "health",
    icon: "fitness-outline",
    description: "Haftalık Hedef: 4 Seans",
    statValue: "3 / 4",
    statLabel: "Haftalık Seans",
    progressPercent: 75,
    streakDays: 8,
    quickActionLabel: "+ Antrenman Başlat",
    timeSlot: "morning",
    level: 3,
    xp: 140,
    nextLevelXp: 200,
    lastActivity: "Sabah 5.2 km koşu",
    route: "/sports",
  },
  {
    key: "courses",
    title: "Dersler & Akademi",
    shortLabel: "Dersler",
    category: "study",
    icon: "calendar-outline",
    description: "Yarın: Algoritmalar Ödevi",
    statValue: "3 Ders",
    statLabel: "Bugünkü Program",
    progressPercent: 100,
    streakDays: 5,
    quickActionLabel: "Programı Aç",
    timeSlot: "morning",
    level: 3,
    xp: 110,
    nextLevelXp: 180,
    lastActivity: "Veri Yapıları tamamlandı",
    route: "/courses",
  },
  {
    key: "language",
    title: "Yabancı Dil",
    shortLabel: "Dil",
    category: "growth",
    icon: "language-outline",
    description: "İngilizce B2-C1 & Almanca A2",
    statValue: "25 dk",
    statLabel: "Günün Pratiği",
    progressPercent: 83,
    streakDays: 19,
    quickActionLabel: "+ Kelime Çalış",
    timeSlot: "afternoon",
    level: 4,
    xp: 220,
    nextLevelXp: 300,
    lastActivity: "Shadowing 15 dk",
    route: "/language",
  },
  {
    key: "islam",
    title: "İslami Gelişim",
    shortLabel: "İslami",
    category: "spirit",
    icon: "moon-outline",
    description: "14. Cüz · Hatim Takibi",
    statValue: "5 / 5 Vakit",
    statLabel: "Günlük Namaz",
    progressPercent: 100,
    streakDays: 45,
    quickActionLabel: "+ Cüz / Zikir",
    timeSlot: "evening",
    level: 6,
    xp: 450,
    nextLevelXp: 500,
    lastActivity: "İkindi kılındı · 10 sayfa tilavet",
    route: "/islam",
  },
  {
    key: "budget",
    title: "Bütçe & Harcamalar",
    shortLabel: "Bütçe",
    category: "finance",
    icon: "wallet-outline",
    description: "Aylık Kalan: ₺4.250",
    statValue: "%62",
    statLabel: "Aylık Harcama Limiti",
    progressPercent: 62,
    streakDays: 30,
    quickActionLabel: "+ Gider Ekle",
    timeSlot: "evening",
    level: 2,
    xp: 80,
    nextLevelXp: 150,
    lastActivity: "Öğle yemeği ₺140",
    route: "/budget",
  },
];
