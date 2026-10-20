import type { QueryKey } from "@tanstack/react-query";
import type { DayActivity } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { examKeys } from "@/features/exams/api";
import { languageKeys } from "@/features/language/api";
import { libraryKeys } from "@/features/library/api";
import { sportsKeys } from "@/features/sports/api";

/**
 * Bugün akışındaki bir kaydı alanına göre doğru uçtan düzeltir ya da siler. Kayıtların çoğu ortak kayıt
 * tablosunda tutulur; kitap kaydı kitabın ilerlemesini, spor kaydı spor seansını yansıttığı için kendi
 * uçlarından değişir.
 */

export type ActivityChange = { occurredAt?: string; durationMinutes?: number };

/** Sunucuda silme yolu olan alanlar (kitap ve spor kendi uçlarından); sağlık ve diğerlerinin yolu yok. */
const deletableModules = new Set<DayActivity["module"]>(["exams", "language", "islam", "tech", "library", "sports"]);

export const canDeleteActivity = (item: DayActivity) =>
  deletableModules.has(item.module) && (item.module !== "library" || Boolean(item.refId));

/** Kitap kaydı sayfa aralığıyla tutulur; süresi yoktur. */
export const canEditDuration = (item: DayActivity) => item.module !== "library";

/** Değişiklikten sonra tazelenecek alan verisi (Bugün özeti ve akış her zaman tazelenir). */
export function moduleKeysOf(item: DayActivity): QueryKey[] {
  switch (item.module) {
    case "exams":
      return [examKeys.all];
    case "language":
      return [languageKeys.all];
    case "library":
      return [libraryKeys.all];
    case "sports":
      return [sportsKeys.all];
    default:
      return [];
  }
}

export async function adjustActivity(item: DayActivity, change: ActivityChange): Promise<void> {
  if (item.module === "sports") {
    await adjustSportSession(item, change);
    return;
  }
  await mobileApi.adjustStudySession(item.id, {
    ...(change.occurredAt ? { sessionDate: change.occurredAt } : {}),
    ...(change.durationMinutes !== undefined && canEditDuration(item)
      ? { durationMinutes: change.durationMinutes }
      : {}),
  });
}

export function deleteActivity(item: DayActivity): Promise<unknown> {
  if (item.module === "sports") return mobileApi.deleteSportSession(item.id);
  if (item.module === "library" && item.refId) return mobileApi.deleteReadingSession(item.refId, item.id);
  return mobileApi.deleteExamSession(item.id);
}

/** Spor ucu kaydın tamamını ister; branş, mesafe ve not mevcut seanstan korunur. */
async function adjustSportSession(item: DayActivity, change: ActivityChange): Promise<void> {
  const date = new Date(item.occurredAt);
  const calendar = await mobileApi.getSportsCalendar(date.getFullYear(), date.getMonth() + 1);
  const session = calendar.data.days.flatMap(day => day.sessions).find(entry => entry.id === item.id);
  if (!session) throw new Error("Spor kaydı bulunamadı; liste yenilenip tekrar denenebilir.");
  await mobileApi.updateSportSession(session.id, {
    branch: session.branch,
    durationMinutes: change.durationMinutes ?? session.durationMinutes,
    distanceKm: session.distanceKm,
    caloriesBurned: session.caloriesBurned,
    notes: session.notes,
    sessionDate: change.occurredAt ?? session.sessionDate,
  });
}
