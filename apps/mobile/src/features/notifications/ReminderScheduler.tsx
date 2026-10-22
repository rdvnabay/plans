import { useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { router, type Href } from "expo-router";
import { addDaysToKey, fromDateKey, getWeekDateKeys, logicalDayKey } from "@personalhub/shared";
import { useDayPlans } from "@/features/plan/planStore";
import {
  cancelAllReminders,
  cancelAndDismissAllReminders,
  getPermissionState,
  scheduleReminders,
  subscribeToReminderTaps,
} from "@/features/notifications/notifications";
import {
  useNotificationPreferences,
  type NotificationPreferences,
} from "@/features/notifications/notificationPreferences";
import { buildPlanReminders } from "@/features/notifications/reminderSchedule";

/** Bugün ve sonraki iki gün kurulur; uygulama her öne geldiğinde pencere ileri kayar. */
const DAYS_AHEAD = 3;
/** Art arda plan düzenlemelerinde bildirimler bir kez kurulsun. */
const DEBOUNCE_MS = 500;

/** Bildirimden açılınca Bugün'e döner; üstteki ekranlar kapanır, aynı sekme ikinci kez yığılmaz. */
function openFromReminder(url: string) {
  try {
    if (router.canDismiss()) router.dismissAll();
    router.navigate(url as Href);
  } catch {
    // Gezgin henüz hazır değilse (soğuk başlatma) uygulama zaten Bugün'de açılır.
  }
}

/**
 * Ekran çizmez; bildirimleri plan ve tercihlerle eşit tutar. Oturum yoksa ya da bildirimler kapalıysa bekleyen
 * her şeyi, oturum yoksa çekmecedekileri de kaldırır. Kökte, oturum durumundan bağımsız bir kez bağlanır.
 */
export function ReminderScheduler({ signedIn }: { signedIn: boolean }) {
  const preferences = useNotificationPreferences().data;
  const enabled = signedIn && preferences?.enabled === true;

  useEffect(() => {
    if (!signedIn) return undefined;
    return subscribeToReminderTaps(openFromReminder);
  }, [signedIn]);

  const turnedOff = preferences?.enabled === false;
  useEffect(() => {
    if (signedIn && !turnedOff) return;
    // Oturum kapanınca tercihlerin yeniden okunmasını beklemeden çekmecedekilerle birlikte temizle. Açıkken yalnız
    // kapalı olduğu kesinse bekleyenleri kaldır; gösterilmiş olanlar oturumdaki kullanıcıya aittir.
    void (signedIn ? cancelAllReminders() : cancelAndDismissAllReminders()).catch(() => {
      // Bildirim modülü kullanılamıyorsa (ör. izin hiç verilmedi) kaldırılacak bir şey de yoktur.
    });
  }, [signedIn, turnedOff]);

  return enabled && preferences ? <ActiveScheduler preferences={preferences} /> : null;
}

function ActiveScheduler({ preferences }: { preferences: NotificationPreferences }) {
  const [todayKey, setTodayKey] = useState(() => logicalDayKey(new Date()));
  // Uygulama her öne geldiğinde yeniden hesaplanır: geçen hatırlatmalar düşer, gün değiştiyse pencere kayar.
  const [foregroundTick, setForegroundTick] = useState(0);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", status => {
      if (status !== "active") return;
      setTodayKey(logicalDayKey(new Date()));
      setForegroundTick(value => value + 1);
    });
    return () => subscription.remove();
  }, []);

  const keys = useMemo(
    () => Array.from({ length: DAYS_AHEAD }, (_, index) => addDaysToKey(todayKey, index)),
    [todayKey]
  );
  const plans = useDayPlans(keys);
  const lastSignature = useRef("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const reminders = buildPlanReminders(
        keys.map(dateKey => ({ dateKey, plan: plans[dateKey] })),
        preferences,
        new Date()
      );
      const eveningMinute = preferences.evening.enabled ? preferences.evening.minute : null;
      const weekKeys = getWeekDateKeys(todayKey);
      let reviewWeekStart = weekKeys[0];
      let reviewSunday = weekKeys[6];
      const reviewDate = fromDateKey(reviewSunday);
      reviewDate.setHours(Math.floor(preferences.weeklyReview.minute / 60), preferences.weeklyReview.minute % 60, 0, 0);
      if (preferences.weeklyReview.dismissedWeekStart === reviewWeekStart || reviewDate.getTime() <= Date.now()) {
        reviewWeekStart = addDaysToKey(reviewWeekStart, 7);
        reviewSunday = addDaysToKey(reviewSunday, 7);
      }
      const weeklyReviewDate = preferences.weeklyReview.enabled ? fromDateKey(reviewSunday) : null;
      weeklyReviewDate?.setHours(
        Math.floor(preferences.weeklyReview.minute / 60),
        preferences.weeklyReview.minute % 60,
        0,
        0
      );
      const weeklyReview =
        weeklyReviewDate && preferences.weeklyReview.dismissedWeekStart !== reviewWeekStart ? weeklyReviewDate : null;
      const signature = JSON.stringify([
        reminders.map(item => [item.id, item.date.getTime(), item.title]),
        eveningMinute,
        weeklyReview?.getTime() ?? null,
      ]);
      if (signature === lastSignature.current) return;
      void getPermissionState()
        .then(async state => {
          // İzin sistem ayarlarından geri alındıysa kurmaya çalışma; Profil ekranı durumu gösterir.
          if (state !== "granted") return;
          // İmza yalnız kurulum tamamlanınca saklanır; yarıda kalırsa sonraki tetiklemede yeniden denenir.
          if (await scheduleReminders({ plans: reminders, eveningMinute, weeklyReviewDate: weeklyReview }))
            lastSignature.current = signature;
        })
        .catch(() => {
          // Kurulum hatası kullanıcıyı engellemez; sonraki değişiklikte ya da öne gelişte yeniden denenir.
        });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [keys, plans, preferences, foregroundTick, todayKey]);

  return null;
}
