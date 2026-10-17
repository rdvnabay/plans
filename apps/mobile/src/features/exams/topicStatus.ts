import type { TopicStatus } from "@personalhub/shared";
import { mobileTheme } from "@/theme";

/** Durum rengi yalnız noktada kullanılır; anlam her zaman yanındaki etikette de yazar. */
export const topicStatusColor: Record<TopicStatus, string> = {
  new: mobileTheme.colors.border,
  needsWork: mobileTheme.colors.danger,
  progressing: mobileTheme.colors.warning,
  strong: mobileTheme.colors.success,
};
