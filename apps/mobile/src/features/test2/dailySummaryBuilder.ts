import {
  formatClock,
  formatDuration,
  getBlockMinutes,
  isFeedPlanComplete,
  isTimed,
  parseClock,
  summarizeDayActivities,
  type DayActivity,
  type DayActivityModule,
  type DayFeed,
  type DayFeedPlanItem,
  type DayPlanData,
  type PlanBlock,
} from "@personalhub/shared";
import { clockOfIso } from "@/features/today/dayRituals";
import { PRESET_CONFIGS } from "./scenarioPresets";
import type {
  DailySummaryViewModel,
  MacroTimeBucket,
  ModuleTimeAllocation,
  SleepSummary,
  SummaryPlanItem,
  SummaryScenarioId,
} from "./types";

const MINUTES_IN_DAY = 24 * 60;
const TARGET_SLEEP_MINUTES = 8 * 60;

export function shiftClock(clock: string, deltaMinutes: number): string {
  const base = parseClock(clock) ?? 0;
  const shifted = (((base + deltaMinutes) % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  return formatClock(shifted);
}

export function computeOvernightMinutes(bedtimeClock: string, wakeClock: string): number {
  const bed = parseClock(bedtimeClock) ?? 23 * 60;
  const wake = parseClock(wakeClock) ?? 7 * 60;
  if (wake >= bed) {
    const direct = wake - bed;
    return direct >= 180 ? direct : MINUTES_IN_DAY - (bed - wake);
  }
  return MINUTES_IN_DAY - bed + wake;
}

export function buildSleepSummary(
  plannedBedtime: string,
  plannedWake: string,
  actualBedtime: string,
  actualWake: string
): SleepSummary {
  const sleepMinutes = computeOvernightMinutes(actualBedtime, actualWake);
  const plannedSleepMinutes = computeOvernightMinutes(plannedBedtime, plannedWake);
  const targetSleepMinutes = plannedSleepMinutes >= 300 ? plannedSleepMinutes : TARGET_SLEEP_MINUTES;
  const awakeMinutes = Math.max(0, MINUTES_IN_DAY - sleepMinutes);
  const adherencePercent = Math.min(100, Math.round((sleepMinutes / targetSleepMinutes) * 100));
  const wakeDeltaMinutes = (parseClock(actualWake) ?? 420) - (parseClock(plannedWake) ?? 420);

  if (sleepMinutes >= 420 && sleepMinutes <= 525) {
    return {
      plannedBedtime,
      plannedWake,
      actualBedtime,
      actualWake,
      sleepMinutes,
      targetSleepMinutes,
      awakeMinutes,
      adherencePercent,
      wakeDeltaMinutes,
      statusLabel: "İdeal Biyoritim",
      statusTone: "optimal",
      insight: `7–8.5 saatlik optimal uyku bandındasın (${formatDuration(sleepMinutes)}). Bilişsel odak ve hafıza konsolidasyonu için en verimli aralık.`,
    };
  }

  if (sleepMinutes < 420) {
    const deficit = Math.max(15, 420 - sleepMinutes);
    return {
      plannedBedtime,
      plannedWake,
      actualBedtime,
      actualWake,
      sleepMinutes,
      targetSleepMinutes,
      awakeMinutes,
      adherencePercent,
      wakeDeltaMinutes,
      statusLabel: "Toparlanma Önerilir",
      statusTone: "attention",
      insight: `Optimal uyku bandının ${formatDuration(deficit)} altındasın. Bu akşam yatış saatini 30 dk öne çekmek yarınki odak kalitesini korur.`,
    };
  }

  return {
    plannedBedtime,
    plannedWake,
    actualBedtime,
    actualWake,
    sleepMinutes,
    targetSleepMinutes,
    awakeMinutes,
    adherencePercent,
    wakeDeltaMinutes,
    statusLabel: "Uzun Dinlenme",
    statusTone: "steady",
    insight: `${formatDuration(sleepMinutes)} uyku ile vücut derin dinlenme sağladı; uyanık pencereyi hafif ve odaklı bloklarla değerlendirebilirsin.`,
  };
}

export function buildMacroBuckets(
  sleepMinutes: number,
  focusMinutes: number,
  plannedTotalMinutes: number
): MacroTimeBucket[] {
  const routineMinutes = Math.max(90, Math.min(240, Math.round(plannedTotalMinutes * 0.35) + 90));
  const used = sleepMinutes + focusMinutes + routineMinutes;
  const freeMinutes = Math.max(60, MINUTES_IN_DAY - used);
  const total = sleepMinutes + focusMinutes + routineMinutes + freeMinutes;

  const pct = (m: number) => Math.max(4, Math.round((m / total) * 100));

  return [
    {
      key: "sleep",
      label: "Uyku & Yenilenme",
      minutes: sleepMinutes,
      percent: pct(sleepMinutes),
      description: "Gece uykusu ve biyolojik toparlanma",
    },
    {
      key: "focus",
      label: "Odak & Gelişim",
      minutes: focusMinutes,
      percent: pct(focusMinutes),
      description: "Sınav, ders, kitap, dil ve spor kayıtları",
    },
    {
      key: "routine",
      label: "Günlük Rutin & İbadet",
      minutes: routineMinutes,
      percent: pct(routineMinutes),
      description: "Vakitler, öğünler, hazırlık ve geçiş blokları",
    },
    {
      key: "free",
      label: "Serbest & Dinlenme",
      minutes: freeMinutes,
      percent: pct(freeMinutes),
      description: "Sosyal yaşam, mola ve plansız esnek zaman",
    },
  ];
}

function buildCalibrationNote(plannedMinutes: number, actualMinutes: number): string {
  if (plannedMinutes === 0 && actualMinutes === 0) {
    return "Henüz plan veya aktivite kaydı yok. Örnek senaryolarla gün özetini inceleyebilir veya Bugün sekmesinden kayıt ekleyebilirsin.";
  }
  if (plannedMinutes === 0) {
    return `Plansız akışta ${formatDuration(actualMinutes)} odak kaydı üretildi. Yarın için 2 temel blok sabitlemek sürekliliği artırır.`;
  }
  const ratio = Math.round((actualMinutes / plannedMinutes) * 100);
  if (ratio >= 85 && ratio <= 115) {
    return `Planlama kalibrasyonu çok dengeli (%${ratio}). Planladığın süre (${formatDuration(plannedMinutes)}) ile gerçekleşen (${formatDuration(actualMinutes)}) birbiriyle örtüşüyor.`;
  }
  if (ratio < 85) {
    return `Planlanan ${formatDuration(plannedMinutes)} sürenin %${ratio} kadarı (${formatDuration(actualMinutes)}) gerçekleşti. Yarın blok sürelerini %15 daha kompakt tutmak tamamlama hissini güçlendirir.`;
  }
  return `Planlanan sürenin (%${ratio}) üzerine çıktın (${formatDuration(actualMinutes)}). Yüksek ivmeyi korurken mola bloklarını atlamamaya dikkat et.`;
}

function resolveBlockModule(block: PlanBlock): DayActivityModule {
  if (block.link?.module) return block.link.module;
  const cat = block.category.toLowerCase();
  if (cat.includes("sınav") || cat.includes("exam")) return "exams";
  if (cat.includes("kitap") || cat.includes("okuma") || cat.includes("book")) return "library";
  if (cat.includes("spor") || cat.includes("sport")) return "sports";
  if (cat.includes("dil") || cat.includes("lang")) return "language";
  if (cat.includes("islam") || cat.includes("ibadet")) return "islam";
  if (cat.includes("ders") || cat.includes("teknik") || cat.includes("kod")) return "tech";
  return "other";
}

export function buildDailySummaryViewModel(params: {
  dateKey: string;
  scenarioId: SummaryScenarioId;
  plan: DayPlanData;
  activities: DayActivity[];
  feed: DayFeed;
  bedtimeOverride?: string;
  wakeOverride?: string;
}): DailySummaryViewModel {
  const { dateKey, scenarioId, plan, activities, feed, bedtimeOverride, wakeOverride } = params;

  if (scenarioId !== "live") {
    const preset = PRESET_CONFIGS[scenarioId];
    const actualBedtime = bedtimeOverride ?? preset.actualBedtime;
    const actualWake = wakeOverride ?? preset.actualWake;
    const sleep = buildSleepSummary(preset.plannedBedtime, preset.plannedWake, actualBedtime, actualWake);
    const totalFocusMinutes = preset.byModule.reduce((acc, m) => acc + m.actualMinutes, 0);
    const plannedTotalMinutes = preset.byModule.reduce((acc, m) => acc + m.plannedMinutes, 0);
    const completedPlansCount = preset.plans.filter(p => p.status === "completed").length;
    const planRatio = preset.plans.length > 0 ? completedPlansCount / preset.plans.length : 1;
    const rhythmScore = Math.min(98, Math.round(sleep.adherencePercent * 0.45 + planRatio * 55));

    return {
      dateKey,
      scenarioId,
      isLiveEmpty: false,
      dayClosed: preset.dayClosed,
      headline: preset.headline,
      subheadline: preset.subheadline,
      rhythmScore,
      sleep,
      macroBuckets: buildMacroBuckets(sleep.sleepMinutes, totalFocusMinutes, plannedTotalMinutes),
      totalFocusMinutes,
      plannedTotalMinutes,
      calibrationNote: buildCalibrationNote(plannedTotalMinutes, totalFocusMinutes),
      byModule: preset.byModule,
      plans: preset.plans,
      completedPlansCount,
      extraActivitiesCount: preset.extraActivitiesCount,
      mood: preset.mood,
      reflectionTags: preset.reflectionTags,
      note: preset.note,
    };
  }

  const plannedBedtime = plan.sleep || "23:00";
  const plannedWake = plan.wake || "07:00";
  const actualBedtime = bedtimeOverride ?? clockOfIso(plan.rituals?.closedAt) ?? plannedBedtime;
  const actualWake = wakeOverride ?? clockOfIso(plan.rituals?.startedAt) ?? plannedWake;
  const sleep = buildSleepSummary(plannedBedtime, plannedWake, actualBedtime, actualWake);

  const activitySummary = summarizeDayActivities(activities);
  const planItems = [...feed.timeline, ...feed.anytime].filter((item): item is DayFeedPlanItem => item.kind === "plan");

  const plannedByModule = new Map<DayActivityModule, number>();
  for (const item of planItems) {
    const mod = resolveBlockModule(item.block);
    const mins = getBlockMinutes(item.block);
    plannedByModule.set(mod, (plannedByModule.get(mod) ?? 0) + mins);
  }

  const allModules = new Set<DayActivityModule>([
    ...activitySummary.byModule.map(m => m.module),
    ...plannedByModule.keys(),
  ]);

  const totalFocusMinutes = activitySummary.totalMinutes;
  const plannedTotalMinutes = planItems.reduce((sum, item) => sum + getBlockMinutes(item.block), 0);

  const byModule: ModuleTimeAllocation[] = Array.from(allModules)
    .map(mod => {
      const actualEntry = activitySummary.byModule.find(m => m.module === mod);
      const actualMinutes = actualEntry?.minutes ?? 0;
      const plannedMinutes = plannedByModule.get(mod) ?? 0;
      const sessionCount = actualEntry?.count ?? 0;
      const shareBase = totalFocusMinutes > 0 ? totalFocusMinutes : Math.max(1, plannedTotalMinutes);
      const shareSource = totalFocusMinutes > 0 ? actualMinutes : plannedMinutes;
      const sharePercent = Math.round((shareSource / shareBase) * 100);
      const latestItem = activities.find(a => a.module === mod);
      const highlightMetric =
        latestItem?.detail ??
        (sessionCount > 0 ? `${sessionCount} kayıt · ${formatDuration(actualMinutes)}` : "Planlandı · Kayıt bekliyor");

      return {
        module: mod,
        plannedMinutes,
        actualMinutes,
        sharePercent,
        sessionCount,
        highlightMetric,
      };
    })
    .sort((a, b) => b.actualMinutes - a.actualMinutes || b.plannedMinutes - a.plannedMinutes);

  const plans: SummaryPlanItem[] = planItems.map(item => {
    const durationMins = getBlockMinutes(item.block);
    const loggedMins = item.activities.reduce((sum, a) => sum + a.durationMinutes, 0);
    return {
      id: item.block.id,
      title: item.block.title,
      timeRange: isTimed(item.block)
        ? `${item.block.start} – ${item.block.end}`
        : `Gün boyu · ${formatDuration(durationMins)}`,
      module: resolveBlockModule(item.block),
      plannedMinutes: durationMins,
      actualMinutes: loggedMins,
      status: isFeedPlanComplete(item) ? "completed" : item.status === "partial" ? "partial" : "pending",
    };
  });

  const isLiveEmpty = plans.length === 0 && activities.length === 0;
  const completedPlansCount = feed.summary.completedPlans;
  const planRatio = plans.length > 0 ? completedPlansCount / plans.length : totalFocusMinutes > 0 ? 0.8 : 0.6;
  const rhythmScore = Math.min(99, Math.round(sleep.adherencePercent * 0.5 + planRatio * 50));

  return {
    dateKey,
    scenarioId: "live",
    isLiveEmpty,
    dayClosed: Boolean(plan.rituals?.closedAt),
    headline: isLiveEmpty
      ? "Günün özeti kayıtlarınla şekilleniyor"
      : `${formatDuration(totalFocusMinutes)} odak ve ${completedPlansCount}/${plans.length} plan tamamlandı`,
    subheadline: isLiveEmpty
      ? "Canlı veride henüz kayıt yok; üstteki senaryo sekmelerinden örnek bir gün özetini hemen deneyimleyebilirsin."
      : "Uyku ritmin, odak dağılımın ve gün sonu kapanış adımların tek bakışta aşağıda yer alıyor.",
    rhythmScore,
    sleep,
    macroBuckets: buildMacroBuckets(sleep.sleepMinutes, totalFocusMinutes, plannedTotalMinutes),
    totalFocusMinutes,
    plannedTotalMinutes,
    calibrationNote: buildCalibrationNote(plannedTotalMinutes, totalFocusMinutes),
    byModule,
    plans,
    completedPlansCount,
    extraActivitiesCount: feed.summary.extras,
    mood: plan.rituals?.mood,
    reflectionTags: plan.rituals?.closedAt ? ["Planlı ilerledim"] : [],
    note: plan.rituals?.note ?? "",
  };
}
