import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPermissionState, requestPermission } from "@/features/notifications/notifications";
import {
  defaultNotificationPreferences,
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  type NotificationPreferences,
} from "@/features/notifications/notificationPreferences";

export const notificationPermissionKey = ["notification-permission"] as const;

/** Sistem izni; kullanıcı ayarlardan değiştirip dönebileceği için uygulama her öne geldiğinde yeniden okunur. */
export function useNotificationPermission() {
  return useQuery({ queryKey: notificationPermissionKey, queryFn: getPermissionState, staleTime: 0 });
}

/**
 * Bildirimleri açar ve izni ister; izin yoksa açılmaz. Plan ekranındaki öneri kartı ile Profil aynı yolu kullanır.
 * Dönen değer: izin verildi mi.
 */
export function useEnableNotifications() {
  const queryClient = useQueryClient();
  const preferences = useNotificationPreferences().data ?? defaultNotificationPreferences;
  const update = useUpdateNotificationPreferences();
  return async (patch: Partial<NotificationPreferences> = {}): Promise<boolean> => {
    const state = await requestPermission();
    void queryClient.invalidateQueries({ queryKey: notificationPermissionKey });
    if (state !== "granted") return false;
    update.mutate({ ...preferences, ...patch, enabled: true });
    return true;
  };
}

export const leadLabel = (minutes: number) => (minutes === 0 ? "Başlarken" : `${minutes} dk önce`);
