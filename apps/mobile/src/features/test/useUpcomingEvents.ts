import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import { addDaysToKey, fromDateKey, getWeekDateKeys, toDateKey } from "@personalhub/shared";
import type {
  AgendaAreaConfig,
  AgendaAreaKey,
  AgendaCalendarCell,
  AgendaPeriodMode,
  AgendaWeekDayCell,
  EventUrgency,
  UpcomingEventCategory,
  UpcomingEventItem,
  YearlyMonthSummary,
} from "./types";

const TEST_EVENTS_STORAGE_KEY = "@personalhub/agenda_test_events_v2";
const TEST_COMPLETED_STORAGE_KEY = "@personalhub/agenda_test_completed_v2";

export const MONTH_NAMES: readonly string[] = [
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

export const SHORT_MONTH_NAMES: readonly string[] = [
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

const WEEKDAY_SHORT_BY_JS_DAY: readonly string[] = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export const CALENDAR_WEEKDAYS: readonly string[] = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export const AREA_CONFIGS: Record<AgendaAreaKey, AgendaAreaConfig> = {
  academy: {
    key: "academy",
    title: "Akademi & Dersler",
    subtitle: "Sınav tarihleri ve ödev teslimleri",
    icon: "school-outline",
  },
  budget: {
    key: "budget",
    title: "Bütçe & Finans",
    subtitle: "Faturalar ve düzenli abonelikler",
    icon: "receipt-outline",
  },
  calendar: {
    key: "calendar",
    title: "Zaman & Rutinler",
    subtitle: "Haftalık planlar ve takvim etkinlikleri",
    icon: "calendar-outline",
  },
  general: {
    key: "general",
    title: "Genel",
    subtitle: "Diğer hatırlatıcılar ve etkinlikler",
    icon: "sparkles-outline",
  },
};

const AREA_ORDER: readonly AgendaAreaKey[] = ["academy", "budget", "calendar", "general"];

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
  dayNumber: number;
  shortMonthLabel: string;
  weekdayShort: string;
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
  const monthIdx = d.getMonth();
  const month = MONTH_NAMES[monthIdx] ?? "";
  const shortMonthLabel = (SHORT_MONTH_NAMES[monthIdx] ?? "").toLocaleUpperCase("tr-TR");
  const weekdayShort = WEEKDAY_SHORT_BY_JS_DAY[d.getDay()] ?? "";
  const yearSuffix = d.getFullYear() !== now.getFullYear() ? ` ${d.getFullYear()}` : "";
  const dateLabel = `${day} ${month}${yearSuffix}`;

  return {
    remainingText,
    urgency,
    dateLabel,
    dayNumber: day,
    shortMonthLabel,
    weekdayShort,
  };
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
    dayNumber: timing.dayNumber,
    shortMonthLabel: timing.shortMonthLabel,
    weekdayShort: timing.weekdayShort,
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

  const clampDay = (offset: number): number => Math.min(daysInCurrentMonth, today + offset);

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
  const todayKey = toDateKey(now);

  const [periodMode, setPeriodModeState] = useState<AgendaPeriodMode>("month");
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [weekAnchorKey, setWeekAnchorKey] = useState<string>(todayKey);
  const [isCalendarCollapsed, setIsCalendarCollapsed] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<UpcomingEventCategory>("all");

  const [eventsList, setEventsList] = useState<UpcomingEventItem[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadData(): Promise<void> {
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

  const setPeriodMode = useCallback((mode: AgendaPeriodMode) => {
    setSelectedDay(null);
    setPeriodModeState(mode);
  }, []);

  const syncMonthToAnchor = useCallback(
    (targetYear: number, targetMonth: number) => {
      if (targetYear === currentYear && targetMonth === currentMonth) {
        setWeekAnchorKey(todayKey);
      } else {
        setWeekAnchorKey(toDateKey(new Date(targetYear, targetMonth, 1, 12)));
      }
    },
    [currentMonth, currentYear, todayKey]
  );

  const shiftWeek = useCallback(
    (deltaDays: -7 | 7) => {
      const nextAnchor = addDaysToKey(weekAnchorKey, deltaDays);
      const anchorDate = fromDateKey(nextAnchor);
      setSelectedDay(null);
      setWeekAnchorKey(nextAnchor);
      setSelectedYear(anchorDate.getFullYear());
      setSelectedMonth(anchorDate.getMonth());
    },
    [weekAnchorKey]
  );

  const goToPreviousWeek = useCallback(() => {
    shiftWeek(-7);
  }, [shiftWeek]);

  const goToNextWeek = useCallback(() => {
    shiftWeek(7);
  }, [shiftWeek]);

  const goToPreviousMonth = useCallback(() => {
    setSelectedDay(null);
    const nextMonth = selectedMonth === 0 ? 11 : selectedMonth - 1;
    const nextYear = selectedMonth === 0 ? selectedYear - 1 : selectedYear;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
    syncMonthToAnchor(nextYear, nextMonth);
  }, [selectedMonth, selectedYear, syncMonthToAnchor]);

  const goToNextMonth = useCallback(() => {
    setSelectedDay(null);
    const nextMonth = selectedMonth === 11 ? 0 : selectedMonth + 1;
    const nextYear = selectedMonth === 11 ? selectedYear + 1 : selectedYear;
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
    syncMonthToAnchor(nextYear, nextMonth);
  }, [selectedMonth, selectedYear, syncMonthToAnchor]);

  const goToCurrentMonth = useCallback(() => {
    const todayDate = new Date();
    setSelectedDay(null);
    setSelectedYear(todayDate.getFullYear());
    setSelectedMonth(todayDate.getMonth());
    setWeekAnchorKey(toDateKey(todayDate));
    setPeriodModeState("month");
  }, []);

  const selectMonthInYear = useCallback(
    (monthIndex: number, yearValue?: number) => {
      const targetYear = yearValue ?? selectedYear;
      if (yearValue !== undefined) {
        setSelectedYear(yearValue);
      }
      setSelectedDay(null);
      setSelectedMonth(monthIndex);
      syncMonthToAnchor(targetYear, monthIndex);
      setIsCalendarCollapsed(false);
      setPeriodModeState("month");
    },
    [selectedYear, syncMonthToAnchor]
  );

  const goToPreviousYear = useCallback(() => {
    const nextYear = selectedYear - 1;
    setSelectedDay(null);
    setSelectedYear(nextYear);
    syncMonthToAnchor(nextYear, selectedMonth);
  }, [selectedMonth, selectedYear, syncMonthToAnchor]);

  const goToNextYear = useCallback(() => {
    const nextYear = selectedYear + 1;
    setSelectedDay(null);
    setSelectedYear(nextYear);
    syncMonthToAnchor(nextYear, selectedMonth);
  }, [selectedMonth, selectedYear, syncMonthToAnchor]);

  const goToCurrentYear = useCallback(() => {
    const nextYear = new Date().getFullYear();
    setSelectedDay(null);
    setSelectedYear(nextYear);
    syncMonthToAnchor(nextYear, selectedMonth);
  }, [selectedMonth, syncMonthToAnchor]);

  const toggleSelectDay = useCallback(
    (day: number) => {
      setWeekAnchorKey(toDateKey(new Date(selectedYear, selectedMonth, day, 12)));
      setSelectedDay(prev => (prev === day ? null : day));
    },
    [selectedMonth, selectedYear]
  );

  const selectWeekDay = useCallback(
    (cell: AgendaWeekDayCell) => {
      setWeekAnchorKey(cell.dateKey);
      const isAlreadySelected =
        selectedYear === cell.year && selectedMonth === cell.monthIndex && selectedDay === cell.dayNumber;
      setSelectedYear(cell.year);
      setSelectedMonth(cell.monthIndex);
      setSelectedDay(isAlreadySelected ? null : cell.dayNumber);
    },
    [selectedDay, selectedMonth, selectedYear]
  );

  const clearSelectedDay = useCallback(() => {
    setSelectedDay(null);
  }, []);

  const toggleCalendarCollapsed = useCallback(() => {
    setIsCalendarCollapsed(prev => !prev);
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
    setSelectedDay(null);
    void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(samples));
    void AsyncStorage.removeItem(TEST_COMPLETED_STORAGE_KEY);
  }, []);

  const clearAllEvents = useCallback(() => {
    setEventsList([]);
    setCompletedMap({});
    setSelectedDay(null);
    void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify([]));
    void AsyncStorage.removeItem(TEST_COMPLETED_STORAGE_KEY);
  }, []);

  const allEvents = useMemo(() => {
    const withCompleted = eventsList.map(ev => {
      const timing = computeEventTiming(ev.dueTimestamp);
      return {
        ...ev,
        dateLabel: timing.dateLabel,
        dayNumber: timing.dayNumber,
        shortMonthLabel: timing.shortMonthLabel,
        weekdayShort: timing.weekdayShort,
        remainingText: timing.remainingText,
        urgency: timing.urgency,
        isCompleted: completedMap[ev.id] ?? ev.isCompleted ?? false,
      };
    });

    withCompleted.sort((a, b) => a.dueTimestamp - b.dueTimestamp);
    return withCompleted;
  }, [eventsList, completedMap]);

  const periodEvents = useMemo(() => {
    const startOfToday = new Date(currentYear, currentMonth, currentDay, 0, 0, 0).getTime();

    return allEvents.filter(ev => {
      const d = new Date(ev.dueTimestamp);
      if (periodMode === "month") {
        return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
      }
      if (d.getFullYear() !== selectedYear) return false;
      if (selectedYear === currentYear) {
        return ev.dueTimestamp >= startOfToday || !ev.isCompleted;
      }
      return true;
    });
  }, [allEvents, periodMode, selectedYear, selectedMonth, currentYear, currentMonth, currentDay]);

  const weekKeys = useMemo(() => getWeekDateKeys(weekAnchorKey), [weekAnchorKey]);

  const weekCells = useMemo<AgendaWeekDayCell[]>(() => {
    return weekKeys.map((dateKey, idx) => {
      const d = fromDateKey(dateKey);
      const dayNumber = d.getDate();
      const monthIndex = d.getMonth();
      const year = d.getFullYear();
      const items = allEvents.filter(ev => {
        const evDate = new Date(ev.dueTimestamp);
        return evDate.getFullYear() === year && evDate.getMonth() === monthIndex && evDate.getDate() === dayNumber;
      });
      return {
        dateKey,
        weekdayLabel: CALENDAR_WEEKDAYS[idx] ?? "",
        dayNumber,
        monthIndex,
        year,
        isToday: dateKey === todayKey,
        isSelected: selectedYear === year && selectedMonth === monthIndex && selectedDay === dayNumber,
        items,
      };
    });
  }, [allEvents, selectedDay, selectedMonth, selectedYear, todayKey, weekKeys]);

  const calendarCells = useMemo<AgendaCalendarCell[]>(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const firstDayJs = new Date(selectedYear, selectedMonth, 1).getDay();
    const leadingEmpty = (firstDayJs + 6) % 7;

    const monthItems = allEvents.filter(ev => {
      const d = new Date(ev.dueTimestamp);
      return d.getFullYear() === selectedYear && d.getMonth() === selectedMonth;
    });

    const cells: AgendaCalendarCell[] = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push({ key: `blank-${i}`, day: null, isToday: false, items: [] });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const items = monthItems.filter(ev => ev.dayNumber === day);
      const isToday = selectedYear === currentYear && selectedMonth === currentMonth && day === currentDay;
      cells.push({ key: `day-${day}`, day, isToday, items });
    }
    return cells;
  }, [allEvents, selectedYear, selectedMonth, currentYear, currentMonth, currentDay]);

  // Takvimde bir gün seçiliyse (yalnızca aylık modda) kapsam o güne daralır
  const scopedEvents = useMemo(() => {
    if (periodMode === "month" && selectedDay !== null) {
      return periodEvents.filter(ev => ev.dayNumber === selectedDay);
    }
    return periodEvents;
  }, [periodMode, periodEvents, selectedDay]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return scopedEvents;
    return scopedEvents.filter(ev => ev.type === selectedCategory);
  }, [scopedEvents, selectedCategory]);

  const groupedEvents = useMemo(() => {
    const map: Record<AgendaAreaKey, UpcomingEventItem[]> = {
      academy: [],
      budget: [],
      calendar: [],
      general: [],
    };

    filteredEvents.forEach(item => {
      const area = getEventArea(item);
      map[area].push(item);
    });

    return AREA_ORDER.map(areaKey => ({
      config: AREA_CONFIGS[areaKey],
      items: map[areaKey],
    })).filter(group => group.items.length > 0);
  }, [filteredEvents]);

  const nextUpEvent = useMemo(() => {
    return periodEvents.find(ev => !ev.isCompleted) || periodEvents[0];
  }, [periodEvents]);

  const counts = useMemo(() => {
    const billEvents = scopedEvents.filter(e => e.type === "bill");
    const totalBillAmount = billEvents.filter(e => !e.isCompleted).reduce((acc, item) => acc + (item.amount ?? 0), 0);

    return {
      all: scopedEvents.length,
      bill: billEvents.length,
      homework: scopedEvents.filter(e => e.type === "homework").length,
      exam: scopedEvents.filter(e => e.type === "exam").length,
      calendar: scopedEvents.filter(e => e.type === "calendar").length,
      pending: scopedEvents.filter(e => !e.isCompleted).length,
      completed: scopedEvents.filter(e => e.isCompleted).length,
      totalBillAmount,
    };
  }, [scopedEvents]);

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
        isSelectedMonth: monthIdx === selectedMonth,
      };
    });
  }, [allEvents, selectedYear, selectedMonth, currentYear, currentMonth, currentDay, periodMode]);

  const isCurrentWeekSelected = weekKeys.includes(todayKey);
  const isCurrentMonthSelected = selectedYear === currentYear && selectedMonth === currentMonth;
  const isCurrentYearSelected = selectedYear === currentYear;
  const selectedMonthLabel = `${MONTH_NAMES[selectedMonth] ?? ""} ${selectedYear}`;
  const selectedYearLabel = `${selectedYear} Yılı`;
  const selectedDayLabel =
    periodMode === "month" && selectedDay !== null ? `${selectedDay} ${MONTH_NAMES[selectedMonth] ?? ""}` : null;

  const emptyState = useMemo(() => {
    if (allEvents.length === 0) {
      return {
        title: "Ajandada Henüz Etkinlik Yok",
        message: "Örnek test verilerini yükleyerek birleşik ajanda akışını deneyimleyebilirsiniz.",
        actionLabel: "Örnek Test Verilerini Yükle",
        onAction: loadSampleEvents,
      };
    }
    if (selectedDayLabel && scopedEvents.length === 0) {
      return {
        title: `${selectedDayLabel} Gününde Kayıt Yok`,
        message: `${selectedDayLabel} tarihi için kayıtlı etkinlik bulunmuyor. Gün seçimini kaldırarak tüm ayı görebilirsiniz.`,
        actionLabel: "Tüm Ayı Göster",
        onAction: clearSelectedDay,
      };
    }
    if (periodEvents.length === 0) {
      return {
        title: `${periodMode === "month" ? selectedMonthLabel : selectedYearLabel} Döneminde Kayıt Yok`,
        message:
          periodMode === "month"
            ? `${selectedMonthLabel} ayı için yaklaşan aktivite bulunmuyor. İçinde bulunduğumuz aya dönebilir veya yıllık genel bakışa geçebilirsiniz.`
            : `${selectedYearLabel} yılı için yaklaşan etkinlik bulunmuyor.`,
        actionLabel: isCurrentMonthSelected ? "Yıllık Genel Bakışa Geç" : "İçinde Bulunduğumuz Aya Dön",
        onAction: isCurrentMonthSelected ? () => setPeriodMode("year") : goToCurrentMonth,
      };
    }
    return {
      title: "Filtreye Uygun Etkinlik Yok",
      message: "Seçili kategoride etkinlik bulunmuyor. Tüm etkinlikleri görmek için filtreyi sıfırlayabilirsiniz.",
      actionLabel: "Tüm Kategorileri Göster",
      onAction: () => setSelectedCategory("all"),
    };
  }, [
    allEvents.length,
    selectedDayLabel,
    scopedEvents.length,
    periodEvents.length,
    periodMode,
    selectedMonthLabel,
    selectedYearLabel,
    isCurrentMonthSelected,
    loadSampleEvents,
    clearSelectedDay,
    setPeriodMode,
    goToCurrentMonth,
  ]);

  return {
    events: filteredEvents,
    groupedEvents,
    periodEvents,
    scopedEvents,
    allEvents,
    nextUpEvent,
    counts,
    weekCells,
    calendarCells,
    yearlyMonthSummaries,
    emptyState,
    periodMode,
    setPeriodMode,
    selectedYear,
    selectedMonth,
    selectedDay,
    selectedDayLabel,
    toggleSelectDay,
    selectWeekDay,
    clearSelectedDay,
    isCalendarCollapsed,
    toggleCalendarCollapsed,
    selectedMonthLabel,
    selectedYearLabel,
    isCurrentWeekSelected,
    isCurrentMonthSelected,
    isCurrentYearSelected,
    goToPreviousWeek,
    goToNextWeek,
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
