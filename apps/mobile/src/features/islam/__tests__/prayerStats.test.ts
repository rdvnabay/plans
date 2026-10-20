import type { PrayerTrackingDayDto } from "@personalhub/api-client";
import { emptyPrayerDay } from "@/features/islam/api";
import { prayerWeek, prayerWeekSummary, weekStartOf, weekTitle } from "@/features/islam/prayerStats";

const day = (date: string, values: Partial<PrayerTrackingDayDto>): PrayerTrackingDayDto =>
  ({ ...emptyPrayerDay(date), updatedAt: "", ...values }) as PrayerTrackingDayDto;

describe("prayerWeek", () => {
  // 15 Ekim 2026 Perşembe; hafta 12 Ekim Pazartesi.
  const week = prayerWeek(
    "2026-10-12",
    [
      day("2026-10-12", {
        fajrFard: true,
        dhuhrFard: true,
        asrFard: true,
        maghribFard: true,
        ishaFard: true,
        ishaWitr: true,
      }),
      day("2026-10-14T00:00:00", { fajrFard: true, dhuhrSunnahBefore: true }),
    ],
    "2026-10-15"
  );

  it("gün gün farz ve toplam işareti sayar", () => {
    expect(week.map(item => [item.label, item.fard, item.total])).toEqual([
      ["Pzt", 5, 6],
      ["Sal", 0, 0],
      ["Çar", 1, 2],
      ["Per", 0, 0],
      ["Cum", 0, 0],
      ["Cmt", 0, 0],
      ["Paz", 0, 0],
    ]);
    expect(week[4]!.isFuture).toBe(true);
  });

  it("haftayı bugüne kadarki günlere göre özetler", () => {
    expect(prayerWeekSummary(week)).toEqual({ fard: 6, possible: 20, fullDays: 1 });
  });
});

describe("hafta yardımcıları", () => {
  it("Pazartesi'yi bulur ve başlık verir", () => {
    expect(weekStartOf("2026-10-18")).toBe("2026-10-12");
    expect(weekTitle("2026-10-12", "2026-10-15")).toBe("Bu hafta");
    expect(weekTitle("2026-10-05", "2026-10-15")).toBe("Geçen hafta");
  });
});
