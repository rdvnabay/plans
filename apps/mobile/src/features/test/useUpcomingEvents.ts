import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AgendaAreaKey, EventUrgency, UpcomingEventCategory, UpcomingEventItem } from "./types";

const TEST_EVENTS_STORAGE_KEY = "@personalhub/agenda_test_events";
const TEST_COMPLETED_STORAGE_KEY = "@personalhub/agenda_test_completed";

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

const MONTH_NAMES = [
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

export function computeEventTiming(dueTimestamp: number): {
  remainingText: string;
  urgency: EventUrgency;
  dateLabel: string;
} {
  const now = Date.now();
  const diffMs = dueTimestamp - now;
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let remainingText = "";
  let urgency: EventUrgency = "normal";

  if (diffMs <= 0) {
    remainingText = "Süresi doldu";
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
  const dateLabel = `${day} ${month}`;

  return { remainingText, urgency, dateLabel };
}

export function createSampleEvents(): UpcomingEventItem[] {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const calTime = now + 1 * dayMs;
  const bill1Time = now + 2 * dayMs;
  const examTime = now + 3 * dayMs;
  const hwTime = now + 5 * dayMs;
  const bill2Time = now + 8 * dayMs;

  const calTiming = computeEventTiming(calTime);
  const bill1Timing = computeEventTiming(bill1Time);
  const examTiming = computeEventTiming(examTime);
  const hwTiming = computeEventTiming(hwTime);
  const bill2Timing = computeEventTiming(bill2Time);

  return [
    {
      id: "sample-cal-1",
      module: "calendar",
      type: "calendar",
      title: "Haftalık Hedef Değerlendirme & Planlama",
      subtitle: "Gelecek haftanın hedefleri ve bütçe gözden geçirme",
      categoryLabel: "Takvim",
      dateLabel: calTiming.dateLabel,
      timeLabel: "20:00",
      dueTimestamp: calTime,
      remainingText: calTiming.remainingText,
      urgency: calTiming.urgency,
      icon: "calendar-outline",
      isCustom: false,
    },
    {
      id: "sample-bill-1",
      module: "budget",
      type: "bill",
      title: "TurkNet Fiber İnternet",
      subtitle: "Aylık sabit internet aboneliği",
      categoryLabel: "Fatura",
      dateLabel: bill1Timing.dateLabel,
      timeLabel: "23:59",
      dueTimestamp: bill1Time,
      remainingText: bill1Timing.remainingText,
      urgency: bill1Timing.urgency,
      icon: "receipt-outline",
      amount: 399,
      isCustom: false,
    },
    {
      id: "sample-exam-1",
      module: "courses",
      type: "exam",
      title: "Algoritmalar ve Veri Yapıları Vizesi",
      subtitle: "Derslik D-204 · 50 Soru Çoktan Seçmeli",
      categoryLabel: "Sınav",
      dateLabel: examTiming.dateLabel,
      timeLabel: "10:30",
      dueTimestamp: examTime,
      remainingText: examTiming.remainingText,
      urgency: examTiming.urgency,
      icon: "school-outline",
      isCustom: false,
    },
    {
      id: "sample-hw-1",
      module: "courses",
      type: "homework",
      title: "Yapay Zeka & Derin Öğrenme Projesi",
      subtitle: "Bilgisayar Mühendisliği · Dönem Ödevi",
      categoryLabel: "Ödev",
      dateLabel: hwTiming.dateLabel,
      timeLabel: "23:59",
      dueTimestamp: hwTime,
      remainingText: hwTiming.remainingText,
      urgency: hwTiming.urgency,
      icon: "document-text-outline",
      isCustom: false,
    },
    {
      id: "sample-bill-2",
      module: "budget",
      type: "bill",
      title: "Spotify & Dijital Abonelikler",
      subtitle: "Aile planı aylık çekim",
      categoryLabel: "Fatura",
      dateLabel: bill2Timing.dateLabel,
      timeLabel: "12:00",
      dueTimestamp: bill2Time,
      remainingText: bill2Timing.remainingText,
      urgency: bill2Timing.urgency,
      icon: "card-outline",
      amount: 119.99,
      isCustom: false,
    },
  ];
}

export function useUpcomingEvents() {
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
          // İlk açılışta boş kalmaması için varsayılan örnek test verilerini yükle
          const samples = createSampleEvents();
          setEventsList(samples);
          void AsyncStorage.setItem(TEST_EVENTS_STORAGE_KEY, JSON.stringify(samples));
        }

        if (savedCompleted) {
          setCompletedMap(JSON.parse(savedCompleted) as Record<string, boolean>);
        }
      } catch {
        // Hata halinde sessizce varsayılanları sun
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

  const allEvents = useMemo(() => {
    const withCompleted = eventsList.map(ev => {
      const timing = computeEventTiming(ev.dueTimestamp);
      return {
        ...ev,
        remainingText: timing.remainingText,
        urgency: timing.urgency,
        isCompleted: completedMap[ev.id] ?? ev.isCompleted ?? false,
      };
    });

    // Tarihe göre sırala (en yakından uzağa)
    withCompleted.sort((a, b) => a.dueTimestamp - b.dueTimestamp);

    return withCompleted;
  }, [eventsList, completedMap]);

  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return allEvents;
    return allEvents.filter(ev => ev.type === selectedCategory);
  }, [allEvents, selectedCategory]);

  const nextUpEvent = useMemo(() => {
    return allEvents.find(ev => !ev.isCompleted) || allEvents[0];
  }, [allEvents]);

  const counts = useMemo(() => {
    return {
      all: allEvents.length,
      bill: allEvents.filter(e => e.type === "bill").length,
      homework: allEvents.filter(e => e.type === "homework").length,
      exam: allEvents.filter(e => e.type === "exam").length,
      calendar: allEvents.filter(e => e.type === "calendar").length,
      pending: allEvents.filter(e => !e.isCompleted).length,
      completed: allEvents.filter(e => e.isCompleted).length,
    };
  }, [allEvents]);

  return {
    events: filteredEvents,
    allEvents,
    nextUpEvent,
    counts,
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
