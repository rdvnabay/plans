/**
 * Namaz vakitleri, test zaman çizelgesi ve gün akışı blokları için saf yardımcılar.
 */

import { formatClock, formatDuration, parseClock, type PlanBlock } from "./day-plan";

export type PrayerTimeId = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export type PrayerFardField = "fajrFard" | "dhuhrFard" | "asrFard" | "maghribFard" | "ishaFard";

export interface PrayerTimeDefinition {
  id: PrayerTimeId;
  name: string;
  planTitle: string;
  fardField: PrayerFardField;
  defaultTime: string;
  defaultDurationMinutes: number;
}

export interface PrayerScheduleItem {
  id: PrayerTimeId;
  name: string;
  planTitle: string;
  fardField: PrayerFardField;
  /** Vakit başlangıç saati ("SS:DD"). */
  time: string;
  /** Namaz için ayrılan süre (dk). */
  durationMinutes: number;
  /** Akış bloğunun bitiş saati ("SS:DD"). */
  endTime: string;
}

export interface PrayerTestScheduleSettings {
  showInFlow: boolean;
  cityLabel: string;
  times: Record<PrayerTimeId, string>;
  durations: Record<PrayerTimeId, number>;
}

export interface PrayerCountdownSnapshot {
  current: PrayerScheduleItem;
  next: PrayerScheduleItem;
  remainingMinutes: number;
  remainingLabel: string;
  passedPercent: number;
  windowStartClock: string;
  windowEndClock: string;
}

export interface TodayPrayerBlockMeta {
  prayerId: PrayerTimeId;
  name: string;
  fardField: PrayerFardField;
  time: string;
  durationMinutes: number;
}

export const PRAYER_DURATION_LIMITS = {
  min: 5,
  max: 60,
} as const;

export const PRAYER_BLOCK_ID_PREFIX = "prayer-slot-";

export const PRAYER_TIME_DEFINITIONS: readonly PrayerTimeDefinition[] = [
  {
    id: "fajr",
    name: "Sabah",
    planTitle: "Sabah namazı",
    fardField: "fajrFard",
    defaultTime: "06:12",
    defaultDurationMinutes: 15,
  },
  {
    id: "dhuhr",
    name: "Öğle",
    planTitle: "Öğle namazı",
    fardField: "dhuhrFard",
    defaultTime: "12:54",
    defaultDurationMinutes: 20,
  },
  {
    id: "asr",
    name: "İkindi",
    planTitle: "İkindi namazı",
    fardField: "asrFard",
    defaultTime: "15:42",
    defaultDurationMinutes: 15,
  },
  {
    id: "maghrib",
    name: "Akşam",
    planTitle: "Akşam namazı",
    fardField: "maghribFard",
    defaultTime: "18:14",
    defaultDurationMinutes: 15,
  },
  {
    id: "isha",
    name: "Yatsı",
    planTitle: "Yatsı namazı",
    fardField: "ishaFard",
    defaultTime: "19:38",
    defaultDurationMinutes: 25,
  },
] as const;

export const DEFAULT_PRAYER_TEST_SCHEDULE: PrayerTestScheduleSettings = {
  showInFlow: true,
  cityLabel: "İstanbul (Test)",
  times: {
    fajr: "06:12",
    dhuhr: "12:54",
    asr: "15:42",
    maghrib: "18:14",
    isha: "19:38",
  },
  durations: {
    fajr: 15,
    dhuhr: 20,
    asr: 15,
    maghrib: 15,
    isha: 25,
  },
};

const MINUTES_PER_DAY = 24 * 60;

export function isPrayerBlockId(id: string): boolean {
  return id.startsWith(PRAYER_BLOCK_ID_PREFIX);
}

export function clampPrayerDuration(minutes: number): number {
  if (!Number.isFinite(minutes)) return PRAYER_DURATION_LIMITS.min;
  return Math.min(PRAYER_DURATION_LIMITS.max, Math.max(PRAYER_DURATION_LIMITS.min, Math.round(minutes)));
}

/** Cihaz deposundan okunan bilinmeyen test vakit ayarını güvenle normalize eder. */
export function normalizePrayerTestSchedule(value: unknown): PrayerTestScheduleSettings {
  if (!value || typeof value !== "object") {
    return {
      ...DEFAULT_PRAYER_TEST_SCHEDULE,
      times: { ...DEFAULT_PRAYER_TEST_SCHEDULE.times },
      durations: { ...DEFAULT_PRAYER_TEST_SCHEDULE.durations },
    };
  }
  const record = value as Record<string, unknown>;
  const rawTimes = record.times && typeof record.times === "object" ? (record.times as Record<string, unknown>) : {};
  const rawDurations =
    record.durations && typeof record.durations === "object" ? (record.durations as Record<string, unknown>) : {};

  const times = { ...DEFAULT_PRAYER_TEST_SCHEDULE.times };
  const durations = { ...DEFAULT_PRAYER_TEST_SCHEDULE.durations };

  for (const def of PRAYER_TIME_DEFINITIONS) {
    const rawTime = rawTimes[def.id];
    if (typeof rawTime === "string" && parseClock(rawTime) !== null) {
      times[def.id] = rawTime;
    }
    const rawDuration = rawDurations[def.id];
    if (typeof rawDuration === "number" && Number.isFinite(rawDuration)) {
      durations[def.id] = clampPrayerDuration(rawDuration);
    }
  }

  return {
    showInFlow: typeof record.showInFlow === "boolean" ? record.showInFlow : DEFAULT_PRAYER_TEST_SCHEDULE.showInFlow,
    cityLabel:
      typeof record.cityLabel === "string" && record.cityLabel.trim()
        ? record.cityLabel.trim()
        : DEFAULT_PRAYER_TEST_SCHEDULE.cityLabel,
    times,
    durations,
  };
}

/** Ayarlardan kronolojik 5 vakit saat ve süre listesini üretir. */
export function getPrayerScheduleItems(settings: PrayerTestScheduleSettings): PrayerScheduleItem[] {
  return PRAYER_TIME_DEFINITIONS.map(def => {
    const rawClock = settings.times[def.id];
    const startMinutes = parseClock(rawClock) ?? parseClock(def.defaultTime) ?? 0;
    const durationMinutes = clampPrayerDuration(settings.durations[def.id] ?? def.defaultDurationMinutes);
    const clampedStart = Math.min(startMinutes, MINUTES_PER_DAY - 2);
    const endMinutes = Math.min(MINUTES_PER_DAY - 1, clampedStart + durationMinutes);

    return {
      id: def.id,
      name: def.name,
      planTitle: def.planTitle,
      fardField: def.fardField,
      time: formatClock(clampedStart),
      durationMinutes: Math.max(1, endMinutes - clampedStart),
      endTime: formatClock(endMinutes),
    };
  }).sort((first, second) => (parseClock(first.time) ?? 0) - (parseClock(second.time) ?? 0));
}

/** Verilen gün içi dakikasına göre mevcut vakti, sonraki vakti ve kalan süreyi hesaplar. */
export function computePrayerCountdown(
  items: readonly PrayerScheduleItem[],
  nowMinutes: number
): PrayerCountdownSnapshot | null {
  if (items.length === 0) return null;

  const entries = [...items]
    .sort((first, second) => (parseClock(first.time) ?? 0) - (parseClock(second.time) ?? 0))
    .map(item => ({ item, start: parseClock(item.time) ?? 0 }));
  const firstEntry = entries[0];
  const lastEntry = entries[entries.length - 1];
  if (!firstEntry || !lastEntry) return null;

  const safeNow = ((Math.floor(nowMinutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;

  let currentIndex = -1;
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (entry && entry.start <= safeNow) {
      currentIndex = index;
    }
  }

  let currentEntry = lastEntry;
  let nextEntry = firstEntry;
  let windowMinutes: number;
  let elapsedMinutes: number;
  let remainingMinutes: number;

  if (currentIndex === -1) {
    windowMinutes = MINUTES_PER_DAY - lastEntry.start + firstEntry.start;
    elapsedMinutes = MINUTES_PER_DAY - lastEntry.start + safeNow;
    remainingMinutes = firstEntry.start - safeNow;
  } else if (currentIndex === entries.length - 1) {
    currentEntry = entries[currentIndex] ?? lastEntry;
    nextEntry = firstEntry;
    windowMinutes = MINUTES_PER_DAY - currentEntry.start + firstEntry.start;
    elapsedMinutes = safeNow - currentEntry.start;
    remainingMinutes = MINUTES_PER_DAY - safeNow + firstEntry.start;
  } else {
    currentEntry = entries[currentIndex] ?? firstEntry;
    nextEntry = entries[currentIndex + 1] ?? firstEntry;
    windowMinutes = Math.max(1, nextEntry.start - currentEntry.start);
    elapsedMinutes = safeNow - currentEntry.start;
    remainingMinutes = nextEntry.start - safeNow;
  }

  const passedPercent =
    windowMinutes > 0 ? Math.min(100, Math.max(0, Math.round((elapsedMinutes / windowMinutes) * 100))) : 0;
  const remainingLabel = remainingMinutes <= 0 ? "Vakit girdi" : formatDuration(remainingMinutes);

  return {
    current: currentEntry.item,
    next: nextEntry.item,
    remainingMinutes,
    remainingLabel,
    passedPercent,
    windowStartClock: currentEntry.item.time,
    windowEndClock: nextEntry.item.time,
  };
}

export function buildTodayPrayerBlocks(
  settings: PrayerTestScheduleSettings,
  dateKey: string,
  options?: {
    fardDoneByField?: Partial<Record<PrayerFardField, boolean>>;
    existingBlocks?: readonly PlanBlock[];
  }
): {
  blocks: PlanBlock[];
  prayerMetaByBlockId: ReadonlyMap<string, TodayPrayerBlockMeta>;
} {
  const prayerMetaByBlockId = new Map<string, TodayPrayerBlockMeta>();
  if (!settings.showInFlow) {
    return { blocks: [], prayerMetaByBlockId };
  }

  const existingIslamIds = new Set<string>();
  for (const block of options?.existingBlocks ?? []) {
    if (block.link?.module === "islam" && block.link.refId) {
      existingIslamIds.add(block.link.refId);
    }
  }

  const items = getPrayerScheduleItems(settings);
  const blocks: PlanBlock[] = [];

  for (const item of items) {
    // Kullanıcı aynı vakit için kendi planını eklediyse ikinci bir sanal vakit satırı üretme.
    if (existingIslamIds.has(item.id)) continue;

    const blockId = `${PRAYER_BLOCK_ID_PREFIX}${dateKey}-${item.id}`;
    blocks.push({
      id: blockId,
      title: item.planTitle,
      category: "Namaz",
      start: item.time,
      end: item.endTime,
      done: Boolean(options?.fardDoneByField?.[item.fardField]),
    });

    prayerMetaByBlockId.set(blockId, {
      prayerId: item.id,
      name: item.name,
      fardField: item.fardField,
      time: item.time,
      durationMinutes: item.durationMinutes,
    });
  }

  return { blocks, prayerMetaByBlockId };
}
