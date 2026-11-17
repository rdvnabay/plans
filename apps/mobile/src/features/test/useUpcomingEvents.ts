import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import type {
  AgendaAreaKey,
  AgendaPeriodMode,
  EventUrgency,
  UpcomingEventCategory,
  UpcomingEventItem,
  YearlyMonthSummary,
} from "./types";

const TEST_EVENTS_STORAGE_KEY = "@personalhub/agenda_test_events_v2";
const TEST_COMPLETED_STORAGE_KEY = "@personalhub/agenda_test_completed_v2";

export const MONTH_NAMES = [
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

export const SHORT_MONTH_NAMES = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

export function getEventArea(event: UpcomingEventItem): AgendaAreaKey {
  if (event.type === "exam" || event.type === "homework" || event.module === "courses" || event.module === "exams") {
    return "academy";
  }
  if (event.type === "bill" || event.module === "budget") {
    return "budget";
  }
  if (event.type === "calendar" || event.module === "calendar") {
    return "calendar";
  }
  return "general";
}

export function computeEventTiming(dueTimestamp: number): {
  remainingText: string;
  urgency: EventUrgency;
  dateLabel: string;
} {
  const now = new Date();
  const diffMs = dueTimestamp - now.getTime();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let remainingText = "";
  let urgency: EventUrgency = "normal";

  if (diffMs <= 0) {
    const pastDays = Math.abs(diffDays);
    remainingText = pastDays <= 1 ? "Bugün / Geçti" : `${pastDays} gün önce`;
    urgency = "critical";
  } else if (diffHours < 24) {
    remainingText = `${Math.max(1, diffHours)} sa kaldı`;
    urgency = "critical";
  } else if (diffDays === 1) {
    remainingText = "1 gün kaldı";
    urgency = "critical";
  } else if (diffDays <= 3) {
    remainingText = `${diffDays} gün kaldı`;
    urgency = "warning";
  } else {
    remainingText = `${diffDays} gün kaldı`;
    urgency = "normal";
  }

  const d = new Date(dueTimestamp);
  const day = d.getDate();
  const month = MONTH_NAMES[d.getMonth()] ?? "";
  const yearSuffix = d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : "";
  const dateLabel = `${day} ${month}${yearSuffix}`;

  return { remainingText, urgency, dateLabel };
}

function buildEvent(
  id: string,
  module: UpcomingEventItem["module"],
  type: UpcomingEventItem["type"],
  title: string,
  subtitle: string,
  categoryLabel: string,
  dueDate: Date,
  timeLabel: string,
  icon: UpcomingEventItem["icon"],
  amount?: number
): UpcomingEventItem {
  const dueTimestamp = dueDate.getTime();
  const timing = computeEventTiming(dueTimestamp);
  return {
    id,
    module,
    type,
    title,
    subtitle,
    categoryLabel,
    dateLabel: timing.dateLabel,
    timeLabel,
    dueTimestamp,
    remainingText: timing.remainingText,
    urgency: timing.urgency,
    icon,
    amount,
    isCustom: false,
    isCompleted: false,
  };
}

export function createSampleEvents(): UpcomingEventItem[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();

  // Bu ay içinde güvenli gün hesaplayıcı (ayın sonuna taşmaması için)
  const clampDay = (offset: number) => Math.min(daysInCurrentMonth, today + offset);

  const items: UpcomingEventItem[] = [
    // --- İçinde Bulunduğumuz Ay ---
    buildEvent(
      "sample-cur-cal-1",
      "calendar",
      "calendar",
      "Haftalık Hedef Değerlendirme & Planlama",
      "Gelecek haftanın hedefleri ve bütçe gözden geçirme",
      "Takvim",
      new Date(year, month, clampDay(1), 20, 0),
      "20:00",
      "calendar-outline"
    ),
    buildEvent(
      "sample-cur-bill-1",
      "budget",
      "bill",
      "TurkNet Fiber İnternet",
      "Aylık sabit internet aboneliği",
      "Fatura",
      new Date(year, month, clampDay(2), 23, 59),
      "23:59",
      "receipt-outline",
      399
    ),
    buildEvent(
      "sample-cur-exam-1",
      "courses",
      "exam",
      "Algoritmalar ve Veri Yapıları Vizesi",
      "Derslik D-204 · 50 Soru Çoktan Seçmeli",
      "Sınav",
      new Date(year, month, clampDay(4), 10, 30),
      "10:30",
      "school-outline"
    ),
    buildEvent(
      "sample-cur-hw-1",
      "courses",
      "homework",
      "Yapay Zeka & Derin Öğrenme Projesi",
      "Bilgisayar Mühendisliği · 1. Aşama Raporu",
      "Ödev",
      new Date(year, month, clampDay(6), 23, 59),
      "23:59",
      "document-text-outline"
    ),
    buildEvent(
      "sample-cur-bill-2",
      "budget",
      "bill",
      "Spotify & Dijital Abonelikler",
      "Aile planı aylık otomatik ödeme",
      "Fatura",
      new Date(year, month, clampDay(9), 12, 0),
      "12:00",
      "card-outline",
      119.99
    ),

    // --- Sonraki Ay (veya Yılın Son Ayı) ---
    buildEvent(
      "sample-next-bill-1",
      "budget",
      "bill",
      "Elektrik & Doğalgaz Faturası",
      "Kış dönemi konut enerji ödemesi",
      "Fatura",
      new Date(year, month + 1, 5, 18, 0),
      "18:00",
      "flash-outline",
      740
    ),
    buildEvent(
      "sample-next-hw-1",
      "courses",
      "homework",
      "İşletim Sistemleri Çekirdek Modülü Ödevi",
      "Linux Kernel modül simülasyonu teslimi",
      "Ödev",
      new Date(year, month + 1, 12, 23, 59),
      "23:59",
      "code-slash-outline"
    ),
    buildEvent(
      "sample-next-exam-1",
      "courses",
      "exam",
      "Veri Tabanı Yönetim Sistemleri Final Sınavı",
      "Amfi-1 · SQL ve Normalizasyon Uygulamalı",
      "Sınav",
      new Date(year, month + 1, 19, 9, 30),
      "09:30",
      "school-outline"
    ),
    buildEvent(
      "sample-next-cal-1",
      "calendar",
      "calendar",
      "Yıl Sonu Kişisel Gelişim & Bütçe Değerlendirmesi",
      "Yıllık hedeflerin kapanışı ve yeni dönem planı",
      "Takvim",
      new Date(year, month + 1, 27, 21, 0),
      "21:00",
      "sparkles-outline"
    ),

    // --- 2 Ay Sonrası (Yeni Dönem / İleri Tarih Testi) ---
    buildEvent(
      "sample-plus2-exam-1",
      "exams",
      "exam",
      "Genel Yetenek & Yabancı Dil Deneme Sınavı",
      "Akademik dil yeterlilik hazırlık denemesi",
      "Sınav",
      new Date(year, month + 2, 10, 14, 0),
      "14:00",
      "medal-outline"
    ),
    buildEvent(
      "sample-plus2-bill-1",
      "budget",
      "bill",
      "Yıllık Bulut Sunucu & Alan Adı Yenileme",
      "Kişisel portfolyo ve proje sunucu ödemesi",
      "Fatura",
      new Date(year, month + 2, 15, 12, 0),
      "12:00",
      "cloud-outline",
      950
    ),
  ];

  // Eğer içinde bulunduğumuz ay yılın son ayı değilse ve önceki bir ay varsa,
  // aynı yıl içinde farklı ayları da yıllık genel bakışta zengin göstermek için ek kayıt:
  if (month >= 1) {
    items.push(
      buildEvent(
        "sample-prev-cal-1",
        "calendar",
        "calendar",
        "Güz Dönemi Akademik Takvim Başlangıcı",
        "Ders kayıtları ve haftalık program kurulumu",
        "Takvim",
        new Date(year, month - 1, 15, 10, 0),
        "10:00",
        "calendar-outline"
      )
    );
  }

  return items;
}

export function useUpcomingEvents() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();

  const [periodMode, setPeriodMode] = useState<AgendaPeriodMode>("month");
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedCategory, setSelectedCategory] = useState<UpcomingEventCategory>("all");

  const [eventsList, setEventsList] = useState<UpcomingEventItem[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  // AsyncStorage üzerinden kayıtlı test verilerini ve tamamlama durumlarını yükle
  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [savedEvents, savedCompleted] = await Promise.all([
          AsyncStorage.getItem(TEST_EVENTS_STORAGE_KEY),
          AsyncStorage.getItem(TEST_COMPLETED_STORAGE_KEY),
        ]);

        if (!active) return;

        if (savedEvents) {
          const parsed = JSON.parse(savedEvents) as UpcomingEventItem[];
          setEventsList(parsed);
        } else {
          const samples = createSampleEvents();
          setEventsList(samples);
          void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(samples));
        }

        if (savedCompleted) {
          setCompletedMap(JSON.parse(savedCompleted) as Record<string, boolean>);
        }
      } catch {
        if (active) {
          setEventsList(createSampleEvents());
        }
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    void loadData();

    return () => {
      active = false;
    };
  }, []);

  // Ay & Yıl Gezinme İşlevleri
  const goToPreviousMonth = useCallback(() => {
    setSelectedMonth(prevMonth => {
      if (prevMonth === 0) {
        setSelectedYear(y => y - 1);
        return 11;
      }
      return prevMonth - 1;
    });
  }, []);

  const goToNextMonth = useCallback(() => {
    setSelectedMonth(prevMonth => {
      if (prevMonth === 11) {
        setSelectedYear(y => y + 1);
        return 0;
      }
      return prevMonth + 1;
    });
  }, []);

  const goToCurrentMonth = useCallback(() => {
    const todayDate = new Date();
    setSelectedYear(todayDate.getFullYear());
    setSelectedMonth(todayDate.getMonth());
    setPeriodMode("month");
  }, []);

  const selectMonthInYear = useCallback((monthIndex: number, yearValue?: number) => {
    if (yearValue !== undefined) {
      setSelectedYear(yearValue);
    }
    setSelectedMonth(monthIndex);
    setPeriodMode("month");
  }, []);

  const goToPreviousYear = useCallback(() => {
    setSelectedYear(y => y - 1);
  }, []);

  const goToNextYear = useCallback(() => {
    setSelectedYear(y => y + 1);
  }, []);

  const goToCurrentYear = useCallback(() => {
    setSelectedYear(new Date().getFullYear());
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setCompletedMap(prev => {
      const next = { ...prev, [id]: !prev[id] };
      void AsyncStorage.setItem(TEST_COMPLETED_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const addCustomEvent = useCallback((event: UpcomingEventItem) => {
    setEventsList(prev => {
      const next = [event, ...prev];
      void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const removeCustomEvent = useCallback((id: string) => {
    setEventsList(prev => {
      const next = prev.filter(e => e.id !== id);
      void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const loadSampleEvents = useCallback(() => {
    const samples = createSampleEvents();
    setEventsList(samples);
    setCompletedMap({});
    void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(samples));
    void AsyncStorage.removeItem(TEST_COMPLETED_STORAGE_KEY);
  }, []);

  const clearAllEvents = useCallback(() => {
    setEventsList([]);
    setCompletedMap({});
    void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify([]));
    void AsyncStorage.removeItem(TEST_COMPLETED_STORAGE_KEY);
  }, []);

  // Tüm etkinlikler (zamanlama ve tamamlanma durumu hesaplanmış, tarihe göre sıralı)
  const allEvents = useMemo(() => {
    const withCompleted = eventsList.map(ev => {
      const timing = computeEventTiming(ev.dueTimestamp);
      return {
        ...ev,
        dateLabel: timing.dateLabel,
        remainingText: timing.remainingText,
        urgency: timing.urgency,
        isCompleted: completedMap[ev.id] ?? ev.isCompleted ?? false,
      };
    });

    withCompleted.sort((a, b) => a.dueTimestamp - b.dueTimestamp);
    return withCompleted;
  }, [eventsList, completedMap]);

  // Seçili Döneme (Ay veya Yıl) Ait Etkinlikler
  const periodEvents = useMemo(() => {
    const startOfToday = new Date(currentYear, currentMonth, currentDay, 0, 0, 0).getTime();

    return allEvents.filter(ev => {
      const d = new Date(ev.dueTimestamp);
      if (periodMode === "month") {
        return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
      }
      // Yıllık Genel Bakış: Seçili yıl içindeki yaklaşan etkinlikler
      // (İçinde bulunduğumuz yıldaysak bugünden itibaren veya tamamlanmamış olanlar, başka yıldaysak o yılın tümü)
      if (d.getFullYear() !== selectedYear) return false;
      if (selectedYear === currentYear) {
        return ev.dueTimestamp >= startOfToday || !ev.isCompleted;
      }
      return true;
    });
  }, [allEvents, periodMode, selectedYear, selectedMonth, currentYear, currentMonth, currentDay]);

  // Kategori filtresi uygulanmış dönem etkinlikleri
  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return periodEvents;
    return periodEvents.filter(ev => ev.type === selectedCategory);
  }, [periodEvents, selectedCategory]);

  // Seçili dönemin sıradaki en yakın tamamlanmamış etkinliği
  const nextUpEvent = useMemo(() => {
    return periodEvents.find(ev => !ev.isCompleted) || periodEvents[0];
  }, [periodEvents]);

  // Seçili dönemin sayısal istatistikleri
  const counts = useMemo(() => {
    const billEvents = periodEvents.filter(e => e.type === "bill");
    const totalBillAmount = billEvents.reduce((acc, item) => acc + (item.amount ?? 0), 0);

    return {
      all: periodEvents.length,
      bill: billEvents.length,
      homework: periodEvents.filter(e => e.type === "homework").length,
      exam: periodEvents.filter(e => e.type === "exam").length,
      calendar: periodEvents.filter(e => e.type === "calendar").length,
      pending: periodEvents.filter(e => !e.isCompleted).length,
      completed: periodEvents.filter(e => e.isCompleted).length,
      totalBillAmount,
    };
  }, [periodEvents]);

  // Yıllık Genel Bakış için 12 Ayın Dağılım Özeti
  const yearlyMonthSummaries = useMemo<YearlyMonthSummary[]>(() => {
    const startOfToday = new Date(currentYear, currentMonth, currentDay, 0, 0, 0).getTime();

    return MONTH_NAMES.map((name, monthIdx) => {
      const monthItems = allEvents.filter(ev => {
        const d = new Date(ev.dueTimestamp);
        if (d.getFullYear() !== selectedYear || d.getMonth() !== monthIdx) return false;
        if (selectedYear === currentYear && periodMode === "year") {
          return ev.dueTimestamp >= startOfToday || !ev.isCompleted;
        }
        return true;
      });

      const completedCount = monthItems.filter(e => e.isCompleted).length;
      const pendingCount = monthItems.length - completedCount;

      return {
        monthIndex: monthIdx,
        monthName: name,
        shortName: SHORT_MONTH_NAMES[monthIdx] ?? name.slice(0, 3),
        totalCount: monthItems.length,
        pendingCount,
        completedCount,
        isCurrentMonth: selectedYear === currentYear && monthIdx === currentMonth,
      };
    });
  }, [allEvents, selectedYear, currentYear, currentMonth, currentDay, periodMode]);

  const isCurrentMonthSelected = selectedYear === currentYear && selectedMonth === currentMonth;
  const isCurrentYearSelected = selectedYear === currentYear;
  const selectedMonthLabel = `${MONTH_NAMES[selectedMonth] ?? ""} ${selectedYear}`;
  const selectedYearLabel = `${selectedYear} Yılı`;

  return {
    events: filteredEvents,
    periodEvents,
    allEvents,
    nextUpEvent,
    counts,
    yearlyMonthSummaries,
    periodMode,
    setPeriodMode,
    selectedYear,
    selectedMonth,
    selectedMonthLabel,
    selectedYearLabel,
    isCurrentMonthSelected,
    isCurrentYearSelected,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    selectMonthInYear,
    goToPreviousYear,
    goToNextYear,
    goToCurrentYear,
    selectedCategory,
    setSelectedCategory,
    toggleComplete,
    addCustomEvent,
    removeCustomEvent,
    loadSampleEvents,
    clearAllEvents,
    isLoaded,
  };
}
