import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/** Plan başlamadan kaç dakika önce hatırlatılır; 0 = tam başlarken. */
export const PLAN_LEAD_OPTIONS = [0, 5, 10, 15] as const;
export type PlanLead = (typeof PLAN_LEAD_OPTIONS)[number];

/** Bildirim tercihleri; yalnız bu cihazda tutulur, sunucuya gitmez. Saatler gün içindeki dakikadır. */
export type NotificationPreferences = {
  /** Ana anahtar; kapalıyken hiçbir bildirim kurulmaz. İzin bu anahtar açılırken istenir. */
  enabled: boolean;
  planLead: PlanLead;
  /** Akşam tek bir nazik hatırlatma: günün kayıtlarını girmek için. */
  evening: { enabled: boolean; minute: number };
  /** Haftalık gözden geçirme bildirimi; saat cihazın yerel saatidir. */
  weeklyReview: { enabled: boolean; minute: number; dismissedWeekStart: string | null };
  /** Bu aralığa düşen plan hatırlatmaları gönderilmez (gece yarısını aşabilir: 23:00–07:00). */
  quiet: { enabled: boolean; start: number; end: number };
  /** Plan ekranındaki "hatırlatayım mı?" kartı kapatıldı mı. */
  promptDismissed: boolean;
};

export const defaultNotificationPreferences: NotificationPreferences = {
  enabled: false,
  planLead: 5,
  evening: { enabled: false, minute: 21 * 60 },
  weeklyReview: { enabled: false, minute: 20 * 60, dismissedWeekStart: null },
  quiet: { enabled: true, start: 23 * 60, end: 7 * 60 },
  promptDismissed: false,
};

const storageKey = "personalhub.mobile.notifications.v1";
export const notificationPreferencesKey = ["notification-preferences"] as const;

const MINUTES_PER_DAY = 24 * 60;

function minuteOf(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < MINUTES_PER_DAY
    ? value
    : fallback;
}

/** Saklanan veriyi okur; eksik ya da bozuk alanlar varsayılana döner. */
export function parseNotificationPreferences(raw: string | null): NotificationPreferences {
  const defaults = defaultNotificationPreferences;
  try {
    const source = (raw ? JSON.parse(raw) : {}) as Partial<Record<keyof NotificationPreferences, unknown>>;
    const evening = (source.evening ?? {}) as Record<string, unknown>;
    const weeklyReview = (source.weeklyReview ?? {}) as Record<string, unknown>;
    const quiet = (source.quiet ?? {}) as Record<string, unknown>;
    return {
      enabled: source.enabled === true,
      planLead: PLAN_LEAD_OPTIONS.find(option => option === source.planLead) ?? defaults.planLead,
      evening: { enabled: evening.enabled === true, minute: minuteOf(evening.minute, defaults.evening.minute) },
      weeklyReview: {
        enabled: weeklyReview.enabled === true,
        minute: minuteOf(weeklyReview.minute, defaults.weeklyReview.minute),
        dismissedWeekStart:
          typeof weeklyReview.dismissedWeekStart === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(weeklyReview.dismissedWeekStart)
            ? weeklyReview.dismissedWeekStart
            : null,
      },
      quiet: {
        enabled: quiet.enabled === undefined ? defaults.quiet.enabled : quiet.enabled === true,
        start: minuteOf(quiet.start, defaults.quiet.start),
        end: minuteOf(quiet.end, defaults.quiet.end),
      },
      promptDismissed: source.promptDismissed === true,
    };
  } catch {
    return defaults;
  }
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: notificationPreferencesKey,
    queryFn: async () => parseNotificationPreferences(await AsyncStorage.getItem(storageKey)),
    staleTime: Infinity,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: NotificationPreferences) => AsyncStorage.setItem(storageKey, JSON.stringify(next)),
    onMutate: async (next: NotificationPreferences) => {
      await queryClient.cancelQueries({ queryKey: notificationPreferencesKey });
      const previous = queryClient.getQueryData<NotificationPreferences>(notificationPreferencesKey);
      queryClient.setQueryData(notificationPreferencesKey, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(notificationPreferencesKey, context.previous);
    },
  });
}
