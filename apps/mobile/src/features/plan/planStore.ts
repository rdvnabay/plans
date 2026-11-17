import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  applyRecurringPlans,
  createEmptyDayPlan,
  normalizeDayPlan,
  normalizeRecurringPlans,
  normalizeRituals,
  normalizeWeekdays,
  recurrenceAppliesOn,
  recurringInstanceId,
  sortBlocks,
  createUuid,
  toUuid,
  updateRecurringPlanFrom,
  type DayPlanData,
  type DayRituals,
  type PlanBlock,
  type RecurringPlan,
  type RecurringPlanBlock,
  type Weekday,
} from "@personalhub/shared";
import {
  configurePlanSync,
  dismissPlanSyncFailures,
  enqueuePlanSync,
  fetchRecurringPlans,
  fetchStoredDay,
  flushPlanSync,
  getPlanSyncFailures,
  getPlanSyncFailuresSnapshot,
  hasPendingRuleSync,
  hasUnsyncedDayChanges,
  persistPlanData,
  rememberSyncedDay,
  resetPlanSync,
  resetPlanSyncForTests,
  retryPlanSyncFailures,
  subscribePlanSyncFailures,
  syncStoragePrefix,
  type FailedPlanSync,
  type PlanSyncOp,
} from "@/features/plan/planSync";

/**
 * Günlük planın deposu. Bugün, Plan ve Hızlı ekle aynı veriyi paylaşır; bir ekrandaki değişiklik diğerlerine
 * anında yansır. Cihazdaki kopya (AsyncStorage) arayüzün kaynağıdır ve çevrimdışı da çalışır; değişiklikler
 * `planSync` kuyruğuyla sunucuya gönderilir, gün ilk açıldığında sunucudaki hali çekilir.
 *
 * Tekrarlayan planlar ayrı bir anahtarda kural olarak tutulur ve gün okunurken sanal örnek olarak eklenir
 * (bkz. `applyRecurringPlans`). Bir örnek tamamlanınca, düzenlenince ya da silinince o gün için kalıcılaşır.
 */

const timelinePrefix = "personalhub.mobile.timeline.";
const storageKey = (dateKey: string) => `${timelinePrefix}${dateKey}`;
const recurringStorageKey = "personalhub.mobile.recurringPlans";
/** Eşitleme öncesinden kalan cihaz verisi bir kez kuyruğa alınır. */
const migratedKey = `${syncStoragePrefix}migrated`;

const cache = new Map<string, DayPlanData>();
const pending = new Map<string, Promise<void>>();
const resolved = new Map<string, { stored: DayPlanData; rules: RecurringPlan[]; plan: DayPlanData }>();
const listeners = new Set<() => void>();
/** Bu açılışta sunucudan çekilen günler / kurallar (tekrar çekilmez). */
const pulledDays = new Set<string>();
let rulesPulled = false;
let rules: RecurringPlan[] | null = null;
let rulesPending: Promise<void> | null = null;
let syncReady: Promise<void> | null = null;
/** Çıkışta artar; çıkıştan önce başlamış sunucu yanıtları yeni oturumun verisine yazılmaz. */
let generation = 0;
let version = 0;

function notify() {
  version += 1;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Eski sürümlerin kısa yerel kimliklerini sunucunun kabul ettiği UUID'lere (her seferinde aynı) çevirir. */
function withUuids(plan: DayPlanData): DayPlanData {
  return {
    ...plan,
    activities: plan.activities.map(block => ({
      ...block,
      id: toUuid(block.id),
      ...(block.recurringId ? { recurringId: toUuid(block.recurringId) } : {}),
    })),
    ...(plan.handledRecurring ? { handledRecurring: plan.handledRecurring.map(toUuid) } : {}),
  };
}

function parseStoredDay(raw: string | null | undefined): DayPlanData {
  if (!raw) return createEmptyDayPlan();
  try {
    return withUuids(normalizeDayPlan(JSON.parse(raw)));
  } catch {
    return createEmptyDayPlan();
  }
}

async function readStoredDayFromDisk(dateKey: string): Promise<DayPlanData> {
  try {
    return parseStoredDay(await AsyncStorage.getItem(storageKey(dateKey)));
  } catch {
    return createEmptyDayPlan();
  }
}

async function readStoredDaysFromDisk(dateKeys: readonly string[]): Promise<Map<string, DayPlanData>> {
  const result = new Map<string, DayPlanData>();
  if (dateKeys.length === 0) return result;
  try {
    const pairs = await AsyncStorage.multiGet(dateKeys.map(storageKey));
    const byStorageKey = new Map<string, string | null>();
    for (const [key, value] of pairs) {
      byStorageKey.set(key, value);
    }
    for (const dateKey of dateKeys) {
      result.set(dateKey, parseStoredDay(byStorageKey.get(storageKey(dateKey))));
    }
    return result;
  } catch {
    for (const dateKey of dateKeys) {
      result.set(dateKey, createEmptyDayPlan());
    }
    return result;
  }
}

async function readRulesFromDisk(): Promise<RecurringPlan[]> {
  try {
    const stored = await AsyncStorage.getItem(recurringStorageKey);
    return stored ? normalizeRecurringPlans(JSON.parse(stored)).map(rule => ({ ...rule, id: toUuid(rule.id) })) : [];
  } catch {
    return [];
  }
}

/**
 * Eşitleme kurulumu (bir kez): kuyruğun okuyacağı kaynak bağlanır, eşitleme öncesinden kalan cihaz verisi
 * kuyruğa alınır ve bekleyen gönderimler başlatılır. Sunucudan çekmeden önce beklenir; aksi halde henüz
 * gönderilmemiş eski veri sunucudaki boş günle ezilirdi.
 */
function ensureSyncReady(): Promise<void> {
  syncReady ??= (async () => {
    const started = generation;
    configurePlanSync({
      readStoredDay: async dateKey => cache.get(dateKey) ?? (await readStoredDayFromDisk(dateKey)),
      applyMergedDay: async (dateKey, merged, expected) => {
        const current = cache.get(dateKey);
        if (current && current !== expected) return false;
        await writeDay(dateKey, merged);
        return true;
      },
    });
    try {
      if (!(await AsyncStorage.getItem(migratedKey))) {
        const keys = await AsyncStorage.getAllKeys();
        const ops: PlanSyncOp[] = [
          ...(await readRulesFromDisk()).map(rule => ({ kind: "createRule" as const, rule })),
          ...keys
            .filter(key => key.startsWith(timelinePrefix))
            .map(key => ({ kind: "day" as const, dateKey: key.slice(timelinePrefix.length) })),
        ];
        // Okuma sürerken çıkış yapıldıysa önceki hesabın verisi yeni oturumun kuyruğuna girmez.
        if (started !== generation) return;
        // İşlemler ve taşındı işareti tek yazımda: arada kapanırsa taşıma sonraki açılışta baştan yapılır.
        await enqueuePlanSync(ops, [[migratedKey, "1"]]);
      }
    } catch {
      // Taşıma bir sonraki açılışta yeniden denenir.
    }
    void flushPlanSync();
  })();
  return syncReady;
}

/**
 * Sunucudaki günü çeker. O gün için gönderilmemiş ya da sunucunun reddettiği değişiklik varsa ya da bu arada gün
 * değiştiyse dokunmaz (reddedilen değişiklik kullanıcı karar verene kadar cihazda korunur).
 */
async function pullDay(dateKey: string): Promise<void> {
  if (pulledDays.has(dateKey)) return;
  pulledDays.add(dateKey);
  const started = generation;
  try {
    await ensureSyncReady();
    if (await hasUnsyncedDayChanges(dateKey)) return;
    const before = cache.get(dateKey);
    const remote = await fetchStoredDay(dateKey);
    // Gün değişti mi denetimi son `await`'ten sonra: arada yapılan düzenleme sunucu haliyle ezilmesin.
    if (started !== generation || (await hasUnsyncedDayChanges(dateKey)) || cache.get(dateKey) !== before) return;
    if (!remote) {
      // Sunucuda hiç kaydı olmayan ama cihazda içeriği olan gün gönderilir (silinmez).
      if (before && (before.activities.length || before.handledRecurring?.length)) {
        await enqueuePlanSync([{ kind: "day", dateKey }]);
      }
      return;
    }
    // Gün ve taban aynı anda sıraya girer, önce gün: yarıda kalırsa taban geride kalır, sonraki gönderim birleştirir.
    await Promise.all([writeDay(dateKey, remote.plan), rememberSyncedDay(dateKey, remote)]);
  } catch {
    // Çevrimdışı ya da oturum yok: cihazdaki kopya kullanılmaya devam eder; sonraki açılışta yeniden denenir.
    pulledDays.delete(dateKey);
  }
}

async function pullRules(): Promise<void> {
  if (rulesPulled) return;
  rulesPulled = true;
  const started = generation;
  try {
    await ensureSyncReady();
    if (await hasPendingRuleSync()) return;
    const before = rules;
    const remote = await fetchRecurringPlans();
    if (started !== generation || (await hasPendingRuleSync()) || rules !== before) return;
    await saveRecurringPlans(remote);
  } catch {
    rulesPulled = false;
  }
}

export function ensureRecurringPlansLoaded(): Promise<void> {
  if (rules) return Promise.resolve();
  if (rulesPending) return rulesPending;
  rulesPending = (async () => {
    rules = await readRulesFromDisk();
    rulesPending = null;
    notify();
    void pullRules();
  })();
  return rulesPending;
}

export function ensureDayPlanLoaded(dateKey: string): Promise<void> {
  const rulesTask = ensureRecurringPlansLoaded();
  if (cache.has(dateKey)) return rulesTask;
  const existing = pending.get(dateKey);
  if (existing) return existing;
  const task = (async () => {
    const stored = await readStoredDayFromDisk(dateKey);
    if (!cache.has(dateKey)) cache.set(dateKey, stored);
    pending.delete(dateKey);
    notify();
    void pullDay(dateKey);
    await rulesTask;
  })();
  pending.set(dateKey, task);
  return task;
}

/**
 * Birden çok günü tek `AsyncStorage.multiGet` ve tek `notify()` ile yükler; aylık görünüm gibi geniş
 * aralıklarda gün başına ayrı re-render fırtınasını önler.
 */
export function ensureDayPlansLoaded(
  dateKeys: readonly string[],
  options?: { skipRemotePull?: boolean }
): Promise<void> {
  const rulesTask = ensureRecurringPlansLoaded();
  const uniqueKeys = [...new Set(dateKeys.filter(Boolean))];
  const missingKeys = uniqueKeys.filter(key => !cache.has(key) && !pending.has(key));
  const pendingTasks = uniqueKeys.map(key => pending.get(key)).filter((task): task is Promise<void> => Boolean(task));

  if (missingKeys.length === 0) {
    if (!options?.skipRemotePull) {
      uniqueKeys.forEach(key => void pullDay(key));
    }
    return Promise.all([...pendingTasks, rulesTask]).then(() => undefined);
  }

  const batchTask = (async () => {
    const storedMap = await readStoredDaysFromDisk(missingKeys);
    let changed = false;
    for (const key of missingKeys) {
      if (!cache.has(key)) {
        cache.set(key, storedMap.get(key) ?? createEmptyDayPlan());
        changed = true;
      }
      pending.delete(key);
    }
    if (changed) notify();
    if (!options?.skipRemotePull) {
      missingKeys.forEach(key => void pullDay(key));
    }
    await rulesTask;
  })();

  for (const key of missingKeys) {
    pending.set(key, batchTask);
  }

  return Promise.all([...pendingTasks, batchTask]).then(() => undefined);
}

/**
 * Oturum açılınca (ör. açılışta çevrimdışıydı, sonra giriş yapıldı), uygulama öne gelince ve Bugün'de aşağı
 * çekilince bekleyenleri gönderir ve açık günleri sunucudan yeniden çeker.
 */
export function refreshPlansFromServer(): void {
  pulledDays.clear();
  rulesPulled = false;
  void ensureSyncReady().then(() => flushPlanSync());
  if (rules) void pullRules();
  [...cache.keys()].forEach(dateKey => void pullDay(dateKey));
}

/** Çıkışta: bu cihazdaki plan verisini ve gönderim kuyruğunu siler (sonraki hesap görmesin, ona gönderilmesin). */
export async function clearPlanStore(): Promise<void> {
  generation += 1;
  cache.clear();
  pending.clear();
  resolved.clear();
  pulledDays.clear();
  rules = null;
  rulesPending = null;
  rulesPulled = false;
  syncReady = null;
  notify();
  await resetPlanSync(key => key.startsWith(timelinePrefix) || key === recurringStorageKey);
}

/** Kayıtlı gün + o gün geçerli tekrar örnekleri. Aynı girdiler için aynı nesneyi döner (useSyncExternalStore). */
function resolveDay(dateKey: string): DayPlanData | null {
  const stored = cache.get(dateKey);
  if (!stored || !rules) return null;
  const memo = resolved.get(dateKey);
  if (memo && memo.stored === stored && memo.rules === rules) return memo.plan;
  const plan = applyRecurringPlans(stored, rules, dateKey);
  resolved.set(dateKey, { stored, rules, plan });
  return plan;
}

/** Günü belleğe alır (ekranlar hemen güncellenir) ve sıralanmış halini döner. */
function setDay(dateKey: string, plan: DayPlanData): DayPlanData {
  const next = { ...plan, activities: sortBlocks(plan.activities) };
  cache.set(dateKey, next);
  notify();
  return next;
}

/** Günü cihaza yazar (sunucuya göndermez; sunucudan çekilen ya da birleştirilen veri için). */
function writeDay(dateKey: string, plan: DayPlanData): Promise<void> {
  return persistPlanData([[storageKey(dateKey), JSON.stringify(setDay(dateKey, plan))]]);
}

/**
 * Günü cihaza yazar ve sunucuya gönderilmek üzere kuyruğa alır; gün ve kuyruk kaydı tek yazımda diske gider.
 * `started`: değişikliğin başladığı oturum; arada çıkış yapıldıysa önceki hesabın günü yeni oturuma yazılmaz.
 */
export async function saveDayPlan(dateKey: string, plan: DayPlanData, started = generation): Promise<void> {
  if (started !== generation) return;
  const next = setDay(dateKey, plan);
  await ensureSyncReady();
  if (started !== generation) return;
  await enqueuePlanSync([{ kind: "day", dateKey }], [[storageKey(dateKey), JSON.stringify(next)]]);
}

function setRules(next: RecurringPlan[]) {
  rules = next;
  notify();
}

async function saveRecurringPlans(next: RecurringPlan[]): Promise<void> {
  setRules(next);
  await persistPlanData([[recurringStorageKey, JSON.stringify(next)]]);
}

/**
 * Kuralları belleğe alır; kurallar ve işlem tek yazımda diske ve kuyruğa gider. Değişiklik başladıktan sonra çıkış
 * yapıldıysa hiçbir şey yazmaz ve false döner.
 */
async function saveRulesAndEnqueue(next: RecurringPlan[], op: PlanSyncOp, started: number): Promise<boolean> {
  if (started !== generation) return false;
  setRules(next);
  await ensureSyncReady();
  if (started !== generation) return false;
  await enqueuePlanSync([op], [[recurringStorageKey, JSON.stringify(next)]]);
  return true;
}

/** Kayıtlı günü doğrudan değiştirir (sanal örnekleri hesaba katmaz). */
async function updateStoredDay(
  dateKey: string,
  started: number,
  change: (plan: DayPlanData) => DayPlanData
): Promise<void> {
  await ensureDayPlanLoaded(dateKey);
  if (started !== generation) return;
  return saveDayPlan(dateKey, change(cache.get(dateKey) ?? createEmptyDayPlan()), started);
}

/**
 * Günün görünen planı (sanal örnekler dahil) üzerinde değişiklik yapar. Değişmeden kalan sanal örnekler
 * kaydedilmez; değişen ya da kaldırılan örneklerin kuralı o gün için "işlendi" sayılır.
 */
async function updatePlan(
  dateKey: string,
  change: (plan: DayPlanData) => DayPlanData,
  started = generation
): Promise<void> {
  await ensureDayPlanLoaded(dateKey);
  if (started !== generation) return;
  const stored = cache.get(dateKey) ?? createEmptyDayPlan();
  const current = resolveDay(dateKey) ?? stored;
  const next = change(current);

  const storedBlocks = new Set(stored.activities);
  const nextBlocks = new Set(next.activities);
  const handled = new Set(stored.handledRecurring ?? []);
  const untouched = new Set<PlanBlock>();
  for (const block of current.activities) {
    if (storedBlocks.has(block) || !block.recurringId) continue;
    if (nextBlocks.has(block)) untouched.add(block);
    else handled.add(block.recurringId);
  }

  return saveDayPlan(
    dateKey,
    {
      wake: next.wake,
      sleep: next.sleep,
      activities: next.activities.filter(block => !untouched.has(block)),
      ...(handled.size ? { handledRecurring: [...handled] } : {}),
      ...(next.rituals ? { rituals: next.rituals } : {}),
    },
    started
  );
}

/** Sunucuya aynı kimlikle gönderilebilsin diye kimlikler cihazda UUID olarak üretilir. */
const createId = createUuid;

function toRuleBlock(draft: Omit<PlanBlock, "id">): RecurringPlanBlock {
  const { done: _done, recurringId: _recurringId, ...block } = draft;
  return block;
}

/** Taşınmakta olan planların kimlikleri (aynı planın eşzamanlı ikinci taşınmasını engeller). */
const movingBlockIds = new Set<string>();

export const planActions = {
  addBlock: (dateKey: string, block: Omit<PlanBlock, "id">) =>
    updatePlan(dateKey, plan => ({ ...plan, activities: [...plan.activities, { ...block, id: createId() }] })),
  updateBlock: (dateKey: string, id: string, changes: Partial<Omit<PlanBlock, "id">>) =>
    updatePlan(dateKey, plan => ({
      ...plan,
      activities: plan.activities.map(block => (block.id === id ? { ...block, ...changes } : block)),
    })),
  /** Planı formdaki haliyle tamamen değiştirir (saat/hedef kaldırılabilsin diye birleştirmez). */
  replaceBlock: (dateKey: string, id: string, block: Omit<PlanBlock, "id">) =>
    updatePlan(dateKey, plan => ({
      ...plan,
      activities: plan.activities.map(existing =>
        existing.id === id
          ? { ...block, id, ...(existing.recurringId ? { recurringId: existing.recurringId } : {}) }
          : existing
      ),
    })),
  removeBlock: (dateKey: string, id: string) =>
    updatePlan(dateKey, plan => ({ ...plan, activities: plan.activities.filter(block => block.id !== id) })),
  toggleDone: (dateKey: string, id: string) =>
    updatePlan(dateKey, plan => ({
      ...plan,
      activities: plan.activities.map(block => (block.id === id ? { ...block, done: !block.done } : block)),
    })),
  /** Tamamlanma durumunu belirli bir değere ayarlar; art arda çağrılsa da geri dönmez. */
  setDone: (dateKey: string, id: string, done: boolean) =>
    updatePlan(dateKey, plan => ({
      ...plan,
      activities: plan.activities.map(block => (block.id === id ? { ...block, done } : block)),
    })),
  setDayRange: (dateKey: string, wake: string, sleep: string) =>
    updatePlan(dateKey, plan => ({ ...plan, wake, sleep })),
  /** Güne başla / Günü kapat bilgilerini birlikte yazar; boş bırakılanlar silinir. */
  setRituals: (dateKey: string, rituals: DayRituals) =>
    updatePlan(dateKey, plan => {
      const { rituals: _previous, ...rest } = plan;
      const cleaned = normalizeRituals(rituals);
      return cleaned ? { ...rest, rituals: cleaned } : rest;
    }),
  /**
   * Bitmemiş planları başka güne taşır (Güne başla: dünden bugüne, Günü kapat: bugünden yarına). Taşınan plan hedef
   * günde açık bir kopya olarak eklenir, kaynak günden kaldırılır. Tekrarlayan örnekler taşınmaz; kendi günlerinde zaten gelir.
   */
  moveBlocks: async (fromKey: string, toKey: string, ids: readonly string[]) => {
    const started = generation;
    await Promise.all([ensureDayPlanLoaded(fromKey), ensureDayPlanLoaded(toKey)]);
    const source = resolveDay(fromKey) ?? cache.get(fromKey);
    const moving = (source?.activities ?? []).filter(block => ids.includes(block.id) && !block.recurringId);
    if (moving.length === 0) return;
    const copies = moving.map(({ id: _id, done: _done, recurringId: _recurringId, ...block }) => ({
      ...block,
      id: createId(),
    }));
    await updatePlan(toKey, plan => ({ ...plan, activities: [...plan.activities, ...copies] }), started);
    const movedIds = new Set(moving.map(block => block.id));
    await updatePlan(
      fromKey,
      plan => ({ ...plan, activities: plan.activities.filter(block => !movedIds.has(block.id)) }),
      started
    );
  },
  /**
   * Tek bir planı başka güne taşır; tekrarlayan örnekte yalnız o günün örneği kalkar (kural ve diğer günler
   * değişmez). Hedef günde açık bir tekil kopya oluşur. Dönen değer `undoMove` ile taşımayı geri almak içindir.
   */
  moveBlockToDay: async (fromKey: string, toKey: string, id: string): Promise<PlanMove | undefined> => {
    // Çift dokunuşta ikinci çağrı plan kaynakta henüz dururken başlar ve ikinci bir kopya eklerdi.
    if (movingBlockIds.has(id)) return undefined;
    movingBlockIds.add(id);
    try {
      const started = generation;
      await Promise.all([ensureDayPlanLoaded(fromKey), ensureDayPlanLoaded(toKey)]);
      const block = (resolveDay(fromKey) ?? cache.get(fromKey))?.activities.find(item => item.id === id);
      if (!block) return undefined;
      const { id: _id, done: _done, recurringId: _recurringId, ...rest } = block;
      const copyId = createId();
      await updatePlan(
        toKey,
        plan => ({ ...plan, activities: [...plan.activities, { ...rest, id: copyId }] }),
        started
      );
      await updatePlan(
        fromKey,
        plan => ({ ...plan, activities: plan.activities.filter(item => item.id !== id) }),
        started
      );
      return { fromKey, toKey, block, copyId };
    } finally {
      movingBlockIds.delete(id);
    }
  },
  /** `moveBlockToDay`'i geri alır: kopya hedef günden silinir, plan kaynak güne aynı kimlikle döner. */
  undoMove: async ({ fromKey, toKey, block, copyId }: PlanMove): Promise<void> => {
    const started = generation;
    await updatePlan(
      toKey,
      plan => ({ ...plan, activities: plan.activities.filter(item => item.id !== copyId) }),
      started
    );
    // Tekrarlayan örnek kalıcı örnek olarak geri yazılır; kural o gün için zaten "işlendi" sayıldığından çiftlenmez.
    await updateStoredDay(fromKey, started, plan => ({ ...plan, activities: [...plan.activities, block] }));
  },
};

export type PlanMove = { fromKey: string; toKey: string; block: PlanBlock; copyId: string };

export const recurringActions = {
  /**
   * `dateKey` gününden itibaren seçili hafta günlerinde tekrarlanan plan oluşturur.
   * `endDate` tekrarın son günüdür (yoksa süresiz). `replaceBlockId` verilirse o günün tekil planı tekrara dönüştürülür.
   */
  create: async (
    dateKey: string,
    draft: Omit<PlanBlock, "id">,
    weekdays: readonly Weekday[],
    { endDate, replaceBlockId }: { endDate?: string; replaceBlockId?: string } = {}
  ): Promise<void> => {
    const started = generation;
    await ensureDayPlanLoaded(dateKey);
    const rule: RecurringPlan = {
      id: createId(),
      block: toRuleBlock(draft),
      weekdays: normalizeWeekdays(weekdays),
      startDate: dateKey,
      ...(endDate ? { endDate } : {}),
    };
    if (!(await saveRulesAndEnqueue([...(rules ?? []), rule], { kind: "createRule", rule }, started))) return;
    if (!replaceBlockId) return;

    const appliesToday = recurrenceAppliesOn(rule, dateKey);
    await updateStoredDay(dateKey, started, plan => {
      const single = plan.activities.find(block => block.id === replaceBlockId);
      const activities = plan.activities.filter(block => block.id !== replaceBlockId);
      // Bugün tekrara dahil değilse bugünkü plan tekil olarak (yeni haliyle) kalır.
      if (!appliesToday) return { ...plan, activities: [...activities, { ...draft, id: replaceBlockId }] };
      if (!single?.done) return { ...plan, activities };
      return {
        ...plan,
        activities: [...activities, { ...draft, id: recurringInstanceId(rule.id, dateKey), recurringId: rule.id }],
        handledRecurring: [...(plan.handledRecurring ?? []), rule.id],
      };
    });
  },

  /**
   * Tekrarı `dateKey` gününden itibaren değiştirir; önceki günler eski haliyle kalır.
   * `weekdays` boşsa tekrar biter ve bu günün planı tekil plan olarak korunur. `endDate` yoksa tekrar süresizdir.
   */
  updateFrom: async (
    dateKey: string,
    instance: PlanBlock,
    draft: Omit<PlanBlock, "id">,
    weekdays: readonly Weekday[],
    endDate?: string
  ): Promise<void> => {
    if (!instance.recurringId) return;
    const started = generation;
    await ensureDayPlanLoaded(dateKey);
    const result = updateRecurringPlanFrom(
      rules ?? [],
      instance.recurringId,
      dateKey,
      { block: toRuleBlock(draft), weekdays, ...(endDate ? { endDate } : {}) },
      createId
    );
    // Sunucu da günü değiştirir; çakışmada iki hal birleşirken çift plan oluşmasın diye o günün planı her iki
    // tarafta aynı kimliği taşır: kalıcı örnek kimliğini korur, sanal örnek kendi kimliğiyle kalıcılaşır.
    const keptId = findMaterialized(cache.get(dateKey), instance.recurringId)?.id ?? instance.id;
    // Gün değişikliği bundan sonra kuyruğa girer; sunucunun gün üzerindeki etkisini cihazdaki hal ezer.
    const op: PlanSyncOp = {
      kind: "updateRule",
      ruleId: instance.recurringId,
      from: dateKey,
      block: toRuleBlock(draft),
      weekdays: normalizeWeekdays(weekdays),
      ...(endDate ? { endDate } : {}),
      ...(result.ruleId && result.ruleId !== instance.recurringId ? { newId: result.ruleId } : {}),
      singleActivityId: keptId,
    };
    if (!(await saveRulesAndEnqueue(result.rules, op, started))) return;
    const nextRule = result.rules.find(rule => rule.id === result.ruleId);

    await updateStoredDay(dateKey, started, plan => {
      const materialized = findMaterialized(plan, instance.recurringId);
      const activities = plan.activities.filter(block => block !== materialized);
      const done = instance.done ? { done: true } : {};
      if (!nextRule) return { ...plan, activities: [...activities, { ...toRuleBlock(draft), ...done, id: keptId }] };
      if (!materialized) return { ...plan, activities };
      // Bu gün artık tekrara dahil değil: tamamlanmış örnek geçmiş kaybolmasın diye tekil plan olarak kalır.
      if (!recurrenceAppliesOn(nextRule, dateKey))
        return { ...plan, activities: keepIfCompleted(activities, materialized) };
      // Sanal örnek yeni kuraldan kendiliğinden gelir; yalnızca kalıcılaşmış örnek yeni içerikle yazılır.
      return {
        ...plan,
        activities: [
          ...activities,
          {
            ...toRuleBlock(draft),
            ...(materialized.done ? { done: true } : {}),
            id: materialized.id,
            recurringId: nextRule.id,
          },
        ],
        handledRecurring: [...new Set([...(plan.handledRecurring ?? []), nextRule.id])],
      };
    });
  },

  /** Tekrarı bu günden itibaren siler; önceki günlerdeki ve bu günün tamamlanmış kaydı korunur. */
  removeFrom: async (dateKey: string, instance: PlanBlock): Promise<void> => {
    if (!instance.recurringId) return;
    const started = generation;
    await ensureDayPlanLoaded(dateKey);
    const result = updateRecurringPlanFrom(rules ?? [], instance.recurringId, dateKey, null, createId);
    const op: PlanSyncOp = { kind: "deleteRule", ruleId: instance.recurringId, from: dateKey };
    if (!(await saveRulesAndEnqueue(result.rules, op, started))) return;
    await updateStoredDay(dateKey, started, plan => {
      const materialized = findMaterialized(plan, instance.recurringId);
      if (!materialized) return plan;
      return {
        ...plan,
        activities: keepIfCompleted(
          plan.activities.filter(block => block !== materialized),
          materialized
        ),
      };
    });
  },
};

function findMaterialized(plan: DayPlanData | undefined, recurringId: string | undefined): PlanBlock | undefined {
  return recurringId ? plan?.activities.find(block => block.recurringId === recurringId) : undefined;
}

/** Tamamlanmış örneği tekrardan koparıp (eski içeriğiyle) listeye geri ekler; tamamlanmamışsa atılır. */
function keepIfCompleted(activities: PlanBlock[], materialized: PlanBlock): PlanBlock[] {
  if (!materialized.done) return activities;
  const { recurringId: _recurringId, ...single } = materialized;
  return [...activities, single];
}

/** Tekrar kuralı; kural silinmişse ya da henüz yüklenmediyse undefined. */
export function useRecurringPlan(ruleId: string | undefined): RecurringPlan | undefined {
  useEffect(() => {
    void ensureRecurringPlansLoaded();
  }, []);
  const getSnapshot = useCallback(() => rules?.find(rule => rule.id === ruleId), [ruleId]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Tüm tekrarlayan plan kuralları; cihaz deposundan okunana kadar `null`. */
export function useRecurringPlans(): readonly RecurringPlan[] | null {
  useEffect(() => {
    void ensureRecurringPlansLoaded();
  }, []);
  const getSnapshot = useCallback(() => rules, []);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Sunucunun reddettiği, eşitlenemeyen plan değişiklikleri (en eskisi önce). */
export function usePlanSyncFailures(): readonly FailedPlanSync[] {
  useEffect(() => {
    void getPlanSyncFailures();
  }, []);
  return useSyncExternalStore(subscribePlanSyncFailures, getPlanSyncFailuresSnapshot, getPlanSyncFailuresSnapshot);
}

/** Sunucunun reddettiği değişiklikler için kullanıcının seçenekleri (`SyncIssueNotice`). */
export const planSyncFailureActions = {
  /**
   * Yeniden gönderir; gün cihazdaki son haliyle gider. Kayıtlar kuyruğa alınınca döner; kurallar gönderim bitince
   * sunucudan yeniden çekilir.
   */
  retry: async (): Promise<void> => {
    const started = generation;
    await retryPlanSyncFailures();
    void flushPlanSync().then(() => {
      if (started !== generation || !rules) return;
      rulesPulled = false;
      void pullRules();
    });
  },
  /** Cihazdaki değişikliklerden vazgeçer: günler son eşitlenen hale döner ve sunucudan yeniden çekilir. */
  discard: async (): Promise<void> => {
    const started = generation;
    const reverted = await dismissPlanSyncFailures();
    if (started !== generation) return;
    await Promise.all(reverted.map(({ dateKey, plan }) => writeDay(dateKey, plan)));
    reverted.forEach(({ dateKey }) => {
      pulledDays.delete(dateKey);
      void pullDay(dateKey);
    });
    if (!rules) return;
    rulesPulled = false;
    void pullRules();
  },
};

/** Tek günün planı (tekrarlayan planlar dahil); yüklenene kadar ya da `dateKey` yoksa `null`. */
export function useDayPlan(dateKey: string | null): DayPlanData | null {
  useEffect(() => {
    if (dateKey) void ensureDayPlanLoaded(dateKey);
  }, [dateKey]);
  const getSnapshot = useCallback(() => (dateKey ? resolveDay(dateKey) : null), [dateKey]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

const EMPTY_DAY_PLAN: DayPlanData = createEmptyDayPlan();
const BULK_REMOTE_PULL_DEBOUNCE_MS = 250;

export type UseDayPlansOptions = {
  /** Yalnız yerel önbellek ve tekrarlayan kurallardan oku; uzak gün senkronizasyonu başlatma. */
  localOnly?: boolean;
};

/** Birden çok günün planı (ör. hafta şeridi, haftalık özet, aylık takvim). Yüklenmeyen günler boş plan sayılır. */
export function useDayPlans(dateKeys: readonly string[], options?: UseDayPlansOptions): Record<string, DayPlanData> {
  const joinedKeys = dateKeys.join("|");
  const localOnly = options?.localOnly ?? false;
  useEffect(() => {
    const keys = joinedKeys ? joinedKeys.split("|") : [];
    if (keys.length === 0) return;
    if (localOnly) {
      void ensureDayPlansLoaded(keys, { skipRemotePull: true });
      return;
    }
    if (keys.length <= 7) {
      void ensureDayPlansLoaded(keys);
      return;
    }
    void ensureDayPlansLoaded(keys, { skipRemotePull: true });
    const timer = setTimeout(() => {
      keys.forEach(key => void pullDay(key));
    }, BULK_REMOTE_PULL_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [joinedKeys, localOnly]);
  const storeVersion = useSyncExternalStore(
    subscribe,
    () => version,
    () => version
  );
  return useMemo(() => {
    void storeVersion;
    const keys = joinedKeys ? joinedKeys.split("|") : [];
    return Object.fromEntries(keys.map(key => [key, resolveDay(key) ?? EMPTY_DAY_PLAN]));
  }, [joinedKeys, storeVersion]);
}

/** Yalnızca testler için: bellek içi önbelleği temizler. */
export function resetPlanStoreForTests() {
  generation += 1;
  cache.clear();
  pending.clear();
  resolved.clear();
  pulledDays.clear();
  rules = null;
  rulesPending = null;
  rulesPulled = false;
  syncReady = null;
  resetPlanSyncForTests();
  notify();
}
