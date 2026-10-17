import type { TopicStatus } from "@personalhub/shared";
import { mobileTheme } from "@/theme";

/**
 * Durum rengi yalnız noktada kullanılır; anlam her zaman yanındaki etikette de yazar.
 * Değerler okunurken aktif temadan alınır (tema değişince yeni renk gelir).
 */
export const topicStatusColor: Record<TopicStatus, string> = {
  get new() {
    return mobileTheme.colors.border;
  },
  get needsWork() {
    return mobileTheme.colors.danger;
  },
  get progressing() {
    return mobileTheme.colors.warning;
  },
  get strong() {
    return mobileTheme.colors.success;
  },
};
