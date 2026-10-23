import { buildDayFeed } from "./day-feed";
import type { DayActivity } from "./day-activities";
import { getBlockMinutes, isTimed, type DayPlanData } from "./day-plan";

export type EstimationDay = { plan: DayPlanData; activities: readonly DayActivity[] };

export type EstimationVariance = {
  matchedPlans: number;
  plannedMinutes: number;
  actualMinutes: number;
  factor: number | null;
};

const MIN_MATCHED_PLANS = 3;

/** Tamamlanmış, süreli ve kayıtla eşleşen planların tahmin/gerçek süre özetini üretir. */
export function calculateEstimationVariance(days: readonly EstimationDay[]): EstimationVariance {
  let matchedPlans = 0;
  let plannedMinutes = 0;
  let actualMinutes = 0;

  for (const day of days) {
    const feed = buildDayFeed(day.plan.activities, day.activities, 24 * 60);
    for (const item of [...feed.timeline, ...feed.anytime]) {
      if (
        item.kind !== "plan" ||
        !isTimed(item.block) ||
        (item.status !== "fulfilled" && item.status !== "done") ||
        item.activities.length === 0
      ) {
        continue;
      }
      const estimate = getBlockMinutes(item.block);
      const actual = item.activities.reduce((sum, activity) => sum + Math.max(0, activity.durationMinutes), 0);
      if (estimate <= 0 || actual <= 0) continue;
      matchedPlans += 1;
      plannedMinutes += estimate;
      actualMinutes += actual;
    }
  }

  return {
    matchedPlans,
    plannedMinutes,
    actualMinutes,
    factor: matchedPlans >= MIN_MATCHED_PLANS && plannedMinutes > 0 ? actualMinutes / plannedMinutes : null,
  };
}
