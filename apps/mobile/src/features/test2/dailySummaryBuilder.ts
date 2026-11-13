import {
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
import type { DailySummaryViewModel, ModuleHighlight, SleepSummary, SummaryPlanItem } from "./types";

const MINUTES_IN_DAY = 24 * 60;
const TARGET_SLEEP_MINUTES = 8 * 60;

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

  if (sleepMinutes >= 420 && sleepMinutes <= 540) {
    return {
      plannedBedtime,
      plannedWake,
      actualBedtime,
      actualWake,
      sleepMinutes,
      targetSleepMinutes,
      awakeMinutes,
      statusLabel: "İdeal Biyoritim",
      insight: `${formatDuration(sleepMinutes)} dinlenme aralığı; bilişsel odaklanma ve hafıza için en verimli pencere.`,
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
      statusLabel: "Dinlenme Önerilir",
      insight: `Optimal uykunun ${formatDuration(deficit)} altındasın. Bu akşam erken dinlenmek yarınki enerjini korur.`,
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
    statusLabel: "Geniş Dinlenme",
    insight: `${formatDuration(sleepMinutes)} derin uyku ile vücudun ve zihnin tamamen yenilendi.`,
  };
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
  plan: DayPlanData;
  activities: DayActivity[];
  feed: DayFeed;
}): DailySummaryViewModel {
  const { dateKey, plan, activities, feed } = params;

  const plannedBedtime = plan.sleep || "23:00";
  const plannedWake = plan.wake || "07:00";
  const actualBedtime = clockOfIso(plan.rituals?.closedAt) ?? plannedBedtime;
  const actualWake = clockOfIso(plan.rituals?.startedAt) ?? plannedWake;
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

  const highlights: ModuleHighlight[] = Array.from(allModules)
    .map(mod => {
      const actualEntry = activitySummary.byModule.find(m => m.module === mod);
      const actualMinutes = actualEntry?.minutes ?? 0;
      const sessionCount = actualEntry?.count ?? 0;
      const shareBase = totalFocusMinutes > 0 ? totalFocusMinutes : Math.max(1, plannedTotalMinutes);
      const sharePercent = Math.round((actualMinutes / shareBase) * 100);
      const latestItem = activities.find(a => a.module === mod);
      const highlightMetric =
        latestItem?.detail ??
        (sessionCount > 0 ? `${sessionCount} seans` : "Kayıt bekliyor");

      return {
        module: mod,
        actualMinutes,
        sessionCount,
        highlightMetric,
        sharePercent,
      };
    })
    .filter(item => item.actualMinutes > 0 || (plannedByModule.get(item.module) ?? 0) > 0)
    .sort((a, b) => b.actualMinutes - a.actualMinutes);

  const allPlans: SummaryPlanItem[] = planItems.map(item => {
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

  const completedPlansCount = feed.summary.completedPlans;
  const totalPlansCount = allPlans.length;
  const unfinishedPlans = allPlans.filter(p => p.status !== "completed");
  const isLiveEmpty = allPlans.length === 0 && activities.length === 0;

  // Akıllı, motive edici başlık ve hikaye kurgusu
  let greetingTitle = "Günün Başarı Tablosu ✨";
  let storySummary = "Bugün senin için güzel bir adım oldu.";

  if (isLiveEmpty) {
    greetingTitle = "Günün Henüz Başlıyor 🌱";
    storySummary = "Bugün için henüz plan veya aktivite kaydın yok. Plan ekleyerek veya 'Yaptım' ile adımlarını kaydedebilirsin.";
  } else if (totalFocusMinutes >= 180) {
    greetingTitle = "Üretken ve Odaklı Bir Gün! 🚀";
    storySummary = `Bugün tam ${formatDuration(totalFocusMinutes)} odaklandın ve hedeflerine güçlü bir ivme kazandırdın.`;
  } else if (totalFocusMinutes > 0 && completedPlansCount > 0) {
    greetingTitle = "Güzel Bir İlerleme! 🌟";
    storySummary = `Bugün ${formatDuration(totalFocusMinutes)} odak ve ${completedPlansCount} tamamlanan planla günü değerli kıldın.`;
  } else if (completedPlansCount > 0) {
    greetingTitle = "Hedefler Yolunda! 🎯";
    storySummary = `${completedPlansCount} planını başarıyla tamamladın. Düzenli adımlar büyük fark yaratır.`;
  } else if (totalFocusMinutes > 0) {
    greetingTitle = "Odak Dolu Anlar ⏱️";
    storySummary = `Bugün ${formatDuration(totalFocusMinutes)} boyunca zihnini hedeflerine adadın.`;
  }

  const topModule = highlights[0];
  const topModuleTitle = topModule ? topModule.module : undefined;

  return {
    dateKey,
    isLiveEmpty,
    dayClosed: Boolean(plan.rituals?.closedAt),
    greetingTitle,
    storySummary,
    topModuleTitle,
    totalFocusMinutes,
    plannedTotalMinutes,
    completedPlansCount,
    totalPlansCount,
    extraActivitiesCount: feed.summary.extras,
    highlights,
    sleep,
    unfinishedPlans,
    allPlans,
    mood: plan.rituals?.mood,
    note: plan.rituals?.note ?? "",
  };
}
