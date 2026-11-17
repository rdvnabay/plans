import type { AgendaLabCategory, AgendaLabEvent, AgendaLabUrgency, AgendaPrototypeSpec } from "./types";

export const LAB_MONTH_NAMES = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

export const LAB_SHORT_MONTH_NAMES = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

const WEEKDAY_SHORT = ["PAZ", "PZT", "SAL", "ÇAR", "PER", "CUM", "CMT"];

export const AGENDA_PROTOTYPE_SPECS: AgendaPrototypeSpec[] = [
  {
    id: "horizon",
    label: "1. Horizon Split",
    badge: "Takvim + Akış",
    icon: "calendar-outline",
    title: "P1 · Horizon Split (İnteraktif Nokta-Matris Takvim & Odak Akışı)",
    philosophy: "Mekansal Takvim Farkındalığı & Hibrit Gün/Ay Seçimi",
    conceptSummary:
      "Mevcut ajandadaki salt metin başlığı yerine, ayın tüm günlerini ve kategori yoğunluklarını renkli noktalarla gösteren daraltılabilir bir mini-takvim matrisi sunar. Bir güne dokunulduğunda o günün kayıtlarına odaklanır; seçim kaldırıldığında tüm ayın yaklaşanlarını listeler.",
    benchmarkRef: "Fantastical · Apple Calendar · Timepage",
    uxHighlight:
      "Ayın hangi günlerinin dolu, hangi günlerinin boş olduğunu tek bakışta gösterir; yıllık modda 12 aylık ısı haritasına dönüşür.",
    cognitiveLoad: "Düşük (Görsel Haritalama)",
    interactionSpeed: "Tek Dokunuşla Gün/Ay Filtresi",
  },
  {
    id: "chronos",
    label: "2. Chronos Radar",
    badge: "Zaman Ufku",
    icon: "pulse-outline",
    title: "P2 · Chronos Radar (Aciliyet Halkaları & Zaman Omurgası)",
    philosophy: "Düz Liste Yerine Zamansal Yakınlık Kümelemesi",
    conceptSummary:
      "2 gün sonraki kritik sınav ile 25 gün sonraki faturayı aynı düz listede eşitlemek yerine, seçili ayın etkinliklerini 'Kritik Viraj (72 Saat)', 'Bu Hafta', 'Ayın İlerleyen Günleri' ve 'Tamamlananlar' olarak zaman halkalarına ayırır.",
    benchmarkRef: "Things 3 · Linear Cycles · Todoist Upcoming",
    uxHighlight:
      "Sol kenardaki kesintisiz zaman omurgası (timeline spine) ve aciliyet rozetleriyle kullanıcının 'şimdi neye odaklanmalıyım?' sorusunu anında yanıtlar.",
    cognitiveLoad: "Çok Düşük (Öncelik Odaklı)",
    interactionSpeed: "Yüksek Tarama Hızı",
  },
  {
    id: "bento",
    label: "3. Bento Pulse",
    badge: "Modüler Panel",
    icon: "grid-outline",
    title: "P3 · Bento Pulse (2x2 Asimetrik Değerlendirme Paneli & Akıllı Filtre)",
    philosophy: "Aylık Özeti Etkileşimli Filtre Kartlarına Dönüştürme",
    conceptSummary:
      "Ayrı istatistik kartı ve ayrı filtre çipleri kullanmak yerine, ayın değerlendirmesini üstte 4 modüler Bento kutusunda birleştirir (Sıradaki Kritik Kayıt, Aylık Fatura Yükü ₺, Akademik Sınav/Ödev, Tamamlama Oranı). Bento kutularının kendisi doğrudan kategori filtresi olarak çalışır.",
    benchmarkRef: "Apple Journal · Notion Dashboards · Copilot Money",
    uxHighlight:
      "Mükerrer filtre barlarını ortadan kaldırır; istatistik kartının kendisine dokunarak ilgili alanı filtreleme imkanı verir.",
    cognitiveLoad: "Dengeli (Dashboard Hissi)",
    interactionSpeed: "Bento Kutusu = Doğrudan Filtre",
  },
  {
    id: "swimlanes",
    label: "4. Haftalık Kulvar",
    badge: "4 Hafta Şeridi",
    icon: "layers-outline",
    title: "P4 · Weekly Swimlanes (Aylık 4 Hafta Kulvarı & Dönem İlerlemesi)",
    philosophy: "Ayı Yönetilebilir Haftalık Dilimlere Bölme",
    conceptSummary:
      "30 günlük bir ayı tek bir uzun liste olarak sunmak yerine 1. Hafta, 2. Hafta, 3. Hafta ve 4. Hafta kulvarlarına böler. Üstteki yoğunluk barından belirli bir haftaya odaklanılabilir veya tüm haftalar adım adım incelenebilir.",
    benchmarkRef: "Amie Calendar · Sunsama · Trello Timeline",
    uxHighlight: "Ay içindeki iş yükü dengesizliğini (ör. 2. haftada sınav/fatura yığılmasını) anında görünür kılar.",
    cognitiveLoad: "Düşük (Dilimlenmiş Odak)",
    interactionSpeed: "Hafta Şeridiyle Hızlı Geçiş",
  },
  {
    id: "ledger",
    label: "5. Editorial Ledger",
    badge: "Yüksek Yoğunluk",
    icon: "list-outline",
    title: "P5 · Editorial Ledger (Tipografik Ajanda Defteri & Yıllık Spark-Bar)",
    philosophy: "Sıfır Çerçeve Gürültüsü, Maksimum Bilgi Yoğunluğu",
    conceptSummary:
      "Kaba kart kutularını kaldırarak sol sütunda büyük tipografik gün/gün-adı ('18 ÇAR'), sağ sütunda ise o güne ait tüm kayıtların ince ayırıcılarla dizildiği editoryal bir ajanda defteri sunar. Üstte her zaman görünür 12 aylık mini yoğunluk çubuğu (Spark-Bar) bulunur.",
    benchmarkRef: "Notion Calendar (Cron) · Stripe Dashboard · Readwise",
    uxHighlight:
      "Aylık ve yıllık bakışı aynı ekranda birleştirir; kaydırma yapmadan tek ekranda 2 kat daha fazla etkinliği ferahça gösterir.",
    cognitiveLoad: "Minimum Görsel Gürültü",
    interactionSpeed: "Tek Ekranda Yıl + Ay Hakimiyeti",
  },
];

function makeLabEvent(params: {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<AgendaLabCategory, "all">;
  categoryLabel: string;
  areaTitle: string;
  icon: AgendaLabEvent["icon"];
  year: number;
  month: number;
  day: number;
  timeLabel: string;
  amount?: number;
  isCompleted?: boolean;
}): AgendaLabEvent {
  const now = new Date();
  const maxDay = new Date(params.year, params.month + 1, 0).getDate();
  const safeDay = Math.min(maxDay, Math.max(1, params.day));
  const dueDate = new Date(params.year, params.month, safeDay, 12, 0, 0);
  const dueTimestamp = dueDate.getTime();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0).getTime();
  const diffDays = Math.round((dueTimestamp - startOfToday) / (1000 * 60 * 60 * 24));

  let remainingLabel = "";
  let urgency: AgendaLabUrgency = "normal";

  if (diffDays < 0) {
    remainingLabel = `${Math.abs(diffDays)} gün önce`;
    urgency = "normal";
  } else if (diffDays === 0) {
    remainingLabel = "Bugün";
    urgency = "critical";
  } else if (diffDays === 1) {
    remainingLabel = "Yarın";
    urgency = "critical";
  } else if (diffDays <= 3) {
    remainingLabel = `${diffDays} gün kaldı`;
    urgency = "critical";
  } else if (diffDays <= 7) {
    remainingLabel = `${diffDays} gün kaldı`;
    urgency = "warning";
  } else {
    remainingLabel = `${diffDays} gün kaldı`;
    urgency = "normal";
  }

  const weekOfMonth: 1 | 2 | 3 | 4 = safeDay <= 7 ? 1 : safeDay <= 14 ? 2 : safeDay <= 21 ? 3 : 4;

  const weekdayShort = WEEKDAY_SHORT[dueDate.getDay()] ?? "GÜN";
  const monthName = LAB_MONTH_NAMES[dueDate.getMonth()] ?? "";
  const dateLabel = `${safeDay} ${monthName}`;

  return {
    id: params.id,
    title: params.title,
    subtitle: params.subtitle,
    category: params.category,
    categoryLabel: params.categoryLabel,
    areaTitle: params.areaTitle,
    icon: params.icon,
    year: dueDate.getFullYear(),
    month: dueDate.getMonth(),
    day: safeDay,
    weekdayShort,
    dateLabel,
    timeLabel: params.timeLabel,
    dueTimestamp,
    daysRemaining: diffDays,
    remainingLabel,
    urgency,
    weekOfMonth,
    amount: params.amount,
    isCompleted: Boolean(params.isCompleted),
  };
}

export function createInitialLabEvents(): AgendaLabEvent[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const maxDay = new Date(year, month + 1, 0).getDate();
  const clamp = (d: number) => Math.min(maxDay, Math.max(1, d));

  const nextMonthYear = month === 11 ? year + 1 : year;
  const nextMonth = (month + 1) % 12;

  const prevMonthYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;

  const list: AgendaLabEvent[] = [
    // --- İçinde Bulunduğumuz Ay: Erken Hafta (Tamamlanmış Örnekler) ---
    makeLabEvent({
      id: "lab-cur-0",
      title: "Aylık Kira & Aidat Transferi",
      subtitle: "Konut giderleri otomatik ödeme",
      category: "bill",
      categoryLabel: "Fatura",
      areaTitle: "Bütçe & Finans",
      icon: "home-outline",
      year,
      month,
      day: clamp(Math.max(1, today - 5)),
      timeLabel: "09:30",
      amount: 14500,
      isCompleted: true,
    }),
    makeLabEvent({
      id: "lab-cur-1",
      title: "Veri Yapıları Laboratuvar Quiz #2",
      subtitle: "Ağaçlar ve Graf Algoritmaları",
      category: "exam",
      categoryLabel: "Sınav",
      areaTitle: "Akademi & Dersler",
      icon: "school-outline",
      year,
      month,
      day: clamp(Math.max(2, today - 2)),
      timeLabel: "11:00",
      isCompleted: true,
    }),

    // --- İçinde Bulunduğumuz Ay: Yaklaşan Kritik & Aktif Kayıtlar ---
    makeLabEvent({
      id: "lab-cur-2",
      title: "Haftalık Hedef Değerlendirme & Planlama",
      subtitle: "Gelecek haftanın odak blokları ve bütçe kontrolü",
      category: "calendar",
      categoryLabel: "Takvim",
      areaTitle: "Zaman & Rutinler",
      icon: "calendar-outline",
      year,
      month,
      day: clamp(today + 1),
      timeLabel: "20:00",
    }),
    makeLabEvent({
      id: "lab-cur-3",
      title: "TurkNet Fiber İnternet Faturası",
      subtitle: "1000 Mbps Ev İnterneti · Son Ödeme",
      category: "bill",
      categoryLabel: "Fatura",
      areaTitle: "Bütçe & Finans",
      icon: "receipt-outline",
      year,
      month,
      day: clamp(today + 2),
      timeLabel: "23:59",
      amount: 399,
    }),
    makeLabEvent({
      id: "lab-cur-4",
      title: "Algoritmalar ve Karmaşıklık Ara Sınavı",
      subtitle: "Derslik D-204 · Dinamik Programlama & Açgözlü Yöntemler",
      category: "exam",
      categoryLabel: "Sınav",
      areaTitle: "Akademi & Dersler",
      icon: "school-outline",
      year,
      month,
      day: clamp(today + 3),
      timeLabel: "10:30",
    }),
    makeLabEvent({
      id: "lab-cur-5",
      title: "Yapay Zeka & Derin Öğrenme Proje Teslimi",
      subtitle: "Bilgisayar Mühendisliği · Model Eğitim Raporu",
      category: "homework",
      categoryLabel: "Ödev",
      areaTitle: "Akademi & Dersler",
      icon: "document-text-outline",
      year,
      month,
      day: clamp(today + 5),
      timeLabel: "23:59",
    }),
    makeLabEvent({
      id: "lab-cur-6",
      title: "Spotify & Bulut Depolama Abonelikleri",
      subtitle: "Dijital servisler aylık yenileme",
      category: "bill",
      categoryLabel: "Fatura",
      areaTitle: "Bütçe & Finans",
      icon: "card-outline",
      year,
      month,
      day: clamp(today + 8),
      timeLabel: "12:00",
      amount: 189.9,
    }),
    makeLabEvent({
      id: "lab-cur-7",
      title: "Aylık Kitap & Okuma Hedefi Gözden Geçirme",
      subtitle: "Kütüphane modülü aylık özet kontrolü",
      category: "calendar",
      categoryLabel: "Takvim",
      areaTitle: "Zaman & Rutinler",
      icon: "book-outline",
      year,
      month,
      day: clamp(today + 11),
      timeLabel: "21:00",
    }),

    // --- Sonraki Ay ---
    makeLabEvent({
      id: "lab-next-1",
      title: "Elektrik & Doğalgaz Enerji Faturası",
      subtitle: "Kış dönemi konut fatura ödemesi",
      category: "bill",
      categoryLabel: "Fatura",
      areaTitle: "Bütçe & Finans",
      icon: "flash-outline",
      year: nextMonthYear,
      month: nextMonth,
      day: 5,
      timeLabel: "18:00",
      amount: 820,
    }),
    makeLabEvent({
      id: "lab-next-2",
      title: "İşletim Sistemleri Çekirdek Modülü Ödevi",
      subtitle: "Bellek yönetimi simülasyonu kod teslimi",
      category: "homework",
      categoryLabel: "Ödev",
      areaTitle: "Akademi & Dersler",
      icon: "code-slash-outline",
      year: nextMonthYear,
      month: nextMonth,
      day: 12,
      timeLabel: "23:59",
    }),
    makeLabEvent({
      id: "lab-next-3",
      title: "Veri Tabanı Yönetim Sistemleri Finali",
      subtitle: "Amfi-1 · SQL, İndeksleme ve Normalizasyon",
      category: "exam",
      categoryLabel: "Sınav",
      areaTitle: "Akademi & Dersler",
      icon: "school-outline",
      year: nextMonthYear,
      month: nextMonth,
      day: 19,
      timeLabel: "09:30",
    }),
    makeLabEvent({
      id: "lab-next-4",
      title: "Yıl Sonu Bütçe & Hedef Kapanış Değerlendirmesi",
      subtitle: "Yıllık performans özeti ve yeni dönem vizyonu",
      category: "calendar",
      categoryLabel: "Takvim",
      areaTitle: "Zaman & Rutinler",
      icon: "sparkles-outline",
      year: nextMonthYear,
      month: nextMonth,
      day: 28,
      timeLabel: "20:30",
    }),

    // --- Önceki Ay ---
    makeLabEvent({
      id: "lab-prev-1",
      title: "Güz Dönemi Ders Kayıt & Program Onayı",
      subtitle: "Akademik danışman onayı ve ders seçimi",
      category: "calendar",
      categoryLabel: "Takvim",
      areaTitle: "Zaman & Rutinler",
      icon: "calendar-outline",
      year: prevMonthYear,
      month: prevMonth,
      day: 14,
      timeLabel: "10:00",
      isCompleted: true,
    }),
  ];

  list.sort((a, b) => a.dueTimestamp - b.dueTimestamp);
  return list;
}
