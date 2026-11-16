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
import { moduleCatalog } from "@/features/modules";

/**
 * Plan deposunun sunucu eşitlemesi. Cihazdaki depo arayüzün kaynağıdır (çevrimdışı da çalışır);
 * her değişiklik kalıcı bir gönderim kuyruğuna yazılır ve sırayla sunucuya gönderilir.
 * Kimlikler cihazda UUID olarak üretildiği için tekrar gönderim güvenlidir.
 *
 * - Değişiklik ve kuyruk kaydı tek yazımda diske gider; gönderim yalnız diske yazılmış kuyruktan başlar.
 * - Geçici hatada (bağlantı, zaman aşımı, 408, 429, 5xx) üstel beklemeyle yeniden denenir.
 * - Kalıcı retteki (diğer 4xx) değişiklik cihazda korunur ve kullanıcıya bildirilir (`SyncIssueNotice`).
 * - Çıkışta kuyruk sürümü (`generation`) artar; önceki oturumdan kalan yanıt ve yazımlar yok sayılır.
 */

export const syncStoragePrefix = "personalhub.mobile.planSync.";
const outboxKey = `${syncStoragePrefix}outbox`;
/** Son eşitlenen sunucu hali (sürüm + plan): çakışmada üç yollu birleştirmenin tabanı. */
const baseKey = (dateKey: string) => `${syncStoragePrefix}base.${dateKey}`;
/** Sunucunun kalıcı olarak reddettiği işlemler: kaybolmasın, kullanıcıya bildirilsin diye saklanır. */
const failedKey = `${syncStoragePrefix}failed`;
const MAX_CONFLICT_RETRIES = 3;
const MAX_FAILED = 50;
/** Geçici hatadan sonraki bekleme: 5 sn'den başlar, her denemede ikiye katlanır, en çok 5 dk (±%20 sapmayla). */
const RETRY_BASE_MS = 5_000;
const RETRY_MAX_MS = 5 * 60_000;

/**
 * Reddedilen işlem. Gün işleminde reddedildiği andaki cihaz hali yedek olarak saklanır; gün, kayıt çözülene kadar
 * sunucudan çekilerek ezilmez. `message` yalnız doğrulama hatasında (400) sunucunun kullanıcıya gösterilebilir gerekçesidir.
 */
export type FailedPlanSync = { op: PlanSyncOp; status?: number; message?: string; failedAt: string; day?: DayPlanData };

type SyncedDay = { version: number; plan: DayPlanData };
type StorageEntry = readonly [key: string, value: string];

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
/** Diske yazılmış kuyruk; her yazımda yeni dizi olur. */
let outbox: PlanSyncOp[] | null = null;
let outboxLoading: Promise<PlanSyncOp[]> | null = null;
let flushing: Promise<void> | null = null;
const bases = new Map<string, SyncedDay | null>();
/** Şu an gönderilen işlem; birleştirme sırasında kuyruktan silinmez. */
let inFlight: PlanSyncOp | null = null;
let failed: FailedPlanSync[] | null = null;
const failureListeners = new Set<() => void>();
const NO_FAILURES: readonly FailedPlanSync[] = [];
/** Kuyruk sürümü: çıkışta artar; önceki oturumdan kalan yanıt, okuma ve yazımlar bundan sonra yok sayılır. */
let generation = 0;
/** Depo yazımlarının sırası (bkz. `serialize`). */
let writes: Promise<void> = Promise.resolve();
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let retryAttempt = 0;

export function configurePlanSync(next: SyncSource | null) {
  source = next;
}

// --- Depo ---

/**
 * Plan verisinin depo yazımlarını çağrı sırasıyla, tek tek yapar; disk bellekteki sırayı izler. Çıkıştan önce sıraya
 * girmiş ama başlamamış yazım atlanır (sonraki hesabın verisine karışmaz).
 */
function serialize(started: number, write: () => Promise<void>): Promise<void> {
  const run = writes.then(() => (started === generation ? write() : undefined));
  writes = run.catch(() => undefined);
  return run;
}

/** Cihaz verisini kuyruğa almadan yazar (sunucudan çekilen ya da birleştirilen hal); diğer yazımlarla aynı sırada. */
export function persistPlanData(entries: readonly StorageEntry[]): Promise<void> {
  return serialize(generation, () => AsyncStorage.multiSet(entries));
}

/**
 * Kuyruğu ve ret kayıtlarını, verilen cihaz verisiyle birlikte tek `multiSet` ile yazar (Android'de tek SQLite işlemi:
 * hepsi yazılır ya da hiçbiri). Bellek ancak diske yazıldıktan sonra güncellenir. Yalnız `serialize` içinden çağrılır.
 */
async function commit(
  started: number,
  next: { queue?: PlanSyncOp[]; failures?: FailedPlanSync[] },
  entries: readonly StorageEntry[] = []
): Promise<void> {
  const pairs: StorageEntry[] = [...entries];
  if (next.queue) pairs.push([outboxKey, JSON.stringify(next.queue)]);
  if (next.failures) pairs.push([failedKey, JSON.stringify(next.failures)]);
  await AsyncStorage.multiSet(pairs);
  if (started !== generation) return;
  if (next.queue) outbox = next.queue;
  if (next.failures) {
    failed = next.failures;
    failureListeners.forEach(listener => listener());
  }
}

async function readStoredList(key: string): Promise<unknown[]> {
  try {
    const stored = await AsyncStorage.getItem(key);
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Diskten okunan işlem beklenen biçimde mi; bozuk kayıt kuyruğun başını kalıcı olarak tıkamasın. */
function isPlanSyncOp(value: unknown): value is PlanSyncOp {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case "day":
      return typeof value.dateKey === "string";
    case "createRule":
      return isRecord(value.rule) && typeof value.rule.id === "string" && isRecord(value.rule.block);
    case "updateRule":
      return (
        typeof value.ruleId === "string" &&
        typeof value.from === "string" &&
        isRecord(value.block) &&
        Array.isArray(value.weekdays)
      );
    case "deleteRule":
      return typeof value.ruleId === "string" && typeof value.from === "string";
    default:
      return false;
  }
}

function isFailedPlanSync(value: unknown): value is FailedPlanSync {
  return isRecord(value) && isPlanSyncOp(value.op) && typeof value.failedAt === "string";
}

// --- Kuyruk ---

async function loadOutbox(): Promise<PlanSyncOp[]> {
  if (outbox) return outbox;
  const started = generation;
  outboxLoading ??= readStoredList(outboxKey).then(items => items.filter(isPlanSyncOp));
  const stored = await outboxLoading;
  if (started !== generation) return [];
  outboxLoading = null;
  outbox ??= stored;
  return outbox;
}

/** Aynı günün bekleyen gönderimi en sona taşınır (en güncel hali gider); gönderilmekte olana dokunulmaz. */
function addOps(queue: readonly PlanSyncOp[], ops: readonly PlanSyncOp[]): PlanSyncOp[] {
  const next = [...queue];
  for (const op of ops) {
    if (op.kind === "day") {
      const index = next.findIndex(item => item !== inFlight && item.kind === "day" && item.dateKey === op.dateKey);
      if (index >= 0) next.splice(index, 1);
    }
    next.push(op);
  }
  return next;
}

/**
 * İşlemleri kuyruğa ekler. Verilen cihaz verisi (`entries`) kuyrukla aynı yazımda diske gider: uygulama arada kapanırsa
 * ikisi birden yazılmış ya da hiçbiri yazılmamış olur. Gönderim yazımdan sonra başlar; yeniden deneme beklemesi
 * sürüyorsa yeni değişiklik de beklemenin sonunda gönderilir.
 */
export async function enqueuePlanSync(
  ops: readonly PlanSyncOp[],
  entries: readonly StorageEntry[] = []
): Promise<void> {
  const started = generation;
  await serialize(started, async () => commit(started, { queue: addOps(await loadOutbox(), ops) }, entries));
  if (started === generation && !retryTimer) void startFlush();
}

/** Günün gönderilmeyi bekleyen ya da sunucunun reddettiği değişikliği var mı; varsa gün sunucudan çekilerek ezilmez. */
export async function hasUnsyncedDayChanges(dateKey: string): Promise<boolean> {
  await writes;
  const isDay = (op: PlanSyncOp) => op.kind === "day" && op.dateKey === dateKey;
  return (await loadOutbox()).some(isDay) || (await loadFailures()).some(record => isDay(record.op));
}

export async function hasPendingRuleSync(): Promise<boolean> {
  await writes;
  return (await loadOutbox()).some(op => op.kind !== "day");
}

// --- Gönderim ---

/**
 * Kuyruğu hemen göndermeyi dener (açılış, öne gelme, oturum açma, aşağı çekerek yenileme, yeniden gönderme);
 * bekleyen denemeyi öne çeker.
 */
export function flushPlanSync(): Promise<void> {
  cancelRetry();
  return startFlush();
}

function startFlush(): Promise<void> {
  if (!flushing) flushing = runFlush(generation);
  return flushing;
}

/** Kuyruğu sırayla gönderir; geçici hatada durur ve beklemeyle yeniden dener. */
async function runFlush(started: number): Promise<void> {
  try {
    for (;;) {
      const op = (await loadOutbox())[0];
      if (!op || started !== generation) return;
      const result = await trySend(op, started);
      if (started !== generation) return;
      if (result === "retry") {
        scheduleRetry();
        return;
      }
      retryAttempt = 0;
      await settle(op, result, started);
    }
  } catch {
    // Beklenmeyen hata (ör. depo yazılamadı): kuyruk diskteki haliyle kalır, beklemeyle yeniden denenir.
    if (started === generation) scheduleRetry();
  } finally {
    // Kuyruğun boş görüldüğü anla aynı adımda: araya giren yeni kayıt yeni bir gönderim başlatabilsin.
    if (started === generation) flushing = null;
  }
}

/** "sent", kalıcı retse sunucunun hatası, geçici hatada "retry". */
async function trySend(op: PlanSyncOp, started: number): Promise<"sent" | "retry" | MobileApiError> {
  inFlight = op;
  try {
    await send(op, started);
    return "sent";
  } catch (error) {
    return error instanceof MobileApiError && isPermanentFailure(error) ? error : "retry";
  } finally {
    if (started === generation) inFlight = null;
  }
}

/**
 * Gönderilen işlemi kuyruktan çıkarır ve aynı değişikliğin ret kaydını kapatır; reddedildiyse yerine yenisini yazar.
 * Tek yazımdır: uygulama arada kapanırsa işlem kuyrukta kalır ve yeniden gönderilir.
 */
async function settle(op: PlanSyncOp, result: "sent" | MobileApiError, started: number): Promise<void> {
  const record = result === "sent" ? null : await failureRecord(op, result);
  await serialize(started, async () => {
    const key = failureKey(op);
    const current = await loadFailures();
    const failures = current.filter(item => failureKey(item.op) !== key);
    const queue = (await loadOutbox()).filter(item => item !== op);
    if (!record && failures.length === current.length) return commit(started, { queue });
    return commit(started, { queue, failures: record ? trimFailures([...failures, record]) : failures });
  });
}

/** Sınır aşılırsa en eski kural kayıtları düşer; gün kaydı günü koruduğu için atılmaz (gün başına zaten bir tane). */
function trimFailures(failures: FailedPlanSync[]): FailedPlanSync[] {
  let excess = failures.length - MAX_FAILED;
  return failures.filter(item => {
    if (item.op.kind === "day" || excess <= 0) return true;
    excess -= 1;
    return false;
  });
}

function scheduleRetry() {
  if (retryTimer) return;
  const delay = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * 2 ** retryAttempt);
  retryAttempt += 1;
  retryTimer = setTimeout(
    () => {
      retryTimer = null;
      void startFlush();
    },
    delay * (0.8 + Math.random() * 0.4)
  );
}

function cancelRetry() {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
}

/** Sunucu isteği kalıcı olarak reddetti (4xx; 401, 408 ve 429 hariç): tekrar göndermek sonucu değiştirmez. */
function isPermanentFailure({ status }: MobileApiError): boolean {
  if (status === undefined) return false;
  return status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
}

async function send(op: PlanSyncOp, started: number): Promise<void> {
  switch (op.kind) {
    case "day":
      await sendDay(op.dateKey, started);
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
 * birleştirir, cihaza yazar ve birleşmiş hali yeni sürümle tekrar gönderir. Çıkış yapıldıysa istek atılmaz,
 * gelen yanıt cihaza yazılmaz.
 */
async function sendDay(dateKey: string, started: number): Promise<void> {
  for (let attempt = 0; attempt < MAX_CONFLICT_RETRIES; attempt += 1) {
    const day = await source?.readStoredDay(dateKey);
    if (!day || !source) return;
    const base = await readBase(dateKey);
    if (started !== generation) return;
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
      if (started === generation) await rememberSyncedDay(dateKey, { version: data.version, plan: fromDayDto(data) });
      return;
    } catch (error) {
      if (!(error instanceof MobileApiError && error.status === 409)) throw error;
      const remote = await fetchStoredDay(dateKey);
      if (started !== generation) return;
      const remotePlan = remote?.plan ?? createEmptyDayPlan();
      // Gün bu arada cihazda değiştiyse birleşik hal yazılmaz. Taban da ilerletilmez: aksi halde sonraki deneme
      // sunucunun yeni halini taban sayıp çakışmasız gönderir ve başka cihazdaki değişiklikleri silerdi.
      if (!(await source.applyMergedDay(dateKey, mergeDayPlans(base?.plan ?? null, day, remotePlan), day))) continue;
      if (started !== generation) return;
      await rememberSyncedDay(dateKey, remote ?? { version: 0, plan: remotePlan });
    }
  }
  // Sürekli çakışma: kalıcı hata sayılmasın (kuyrukta kalsın), beklemeyle yeniden denensin.
  throw new MobileApiError("Gün eşitlenemedi; sonra yeniden denenecek.");
}

async function readBase(dateKey: string): Promise<SyncedDay | null> {
  if (bases.has(dateKey)) return bases.get(dateKey) ?? null;
  const started = generation;
  try {
    const stored = await AsyncStorage.getItem(baseKey(dateKey));
    const parsed = stored ? (JSON.parse(stored) as SyncedDay) : null;
    const base = parsed && typeof parsed.version === "number" && parsed.plan ? parsed : null;
    if (started !== generation) return null;
    // Okuma sürerken yeni taban yazıldıysa eski değer onun yerine konmaz.
    if (!bases.has(dateKey)) bases.set(dateKey, base);
    return bases.get(dateKey) ?? null;
  } catch {
    return null;
  }
}

/** Sunucuyla eşleşen son hali saklar (çekmede ve başarılı gönderimde); diğer yazımlarla aynı sırada diske gider. */
export function rememberSyncedDay(dateKey: string, synced: SyncedDay): Promise<void> {
  bases.set(dateKey, synced);
  return persistPlanData([[baseKey(dateKey), JSON.stringify(synced)]]);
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

// --- Reddedilen işlemler ---

async function loadFailures(): Promise<FailedPlanSync[]> {
  if (failed) return failed;
  const started = generation;
  const stored = (await readStoredList(failedKey)).filter(isFailedPlanSync);
  if (started !== generation) return [];
  if (!failed) {
    failed = stored;
    // Diskten ilk okumada bildirimi gösteren abonelere haber verilir.
    failureListeners.forEach(listener => listener());
  }
  return failed;
}

/** Aynı değişikliğin tek kaydı tutulur; gün işlemi günün tamamını gönderdiği için gün başına bir kayıt yeter. */
function failureKey(op: PlanSyncOp): string {
  switch (op.kind) {
    case "day":
      return `day:${op.dateKey}`;
    case "createRule":
      return `createRule:${op.rule.id}`;
    case "updateRule":
      return `updateRule:${op.ruleId}:${op.from}`;
    case "deleteRule":
      return `deleteRule:${op.ruleId}:${op.from}`;
  }
}

async function failureRecord(op: PlanSyncOp, error: MobileApiError): Promise<FailedPlanSync> {
  const day = op.kind === "day" ? await source?.readStoredDay(op.dateKey) : undefined;
  return {
    op,
    ...(error.status ? { status: error.status } : {}),
    ...(error.status === 400 ? { message: error.message } : {}),
    failedAt: new Date().toISOString(),
    ...(day ? { day } : {}),
  };
}

/** Eşitlenemeyen (sunucunun reddettiği) değişiklikler; en eskisi önce. */
export async function getPlanSyncFailures(): Promise<FailedPlanSync[]> {
  return [...(await loadFailures())];
}

/** Bellekteki kayıtlar (henüz okunmadıysa boş); aynı hal için aynı dizi döner (`useSyncExternalStore`). */
export function getPlanSyncFailuresSnapshot(): readonly FailedPlanSync[] {
  return failed ?? NO_FAILURES;
}

export function subscribePlanSyncFailures(listener: () => void): () => void {
  failureListeners.add(listener);
  return () => {
    failureListeners.delete(listener);
  };
}

/**
 * "Yeniden gönder": reddedilen işlemleri tek yazımla kuyruğa geri alır; gün işlemi günün cihazdaki son halini gönderir.
 * Gönderimi çağıran başlatır. Yine reddedilirse kayıt geri gelir.
 */
export async function retryPlanSyncFailures(): Promise<void> {
  const started = generation;
  await serialize(started, async () => {
    const failures = await loadFailures();
    if (!failures.length) return;
    await commit(started, {
      queue: addOps(
        await loadOutbox(),
        failures.map(record => record.op)
      ),
      failures: [],
    });
  });
}

/**
 * "Sunucudakini kullan": kayıtları, o günlerin ve reddedilen kuralların bekleyen gönderimlerini siler. Günlerin
 * döneceği hal (son eşitlenen sunucu hali; hiç eşitlenmediyse boş gün) döner; günü cihaza yazmak çağıranındır.
 */
export async function dismissPlanSyncFailures(): Promise<{ dateKey: string; plan: DayPlanData }[]> {
  const started = generation;
  // Süren gönderim bitmeden silinmez: yoksa gönderilen gün sunucuya yazılabilir ya da ret kaydı silmeden sonra geri gelir.
  while (flushing && started === generation) await flushing;
  let dateKeys: string[] = [];
  await serialize(started, async () => {
    const failures = await loadFailures();
    dateKeys = [...new Set(failures.flatMap(({ op }) => (op.kind === "day" ? [op.dateKey] : [])))];
    // Reddedilen kuralın sonraki işlemleri de düşer; sunucuda olmayan kurala gidip yeniden reddedilmesinler.
    const ruleIds = new Set(failures.flatMap(({ op }) => (op.kind === "createRule" ? [op.rule.id] : [])));
    const discarded = (op: PlanSyncOp) =>
      op.kind === "day"
        ? dateKeys.includes(op.dateKey)
        : ruleIds.has(op.kind === "createRule" ? op.rule.id : op.ruleId);
    await commit(started, { queue: (await loadOutbox()).filter(op => !discarded(op)), failures: [] });
  });
  if (started !== generation) return [];
  return Promise.all(
    dateKeys.map(async dateKey => ({ dateKey, plan: (await readBase(dateKey))?.plan ?? createEmptyDayPlan() }))
  );
}

// --- Sıfırlama ---

function clearSyncState() {
  generation += 1;
  cancelRetry();
  retryAttempt = 0;
  outboxLoading = null;
  flushing = null;
  inFlight = null;
  bases.clear();
}

/**
 * Çıkışta: kuyruğu, eşitleme tabanlarını ve ret kayıtlarını bellekte ve depoda siler; `alsoRemove`'un seçtiği cihaz
 * verisi de aynı adımda silinir. Silme, sıradaki yazım bittikten sonra yapılır; önceki oturumdan kalan gönderim,
 * yanıt ve yazımlar bundan sonra yok sayılır.
 */
export function resetPlanSync(alsoRemove: (key: string) => boolean = () => false): Promise<void> {
  clearSyncState();
  outbox = [];
  failed = [];
  failureListeners.forEach(listener => listener());
  const run = writes.then(async () => {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter(key => key.startsWith(syncStoragePrefix) || alsoRemove(key)));
  });
  writes = run.catch(() => undefined);
  return run;
}

/** Yalnızca testler için: bellekteki kuyruk durumunu sıfırlar (depo testte ayrıca temizlenir). */
export function resetPlanSyncForTests() {
  clearSyncState();
  source = null;
  outbox = null;
  failed = null;
  writes = Promise.resolve();
}

// --- Eşleme ---

const typeByModule: Record<PlanLink["module"], PlanContentPayload["type"]> = {
  library: "reading",
  exams: "study",
  sports: "sport",
  language: "language",
  courses: "study",
  islam: "worship",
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
