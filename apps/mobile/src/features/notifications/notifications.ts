import type * as NotificationsModule from "expo-notifications";
import { Linking, Platform } from "react-native";
import type { PlanReminder } from "@/features/notifications/reminderSchedule";

/**
 * İşletim sistemi tarafı: izin, Android kanalları ve yerel bildirim kurma. Hepsi cihazda kurulur; sunucu
 * bildirim göndermez. Kurulu bildirimler her değişiklikte baştan kurulur (az sayıda, basit ve tutarlı).
 */

export type PermissionState = "granted" | "undetermined" | "blocked";

/** Kanal kimlikleri sabittir, yayından sonra değiştirilmez (docs/standards/mobile.md, MOB-15). */
const PLAN_CHANNEL = "reminders";
const DAILY_CHANNEL = "habits";

/** Bildirime dokununca açılacak ekran. */
export type ReminderData = { url: string };

/**
 * Expo Go (Android, SDK 53+) uzak bildirim yerel modüllerini içermez; paket yüklenirken hata fırlatır ve onu
 * içe aktaran her ekran çöker. Paket burada sarılarak yüklenir; yüklenemezse hatırlatmalar sessizce kapalı kalır.
 */
const Notifications: typeof NotificationsModule | null = (() => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- yükleme hatası yakalanabilsin diye statik import değil
    return require("expo-notifications") as typeof NotificationsModule;
  } catch (error) {
    console.warn("Bildirim modülü yüklenemedi; hatırlatmalar kapalı.", error);
    return null;
  }
})();

// Uygulama açıkken gelen bildirim de gösterilir; ilk bildirimden önce hazır olsun diye yüklenirken kurulur.
Notifications?.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let channels: Promise<void> | null = null;

/** Android kanallarını bir kez oluşturur; hata olursa sonraki çağrı yeniden dener. */
function ensureChannels(api: typeof NotificationsModule): Promise<void> {
  if (Platform.OS !== "android") return Promise.resolve();
  channels ??= (async () => {
    await api.setNotificationChannelAsync(PLAN_CHANNEL, {
      name: "Plan hatırlatmaları",
      description: "Planın başlamadan önce",
      importance: api.AndroidImportance.HIGH,
    });
    await api.setNotificationChannelAsync(DAILY_CHANNEL, {
      name: "Günlük hatırlatma",
      description: "Akşam kayıt hatırlatması",
      importance: api.AndroidImportance.DEFAULT,
    });
  })().catch(error => {
    channels = null;
    throw error;
  });
  return channels;
}

function toState(permission: NotificationsModule.NotificationPermissionsStatus): PermissionState {
  if (permission.granted) return "granted";
  return permission.canAskAgain ? "undetermined" : "blocked";
}

/** Bildirim paketi yüklenemediyse izin verilemez sayılır; izin önerisi gösterilmez. */
export async function getPermissionState(): Promise<PermissionState> {
  if (!Notifications) return "blocked";
  return toState(await Notifications.getPermissionsAsync());
}

/** İzni ister; kullanıcı daha önce kalıcı reddettiyse sistem penceresi açılmaz, `blocked` döner. */
export async function requestPermission(): Promise<PermissionState> {
  if (!Notifications) return "blocked";
  // Android 13+ izin penceresi en az bir kanal varken çıkar.
  await ensureChannels(Notifications);
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || !current.canAskAgain) return toState(current);
  return toState(await Notifications.requestPermissionsAsync());
}

/** İzin kalıcı reddedildiyse kullanıcıyı uygulamanın sistem ayarlarına götürür. */
export function openSystemSettings(): Promise<void> {
  return Linking.openSettings();
}

/** Android 12+: tam zamanlı alarm izni yoksa hatırlatmalar birkaç dakika gecikebilir. */
export const supportsExactAlarmSetting =
  Platform.OS === "android" && typeof Platform.Version === "number" && Platform.Version >= 31;

/** "Alarmlar ve hatırlatıcılar" özel erişim ekranını açar; açılamazsa uygulama ayarlarına düşer. */
export async function openExactAlarmSettings(): Promise<void> {
  try {
    await Linking.sendIntent("android.settings.REQUEST_SCHEDULE_EXACT_ALARM");
  } catch {
    await Linking.openSettings();
  }
}

/**
 * Kurma ve iptal işleri sırayla çalışır. Yeni bir iş kuyruğa girince öncekiler kalan adımlarını atlar; böylece
 * eski bir kurulum yenisinin üstüne yazamaz ve çıkıştan sonra önceki hesabın planları yeniden kurulmaz.
 */
let queue: Promise<unknown> = Promise.resolve();
let generation = 0;

function enqueue<T>(task: (isCurrent: () => boolean) => Promise<T>): Promise<T> {
  generation += 1;
  const mine = generation;
  const run = queue.then(() => task(() => mine === generation));
  queue = run.catch(() => undefined);
  return run;
}

type ScheduleInput = {
  plans: readonly PlanReminder[];
  /** Akşam hatırlatması (gün içindeki dakika) ya da kapalıysa `null`. */
  eveningMinute: number | null;
  /** Haftalık gözden geçirme için tek seferlik yerel tarih; kapalıysa `null`. */
  weeklyReviewDate: Date | null;
};

export type FocusStageNotification = {
  id: "focus:stage" | "focus:break";
  title: string;
  body: string;
  date: Date;
};

const FOCUS_NOTIFICATION_IDS = ["focus:stage", "focus:break"] as const;

/** Odak aşamalarını plan hatırlatmalarından bağımsız zamanlar; mevcut hatırlatma kuyruğunu temizlemez. */
export async function scheduleFocusStageNotifications(items: readonly FocusStageNotification[]): Promise<void> {
  const run = queue.then(async () => {
    if (!Notifications) return;
    await ensureChannels(Notifications);
    const permissions = await Notifications.getPermissionsAsync();
    for (const id of FOCUS_NOTIFICATION_IDS) {
      await Notifications.cancelScheduledNotificationAsync(id);
    }
    if (!permissions.granted) return;
    for (const item of items) {
      if (item.date.getTime() <= Date.now()) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: item.id,
        content: { title: item.title, body: item.body, data: { url: "/" } satisfies ReminderData },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: item.date,
          channelId: PLAN_CHANNEL,
        },
      });
    }
  });
  queue = run.catch(() => undefined);
  await run;
}

/** Bekleyen tüm bildirimleri kaldırıp verilenleri yeniden kurar. Daha yeni bir iş araya girdiyse `false` döner. */
export function scheduleReminders({ plans, eveningMinute, weeklyReviewDate }: ScheduleInput): Promise<boolean> {
  return enqueue(async isCurrent => {
    if (!Notifications || !isCurrent()) return false;
    await ensureChannels(Notifications);
    // Plan refreshes replace plan/evening reminders while preserving independently scheduled focus stages.
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of scheduled) {
      if (!isCurrent()) return false;
      if ((FOCUS_NOTIFICATION_IDS as readonly string[]).includes(notification.identifier)) continue;
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
    for (const reminder of plans) {
      if (!isCurrent()) return false;
      // Kuyrukta beklerken geçmişe düşen hatırlatma kurulmaz.
      if (reminder.date.getTime() <= Date.now()) continue;
      try {
        await Notifications.scheduleNotificationAsync({
          identifier: reminder.id,
          content: { title: reminder.title, body: reminder.body, data: { url: "/" } satisfies ReminderData },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: reminder.date,
            channelId: PLAN_CHANNEL,
          },
        });
      } catch {
        // Tek bir hatırlatma kurulamazsa diğerleri yine kurulur.
      }
    }
    if (!isCurrent()) return false;
    if (eveningMinute !== null) {
      await Notifications.scheduleNotificationAsync({
        identifier: "daily:evening",
        content: {
          title: "Bugün neler yaptın?",
          body: "Kayıtlarını girmek bir dakika sürer. Bugünü kapatmadan bakmak ister misin?",
          data: { url: "/" } satisfies ReminderData,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: Math.floor(eveningMinute / 60),
          minute: eveningMinute % 60,
          channelId: DAILY_CHANNEL,
        },
      });
    }
    if (weeklyReviewDate && weeklyReviewDate.getTime() > Date.now() && isCurrent()) {
      await Notifications.scheduleNotificationAsync({
        identifier: "weekly-review",
        content: {
          title: "Haftalık gözden geçirme",
          body: "Geçen haftana bakıp yeni haftanı planlamak ister misin?",
          data: { url: "/weekly-review" } satisfies ReminderData,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: weeklyReviewDate,
          channelId: DAILY_CHANNEL,
        },
      });
    }
    return isCurrent();
  });
}

/** Bekleyen tüm hatırlatmaları kaldırır; süren bir kurulum varsa onu da durdurur. */
export function cancelAllReminders(): Promise<void> {
  return enqueue(async () => {
    await Notifications?.cancelAllScheduledNotificationsAsync();
  });
}

/**
 * Oturum kapanınca: bekleyenlerle birlikte bildirim çekmecesinde duranları da kaldırır. Gösterilmiş bildirimler
 * önceki hesabın plan başlıklarını taşır; aynı cihazda giren sonraki kişi görmemeli (MSEC-05).
 */
export function cancelAndDismissAllReminders(): Promise<void> {
  return enqueue(async () => {
    try {
      await Notifications?.cancelAllScheduledNotificationsAsync();
    } finally {
      // İptal başarısız olsa da çekmece temizlenir.
      await Notifications?.dismissAllNotificationsAsync();
    }
  });
}

/**
 * Bildirime dokunulunca hedef ekranı verir. Yanıt okunduktan sonra temizlenir; oturum yeniden açılınca aynı
 * dokunma ikinci kez yönlendirmez. Soğuk başlatmada uygulama zaten Bugün'de açılır, ayrıca yönlendirilmez.
 */
export function subscribeToReminderTaps(onOpen: (url: string) => void): () => void {
  if (!Notifications) return () => undefined;
  const subscription = Notifications.addNotificationResponseReceivedListener(response => {
    const url = (response.notification.request.content.data as Partial<ReminderData> | undefined)?.url;
    Notifications.clearLastNotificationResponse();
    if (typeof url === "string") onOpen(url);
  });
  return () => subscription.remove();
}
