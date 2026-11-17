import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PrayerTrackingDayDto, UpsertPrayerTrackingPayload } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { monthRange, useRefreshAfterSave } from "@/features/modules";

export const prayerKeys = [
  "fajrSunnahBefore",
  "fajrFard",
  "dhuhrSunnahBefore",
  "dhuhrFard",
  "dhuhrSunnahAfter",
  "asrSunnahBefore",
  "asrFard",
  "maghribFard",
  "maghribSunnahAfter",
  "ishaSunnahBefore",
  "ishaFard",
  "ishaSunnahAfter",
  "ishaWitr",
] as const;

export type PrayerKey = (typeof prayerKeys)[number];

export const fardKeys: readonly PrayerKey[] = ["fajrFard", "dhuhrFard", "asrFard", "maghribFard", "ishaFard"];

export const prayers: { title: string; parts: { key: PrayerKey; label: string }[] }[] = [
  {
    title: "Sabah",
    parts: [
      { key: "fajrSunnahBefore", label: "Sünnet" },
      { key: "fajrFard", label: "Farz" },
    ],
  },
  {
    title: "Öğle",
    parts: [
      { key: "dhuhrSunnahBefore", label: "İlk sünnet" },
      { key: "dhuhrFard", label: "Farz" },
      { key: "dhuhrSunnahAfter", label: "Son sünnet" },
    ],
  },
  {
    title: "İkindi",
    parts: [
      { key: "asrSunnahBefore", label: "Sünnet" },
      { key: "asrFard", label: "Farz" },
    ],
  },
  {
    title: "Akşam",
    parts: [
      { key: "maghribFard", label: "Farz" },
      { key: "maghribSunnahAfter", label: "Sünnet" },
    ],
  },
  {
    title: "Yatsı",
    parts: [
      { key: "ishaSunnahBefore", label: "İlk sünnet" },
      { key: "ishaFard", label: "Farz" },
      { key: "ishaSunnahAfter", label: "Son sünnet" },
      { key: "ishaWitr", label: "Vitir" },
    ],
  },
];

export function emptyPrayerDay(date: string): UpsertPrayerTrackingPayload {
  return Object.fromEntries([["date", date], ...prayerKeys.map(key => [key, false])]) as UpsertPrayerTrackingPayload;
}

export function countDone(
  day: Pick<UpsertPrayerTrackingPayload, PrayerKey> | undefined,
  keys: readonly PrayerKey[] = prayerKeys
): number {
  return day ? keys.filter(key => day[key]).length : 0;
}

const monthKey = (month: Date) => ["islam", "prayers", month.getFullYear(), month.getMonth() + 1] as const;

export function usePrayerMonth(month: Date, options?: { enabled?: boolean }) {
  const { from, to } = monthRange(month);
  return useQuery({
    queryKey: monthKey(month),
    enabled: options?.enabled ?? true,
    queryFn: async () => (await mobileApi.getPrayerTracking(from, to)).data,
  });
}

/** İşaretleme anında ekrana yansır; sunucu hatasında geri alınır. */
export function useSavePrayerDay(month: Date) {
  const queryClient = useQueryClient();
  const refresh = useRefreshAfterSave();
  const key = monthKey(month);
  return useMutation({
    mutationFn: (payload: UpsertPrayerTrackingPayload) => mobileApi.savePrayerTracking(payload),
    onMutate: async payload => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PrayerTrackingDayDto[]>(key);
      queryClient.setQueryData<PrayerTrackingDayDto[]>(key, current => [
        ...(current ?? []).filter(item => item.date.slice(0, 10) !== payload.date),
        { ...payload, updatedAt: new Date().toISOString() },
      ]);
      return { previous };
    },
    onError: (_error, _payload, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => refresh([key]),
  });
}
