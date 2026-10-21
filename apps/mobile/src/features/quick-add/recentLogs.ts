import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isExamKind, type ExamKind } from "@personalhub/shared";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import type { QuickTemplate } from "@/features/sports/sportsStats";

/** "Yaptım" ile girilen bir kaydı tek dokunuşla tekrar açmak için gereken bilgiler (yalnızca bu cihazda tutulur). */
export type RecentLog =
  | { module: "exams"; label: string; examType: ExamKind; topic: TopicTarget }
  | { module: "library"; label: string; bookId: string }
  | { module: "sports"; label: string; template: QuickTemplate }
  | { module: "language"; label: string; languageCode: string; languageName: string };

const storageKey = "personalhub.mobile.recent-logs.v1";
const recentLogsKey = ["recent-logs"] as const;
const MAX_RECENT = 6;

/** Aynı alanda aynı hedefe (konu, kitap, branş, dil) giden kayıtlar tek çip olarak tutulur. */
export function recentLogId(log: RecentLog): string {
  switch (log.module) {
    case "exams":
      return `exams:${log.examType}:${log.topic.id}`;
    case "library":
      return `library:${log.bookId}`;
    case "sports":
      return `sports:${log.template.branch}`;
    case "language":
      return `language:${log.languageCode}`;
  }
}

/** En yeni kayıt başa gelir; aynı hedefin eski çipi düşer. */
export function withRecentLog(logs: readonly RecentLog[], log: RecentLog): RecentLog[] {
  const id = recentLogId(log);
  return [log, ...logs.filter(item => recentLogId(item) !== id)].slice(0, MAX_RECENT);
}

/** Bozuk ya da eski biçimli kayıtları atlar. */
export function parseRecentLogs(raw: string | null): RecentLog[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isRecentLog).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function isRecentLog(value: unknown): value is RecentLog {
  if (!value || typeof value !== "object") return false;
  const log = value as Record<string, unknown>;
  if (typeof log.label !== "string") return false;
  switch (log.module) {
    case "exams": {
      const topic = log.topic as Record<string, unknown> | undefined;
      return (
        isExamKind(log.examType) &&
        typeof topic?.id === "string" &&
        typeof topic.name === "string" &&
        typeof topic.subjectName === "string"
      );
    }
    case "library":
      return typeof log.bookId === "string";
    case "sports": {
      const template = log.template as Record<string, unknown> | undefined;
      return typeof template?.branch === "string" && typeof template.durationMinutes === "number";
    }
    case "language":
      return typeof log.languageCode === "string" && typeof log.languageName === "string";
    default:
      return false;
  }
}

export function useRecentLogs() {
  return useQuery({
    queryKey: recentLogsKey,
    queryFn: async () => parseRecentLogs(await AsyncStorage.getItem(storageKey)),
    staleTime: Infinity,
  });
}

/** Kaydı listenin başına ekler; çip hemen görünür, yazma arka planda yapılır. */
export function useRememberRecentLog() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (log: RecentLog) => {
      const next = withRecentLog(queryClient.getQueryData<RecentLog[]>(recentLogsKey) ?? [], log);
      queryClient.setQueryData(recentLogsKey, next);
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
    },
  });
}

/** Çıkışta: çipler kitap, konu ve dil adları taşır; sonraki hesap görmesin (MSEC-05). */
export async function clearRecentLogs(): Promise<void> {
  try {
    await AsyncStorage.removeItem(storageKey);
  } catch {
    // Silinemezse açılışta oturum yoksa yeniden silinir (AuthSession).
  }
}
