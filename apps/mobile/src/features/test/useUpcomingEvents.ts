import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCourseExamPreferences } from "@/features/courses/courseExamPreferences";
import { useCourseHomeworkPreferences } from "@/features/courses/courseHomeworkPreferences";
import type { EventUrgency, UpcomingEventCategory, UpcomingEventItem } from "./types";

const CUSTOM_EVENTS_STORAGE_KEY = "@personalhub/test_custom_upcoming_events";
const COMPLETED_EVENTS_STORAGE_KEY = "@personalhub/test_completed_upcoming_events";

/**
 * Namaz vakitleri (yaklaşık günlük vakitler) ve sonraki vakit hesaplama.
 */
function getNextPrayerEvent(now: Date): UpcomingEventItem {
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTotalMinutes = currentHour * 60 + currentMinute;

  const prayerSchedule = [
    { name: "Sabah", time: "06:15", hour: 6, min: 15 },
    { name: "Öğle", time: "12:55", hour: 12, min: 55 },
    { name: "İkindi", time: "15:40", hour: 15, min: 40 },
    { name: "Akşam", time: "18:15", hour: 18, min: 15 },
    { name: "Yatsı", time: "19:45", hour: 19, min: 45 },
  ];

  let nextPrayer = prayerSchedule.find(p => p.hour * 60 + p.min > currentTotalMinutes);
  let isTomorrow = false;

  if (!nextPrayer) {
    nextPrayer = prayerSchedule[0];
    isTomorrow = true;
  }

  const targetDate = new Date(now);
  if (isTomorrow) {
    targetDate.setDate(targetDate.getDate() + 1);
  }
  targetDate.setHours(nextPrayer.hour, nextPrayer.min, 0, 0);

  const diffMs = targetDate.getTime() - now.getTime();
  const diffMins = Math.max(1, Math.round(diffMs / (1000 * 60)));
  const diffHours = Math.floor(diffMins / 60);
  const remainingMins = diffMins % 60;

  const remainingText =
    diffHours > 0 ? `${diffHours} sa ${remainingMins} dk kaldı` : `${remainingMins} dk kaldı`;

  const urgency: EventUrgency = diffMins < 45 ? "critical" : diffMins < 120 ? "warning" : "normal";

  return {
    id: `prayer-${nextPrayer.name.toLowerCase()}-${targetDate.toISOString().slice(0, 10)}`,
    module: "islam",
    type: "prayer",
    title: `${nextPrayer.name} Vakti`,
    subtitle: isTomorrow ? "Yarınki ilk vakit" : "Sıradaki namaz vakti",
    categoryLabel: "Namaz",
    dateLabel: isTomorrow ? `Yarın ${nextPrayer.time}` : `Bugün ${nextPrayer.time}`,
    timeLabel: nextPrayer.time,
    dueTimestamp: targetDate.getTime(),
    remainingText,
    urgency,
    icon: "sunny-outline",
  };
}

export function useUpcomingEvents() {
  const { data: homeworkData } = useCourseHomeworkPreferences();
  const { data: examData } = useCourseExamPreferences();

  const [customEvents, setCustomEvents] = useState<UpcomingEventItem[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [selectedCategory, setSelectedCategory] = useState<UpcomingEventCategory>("all");

  // Yerel depolamadan custom etkinlikleri ve tamamlanma durumlarını yükle
  useEffect(() => {
    async function loadStored() {
      try {
        const [customRaw, completedRaw] = await Promise.all([
          AsyncStorage.getItem(CUSTOM_EVENTS_STORAGE_KEY),
          AsyncStorage.getItem(COMPLETED_EVENTS_STORAGE_KEY),
        ]);
        if (customRaw) {
          setCustomEvents(JSON.parse(customRaw));
        }
        if (completedRaw) {
          setCompletedMap(JSON.parse(completedRaw));
        }
      } catch {
        // Hata durumunda sessizce devam et
      }
    }
    loadStored();
  }, []);

  const toggleComplete = useCallback(async (id: string) => {
    setCompletedMap(prev => {
      const next = { ...prev, [id]: !prev[id] };
      AsyncStorage.setItem(COMPLETED_EVENTS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addCustomEvent = useCallback(async (event: UpcomingEventItem) => {
    setCustomEvents(prev => {
      const next = [event, ...prev];
      AsyncStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeCustomEvent = useCallback(async (id: string) => {
    setCustomEvents(prev => {
      const next = prev.filter(e => e.id !== id);
      AsyncStorage.setItem(CUSTOM_EVENTS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const allEvents = useMemo(() => {
    const now = new Date();
    const list: UpcomingEventItem[] = [];

    // 1. Namaz vakti
    list.push(getNextPrayerEvent(now));

    // 2. Faturalar & Abonelikler
    const defaultBills: UpcomingEventItem[] = [
      {
        id: "bill-turknet",
        module: "budget",
        type: "bill",
        title: "TurkNet Fiber İnternet",
        subtitle: "Aylık internet aboneliği",
        categoryLabel: "Fatura",
        dateLabel: "14 Kasım Cuma",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 23, 59).getTime(),
        remainingText: "2 gün kaldı",
        urgency: "critical",
        icon: "wifi-outline",
        amount: 380,
      },
      {
        id: "bill-netflix",
        module: "budget",
        type: "bill",
        title: "Netflix Aboneliği",
        subtitle: "Dijital platform yenilemesi",
        categoryLabel: "Fatura",
        dateLabel: "17 Kasım Pazartesi",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5, 23, 59).getTime(),
        remainingText: "5 gün kaldı",
        urgency: "warning",
        icon: "tv-outline",
        amount: 229,
      },
      {
        id: "bill-rent",
        module: "budget",
        type: "bill",
        title: "Ev Kirası",
        subtitle: "Kasım ayı kira ödemesi",
        categoryLabel: "Fatura",
        dateLabel: "1 Aralık",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth() + 1, 1, 12, 0).getTime(),
        remainingText: "19 gün kaldı",
        urgency: "normal",
        icon: "home-outline",
        amount: 14000,
      },
    ];
    list.push(...defaultBills);

    // 3. Ders Ödevleri (Varsayılan + Tercihler)
    if (homeworkData?.homeworkList && homeworkData.homeworkList.length > 0) {
      homeworkData.homeworkList.forEach(hw => {
        const dueDate = new Date(hw.dueDateKey + (hw.dueTime ? `T${hw.dueTime}` : "T23:59:00"));
        const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const remaining = diffDays <= 0 ? "Son teslim bugün" : `${diffDays} gün kaldı`;
        const urgency: EventUrgency = diffDays <= 1 ? "critical" : diffDays <= 3 ? "warning" : "normal";

        list.push({
          id: `hw-${hw.id}`,
          module: "courses",
          type: "homework",
          title: hw.title,
          subtitle: hw.courseName,
          categoryLabel: "Ödev",
          dateLabel: `${hw.dueDateKey}${hw.dueTime ? ` ${hw.dueTime}` : ""}`,
          timeLabel: hw.dueTime,
          dueTimestamp: dueDate.getTime(),
          remainingText: remaining,
          urgency,
          icon: "document-text-outline",
          isCompleted: hw.completed,
        });
      });
    } else {
      // Örnek ödev
      list.push({
        id: "hw-sample-1",
        module: "courses",
        type: "homework",
        title: "Yapay Zeka & Derin Öğrenme Projesi",
        subtitle: "Bilgisayar Mühendisliği",
        categoryLabel: "Ödev",
        dateLabel: "16 Kasım Pazar 23:59",
        timeLabel: "23:59",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4, 23, 59).getTime(),
        remainingText: "4 gün kaldı",
        urgency: "warning",
        icon: "school-outline",
      });
    }

    // 4. Sınavlar (Varsayılan + Tercihler)
    if (examData?.examDates && examData.examDates.length > 0) {
      examData.examDates.forEach(ex => {
        const examDate = new Date(ex.dateKey + (ex.time ? `T${ex.time}` : "T09:00:00"));
        const diffDays = Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        const remaining = diffDays <= 0 ? "Sınav bugün" : `${diffDays} gün kaldı`;
        const urgency: EventUrgency = diffDays <= 2 ? "critical" : diffDays <= 7 ? "warning" : "normal";

        list.push({
          id: `exam-${ex.id}`,
          module: "courses",
          type: "exam",
          title: `${ex.courseName} (${ex.examType.toUpperCase()})`,
          subtitle: ex.classroom ? `Derslik: ${ex.classroom}` : "Ders Sınavı",
          categoryLabel: "Sınav",
          dateLabel: `${ex.dateKey}${ex.time ? ` ${ex.time}` : ""}`,
          timeLabel: ex.time,
          dueTimestamp: examDate.getTime(),
          remainingText: remaining,
          urgency,
          icon: "reader-outline",
          isCompleted: ex.isCompleted,
        });
      });
    } else {
      // Örnek sınavlar
      list.push({
        id: "exam-sample-algo",
        module: "courses",
        type: "exam",
        title: "Algoritmalar ve Veri Yapıları Vizesi",
        subtitle: "Derslik D-204 · 50 Soru Çoktan Seçmeli",
        categoryLabel: "Sınav",
        dateLabel: "18 Kasım Salı 10:30",
        timeLabel: "10:30",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 6, 10, 30).getTime(),
        remainingText: "6 gün kaldı",
        urgency: "warning",
        icon: "clipboard-outline",
      });
      list.push({
        id: "exam-sample-mock",
        module: "exams",
        type: "exam",
        title: "Genel Yetenek & Matematik Denemesi",
        subtitle: "Haftalık Hedef Deneme Sınavı",
        categoryLabel: "Sınav",
        dateLabel: "20 Kasım Perşembe 14:00",
        timeLabel: "14:00",
        dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 8, 14, 0).getTime(),
        remainingText: "8 gün kaldı",
        urgency: "normal",
        icon: "medal-outline",
      });
    }

    // 5. Takvim & Rutin Etkinlikleri
    list.push({
      id: "calendar-weekly-review",
      module: "calendar",
      type: "calendar",
      title: "Haftalık Değerlendirme & Planlama",
      subtitle: "Gelecek haftanın hedefleri ve bütçe gözden geçirme",
      categoryLabel: "Takvim",
      dateLabel: "Pazar 20:00",
      timeLabel: "20:00",
      dueTimestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 20, 0).getTime(),
      remainingText: "3 gün kaldı",
      urgency: "normal",
      icon: "calendar-outline",
    });

    // 6. Kullanıcı tarafından eklenen custom etkinlikler
    list.push(...customEvents);

    // Tamamlanma durumunu eşle
    const withCompleted = list.map(ev => ({
      ...ev,
      isCompleted: completedMap[ev.id] ?? ev.isCompleted ?? false,
    }));

    // Tarihe göre sırala (en yakından uzağa)
    withCompleted.sort((a, b) => a.dueTimestamp - b.dueTimestamp);

    return withCompleted;
  }, [homeworkData, examData, customEvents, completedMap]);

  // Filtrelenmiş liste
  const filteredEvents = useMemo(() => {
    if (selectedCategory === "all") return allEvents;
    return allEvents.filter(ev => ev.type === selectedCategory);
  }, [allEvents, selectedCategory]);

  // Sıradaki en yakın aktif olay (tamamlanmamış ilk olay)
  const nextUpEvent = useMemo(() => {
    return allEvents.find(ev => !ev.isCompleted) || allEvents[0];
  }, [allEvents]);

  // Sayısal özetler
  const counts = useMemo(() => {
    return {
      all: allEvents.length,
      prayer: allEvents.filter(e => e.type === "prayer").length,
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
  };
}
