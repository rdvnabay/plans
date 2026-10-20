import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createEmptyDayPlan,
  mergeDayPlans,
  normalizeRituals,
  normalizeWeekdays,
  parseClock,
  type DayPlanData,
  type PlanBlock,
  type PlanLink,
  type RecurringPlan,
  type RecurringPlanBlock,
  type Weekday,
} from "@personalhub/shared";
import {
  MobileApiError,
  mobileApi,
  type DailyTimelineActivityDto,
  type DailyTimelineActivityPayload,
  type DailyTimelineDayDto,
  type PlanContentPayload,
} from "@/api/client";
import { moduleCatalog } from "@/features/modules/moduleCatalog";

/**
 * Plan deposunun sunucu eşitlemesi. Cihazdaki depo arayüzün kaynağıdır (çevrimdışı da çalışır);
 * her değişiklik kalıcı bir gönderim kuyruğuna yazılır ve sırayla sunucuya gönderilir.
 * Kimlikler cihazda UUID olarak üretildiği için tekrar gönderim güvenlidir.
 */

export const syncStoragePrefix = "personalhub.mobile.planSync.";
const outboxKey = `${syncStoragePrefix}outbox`;
/** Son eşitlenen sunucu hali (sürüm + plan): çakışmada üç yollu birleştirmenin tabanı. */
const baseKey = (dateKey: string) => `${syncStoragePrefix}base.${dateKey}`;
/** Sunucunun kalıcı olarak reddettiği işlemler: kaybolmasın, kullanıcıya bildirilsin diye saklanır. */
const failedKey = `${syncStoragePrefix}failed`;
const MAX_CONFLICT_RETRIES = 3;
const MAX_FAILED = 50;

/** Reddedilen işlem; gün işlemlerinde o anki cihaz hali de saklanır (sonraki çekme onu ezse de kurtarılabilsin). */
export type FailedPlanSync = { op: PlanSyncOp; status?: number; failedAt: string; day?: DayPlanData };

type SyncedDay = { version: number; plan: DayPlanData };

export type PlanSyncOp =
  | { kind: "day"; dateKey: string }
  | { kind: "createRule"; rule: RecurringPlan }
  | {
      kind: "updateRule";
      ruleId: string;
      from: string;
      block: RecurringPlanBlock;
      weekdays: Weekday[];
      /** Yoksa tekrar süresizdir. */
      endDate?: string;
      newId?: string;
      /** Tekrar biterken o günün tekil plana dönüşen örneğinin kimliği (cihazdakiyle aynı olsun). */
      singleActivityId?: string;
    }
  | { kind: "deleteRule"; ruleId: string; from: string };

type SyncSource = {
  /** Gönderim anındaki kayıtlı gün (sanal tekrar örnekleri hariç). */
  readStoredDay: (dateKey: string) => Promise<DayPlanData | undefined>;
  /**
   * Çakışmada birleştirilen hali cihaza yazar (kuyruğa almadan). Gün bu arada değiştiyse yazmaz ve false döner;
   * gönderim bir sonraki denemede yeni hali birleştirir.
   */
  applyMergedDay: (dateKey: string, merged: DayPlanData, expected: DayPlanData) => Promise<boolean>;
};

let source: SyncSource | null = null;
let outbox: PlanSyncOp[] | null = null;
let outboxLoading: Promise<PlanSyncOp[]> | null = null;
let flushing: Promise<void> | null = null;
const bases = new Map<string, SyncedDay | null>();
/** Şu an gönderilen işlem; birleştirme sırasında kuyruktan silinmez. */
let inFlight: PlanSyncOp | null = null;
let failed: FailedPlanSync[] | null = null;
const failureListeners = new Set<() => void>();

export function configurePlanSync(next: SyncSource | null) {
  source = next;
}

async function loadOutbox(): Promise<PlanSyncOp[]> {
  if (outbox) return outbox;
  outboxLoading ??= (async () => {
    try {
      const stored = await AsyncStorage.getItem(outboxKey);
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      outbox = Array.isArray(parsed) ? (parsed as PlanSyncOp[]) : [];
    } catch {
      outbox = [];
    }
    outboxLoading = null;
    return outbox;
  })();
  return outboxLoading;
}

async function persistOutbox() {
  await AsyncStorage.setItem(outboxKey, JSON.stringify(outbox ?? []));
}

/** Kuyruğa ekler ve göndermeyi başlatır. Aynı günün önceki gönderimi en sona taşınır (en güncel hali gider). */
export async function enqueuePlanSync(...ops: PlanSyncOp[]): Promise<void> {
  const queue = await loadOutbox();
  for (const op of ops) {
    if (op.kind === "day") {
      const index = queue.findIndex(item => item !== inFlight && item.kind === "day" && item.dateKey === op.dateKey);
      if (index >= 0) queue.splice(index, 1);
    }
    queue.push(op);
  }
  await persistOutbox();
  void flushPlanSync();
}

export async function hasPendingDaySync(dateKey: string): Promise<boolean> {
  return (await loadOutbox()).some(op => op.kind === "day" && op.dateKey === dateKey);
}

export async function hasPendingRuleSync(): Promise<boolean> {
  return (await loadOutbox()).some(op => op.kind !== "day");
}

/** Kuyruğu sırayla gönderir. Ağ/oturum hatasında durur (sonraki değişiklikte ya da açılışta yeniden denenir). */
export function flushPlanSync(): Promise<void> {
  flushing ??= (async () => {
    try {
      const queue = await loadOutbox();
      while (queue.length) {
        const op = queue[0]!;
        inFlight = op;
        try {
          await send(op);
        } catch (error) {
          if (!isPermanentFailure(error)) return;
          // Sunucu isteği kalıcı olarak reddetti (ör. doğrulama, silinmiş kural): kuyruğu tıkamasın diye
          // kuyruktan çıkar, ama sessizce kaybolmasın diye saklanır ve kullanıcıya bildirilir.
          await recordFailure(op, error);
        } finally {
          inFlight = null;
        }
        const index = queue.indexOf(op);
        if (index >= 0) queue.splice(index, 1);
        await persistOutbox();
      }
    } finally {
      flushing = null;
    }
  })();
  return flushing;
}

async function loadFailures(): Promise<FailedPlanSync[]> {
  if (failed) return failed;
  try {
    const stored = await AsyncStorage.getItem(failedKey);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    failed ??= Array.isArray(parsed) ? (parsed as FailedPlanSync[]) : [];
  } catch {
    failed ??= [];
  }
  // Diskten ilk okumada sayıyı gösteren abonelere haber verilir.
  failureListeners.forEach(listener => listener());
  return failed;
}

async function saveFailures(next: FailedPlanSync[]) {
  failed = next;
  failureListeners.forEach(listener => listener());
  await AsyncStorage.setItem(failedKey, JSON.stringify(next));
}

async function recordFailure(op: PlanSyncOp, error: unknown) {
  const day = op.kind === "day" ? await source?.readStoredDay(op.dateKey) : undefined;
  const entry: FailedPlanSync = {
    op,
    ...(error instanceof MobileApiError && error.status ? { status: error.status } : {}),
    failedAt: new Date().toISOString(),
    ...(day ? { day } : {}),
  };
  try {
    await saveFailures([...(await loadFailures()), entry].slice(-MAX_FAILED));
  } catch {
    // Kayıt yazılamasa da kuyruk ilerlemeli.
  }
}

/** Eşitlenemeyen (sunucunun reddettiği) değişiklikler; en eskisi önce. */
export async function getPlanSyncFailures(): Promise<FailedPlanSync[]> {
  return [...(await loadFailures())];
}

/** Kullanıcı bildirimi gördüğünde: kayıtları siler. */
export async function dismissPlanSyncFailures(): Promise<void> {
  await saveFailures([]);
}

/** Bellekteki kayıt sayısı (henüz okunmadıysa 0); `subscribePlanSyncFailures` ile birlikte kullanılır. */
export function getPlanSyncFailureCount(): number {
  return failed?.length ?? 0;
}

export function subscribePlanSyncFailures(listener: () => void): () => void {
  failureListeners.add(listener);
  return () => {
    failureListeners.delete(listener);
  };
}

function isPermanentFailure(error: unknown): boolean {
  const status = error instanceof MobileApiError ? error.status : undefined;
  return status !== undefined && status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
}

async function send(op: PlanSyncOp): Promise<void> {
  switch (op.kind) {
    case "day":
      await sendDay(op.dateKey);
      return;
    case "createRule":
      await mobileApi.createRecurringPlan({
        id: op.rule.id,
        ...toContentPayload(op.rule.block),
        weekdays: op.rule.weekdays,
        startDate: op.rule.startDate,
        endDate: op.rule.endDate ?? null,
      });
      return;
    case "updateRule":
      await mobileApi.updateRecurringPlan(op.ruleId, op.from, {
        ...toContentPayload(op.block),
        weekdays: op.weekdays,
        endDate: op.endDate ?? null,
        newPlanId: op.newId ?? null,
        singleActivityId: op.singleActivityId ?? null,
      });
      return;
    case "deleteRule":
      try {
        await mobileApi.deleteRecurringPlan(op.ruleId, op.from);
      } catch (error) {
        // Kural sunucuda zaten yoksa silme tamamlanmış sayılır.
        if (error instanceof MobileApiError && error.status === 404) return;
        throw error;
      }
  }
}

/**
 * Günü bilinen sürümle gönderir. Sunucu "başka yerde değişti" (409) derse güncel hali çeker, üç yollu
 * birleştirir, cihaza yazar ve birleşmiş hali yeni sürümle tekrar gönderir.
 */
async function sendDay(dateKey: string): Promise<void> {
  for (let attempt = 0; attempt < MAX_CONFLICT_RETRIES; attempt += 1) {
    const day = await source?.readStoredDay(dateKey);
    if (!day || !source) return;
    const base = await readBase(dateKey);
    try {
      const { data } = await mobileApi.saveDailyTimelineDay(dateKey, {
        wakeTime: day.wake,
        sleepTime: day.sleep,
        activities: day.activities.map(toActivityPayload),
        handledRecurringPlanIds: day.handledRecurring ?? [],
        expectedVersion: base?.version ?? 0,
        // Taban sürüm eşleşmeden yazılmaz; bu yüzden ritüeller her zaman cihazdaki haliyle gönderilebilir.
        rituals: {
          startedAt: day.rituals?.startedAt ?? null,
          closedAt: day.rituals?.closedAt ?? null,
          mood: day.rituals?.mood ?? null,
          note: day.rituals?.note ?? null,
        },
      });
      await rememberSyncedDay(dateKey, { version: data.version, plan: fromDayDto(data) });
      return;
    } catch (error) {
      if (!(error instanceof MobileApiError && error.status === 409)) throw error;
      const remote = await fetchStoredDay(dateKey);
      const remotePlan = remote?.plan ?? createEmptyDayPlan();
      // Gün bu arada cihazda değiştiyse birleşik hal yazılmaz. Taban da ilerletilmez: aksi halde sonraki deneme
      // sunucunun yeni halini taban sayıp çakışmasız gönderir ve başka cihazdaki değişiklikleri silerdi.
      if (!(await source.applyMergedDay(dateKey, mergeDayPlans(base?.plan ?? null, day, remotePlan), day))) continue;
      await rememberSyncedDay(dateKey, remote ?? { version: 0, plan: remotePlan });
    }
  }
  // Sürekli çakışma: kalıcı hata sayılmasın (kuyrukta kalsın), sonraki tetiklemede yeniden denensin.
  throw new MobileApiError("Gün eşitlenemedi; sonra yeniden denenecek.");
}

async function readBase(dateKey: string): Promise<SyncedDay | null> {
  if (bases.has(dateKey)) return bases.get(dateKey) ?? null;
  try {
    const stored = await AsyncStorage.getItem(baseKey(dateKey));
    const parsed = stored ? (JSON.parse(stored) as SyncedDay) : null;
    const base = parsed && typeof parsed.version === "number" && parsed.plan ? parsed : null;
    bases.set(dateKey, base);
    return base;
  } catch {
    return null;
  }
}

/** Sunucuyla eşleşen son hali saklar (çekmede ve başarılı gönderimde). */
export async function rememberSyncedDay(dateKey: string, synced: SyncedDay): Promise<void> {
  bases.set(dateKey, synced);
  await AsyncStorage.setItem(baseKey(dateKey), JSON.stringify(synced));
}

/** Sunucudaki gün (yalnız kayıtlı planlar; tekrar örnekleri cihazda kurallardan üretilir). */
export async function fetchStoredDay(dateKey: string): Promise<SyncedDay | null> {
  const { data } = await mobileApi.getDailyTimelineDay(dateKey);
  if (!data) return null;
  return { version: data.version, plan: fromDayDto(data) };
}

export async function fetchRecurringPlans(): Promise<RecurringPlan[]> {
  const { data } = await mobileApi.getRecurringPlans();
  return data.flatMap(dto => {
    const weekdays = normalizeWeekdays(dto.weekdays);
    if (!weekdays.length) return [];
    return [
      {
        id: dto.id,
        block: fromContentDto(dto),
        weekdays,
        startDate: dto.startDate,
        ...(dto.endDate ? { endDate: dto.endDate } : {}),
      },
    ];
  });
}

/** Çıkışta: kuyruğu ve eşitleme tabanlarını bellekte ve depoda temizler. */
export async function resetPlanSync() {
  outbox = [];
  outboxLoading = null;
  bases.clear();
  failed = [];
  failureListeners.forEach(listener => listener());
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(keys.filter(key => key.startsWith(syncStoragePrefix)));
}

/** Yalnızca testler için: bellekteki kuyruk durumunu sıfırlar (depo testte ayrıca temizlenir). */
export function resetPlanSyncForTests() {
  source = null;
  outbox = null;
  outboxLoading = null;
  flushing = null;
  inFlight = null;
  bases.clear();
  failed = null;
}

// --- Eşleme ---

const typeByModule: Record<PlanLink["module"], PlanContentPayload["type"]> = {
  library: "reading",
  exams: "study",
  sports: "sport",
  language: "language",
};
const linkModules = Object.keys(typeByModule) as PlanLink["module"][];

/** Kategori sunucuda tutulmaz; formdaki gibi bağlı modülün adından türetilir. */
export function categoryFor(module: string | null | undefined): string {
  return moduleCatalog.find(entry => entry.key === module)?.title ?? "Genel";
}

export function toContentPayload(block: RecurringPlanBlock): PlanContentPayload {
  const timed = parseClock(block.start) !== null && parseClock(block.end) !== null;
  return {
    // Sunucu sınırı 120 karakter; daha uzun başlık gönderimi kalıcı olarak reddettirmesin.
    title: block.title.trim().slice(0, 120) || "Plan",
    type: block.link ? typeByModule[block.link.module] : "other",
    start: timed ? block.start! : null,
    end: timed ? block.end! : null,
    sourceModuleKey: block.link?.module ?? null,
    sourceRecordId: block.link?.refId.slice(0, 150) || null,
    sourceLabel: block.link?.label.slice(0, 250) || null,
    examType: block.link?.examType?.slice(0, 20) ?? null,
    targetUnit: block.target?.unit ?? null,
    targetValue: block.target?.value ?? null,
    category: block.category.slice(0, 60) || null,
  };
}

export function toActivityPayload(block: PlanBlock): DailyTimelineActivityPayload {
  return {
    id: block.id,
    ...toContentPayload(block),
    status: block.done ? "completed" : "planned",
    recurringPlanId: block.recurringId ?? null,
  };
}

function fromContentDto(dto: PlanContentPayload & { linkedBookTitle?: string | null }): RecurringPlanBlock {
  const module = linkModules.find(item => item === dto.sourceModuleKey);
  const timed = parseClock(dto.start ?? undefined) !== null && parseClock(dto.end ?? undefined) !== null;
  const link: PlanLink | undefined =
    module && dto.sourceRecordId
      ? {
          module,
          refId: dto.sourceRecordId,
          label: dto.sourceLabel ?? dto.linkedBookTitle ?? dto.title,
          ...(dto.examType ? { examType: dto.examType } : {}),
        }
      : undefined;
  return {
    title: dto.title,
    // Kategori eski kayıtlarda yoksa formdaki gibi bağlı modülden türetilir.
    category: dto.category?.trim() || categoryFor(module),
    ...(timed ? { start: dto.start!, end: dto.end! } : {}),
    ...(link ? { link } : {}),
    ...(dto.targetUnit && dto.targetValue ? { target: { unit: dto.targetUnit, value: dto.targetValue } } : {}),
  };
}

export function fromActivityDto(dto: DailyTimelineActivityDto): PlanBlock {
  return {
    id: dto.id,
    ...fromContentDto(dto),
    done: dto.status === "completed",
    ...(dto.recurringPlanId ? { recurringId: dto.recurringPlanId } : {}),
  };
}

export function fromDayDto(dto: DailyTimelineDayDto): DayPlanData {
  const rituals = normalizeRituals({
    startedAt: dto.startedAt,
    closedAt: dto.closedAt,
    mood: dto.mood,
    note: dto.note,
  });
  return {
    wake: dto.wakeTime,
    sleep: dto.sleepTime,
    activities: dto.activities.filter(activity => !activity.isRecurringInstance).map(fromActivityDto),
    ...(dto.handledRecurringPlanIds.length ? { handledRecurring: dto.handledRecurringPlanIds } : {}),
    ...(rituals ? { rituals } : {}),
  };
}
