import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  createEmptyDayPlan,
  normalizeDayPlan,
  sortBlocks,
  type DayPlanData,
  type PlanBlock,
} from "@personalhub/shared";

/**
 * Günlük planın cihaz içi deposu. Bugün, Plan ve Hızlı ekle aynı veriyi paylaşır;
 * bir ekrandaki değişiklik diğerlerine anında yansır. Kalıcılık: AsyncStorage (S3'te SQLite'a taşınacak).
 */

const storageKey = (dateKey: string) => `personalhub.mobile.timeline.${dateKey}`;

const cache = new Map<string, DayPlanData>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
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

export function ensureDayPlanLoaded(dateKey: string): Promise<void> {
  if (cache.has(dateKey)) return Promise.resolve();
  const existing = pending.get(dateKey);
  if (existing) return existing;
  const task = (async () => {
    try {
      const stored = await AsyncStorage.getItem(storageKey(dateKey));
      cache.set(dateKey, stored ? normalizeDayPlan(JSON.parse(stored)) : createEmptyDayPlan());
    } catch {
      cache.set(dateKey, createEmptyDayPlan());
    } finally {
      pending.delete(dateKey);
      notify();
    }
  })();
  pending.set(dateKey, task);
  return task;
}

export async function saveDayPlan(dateKey: string, plan: DayPlanData): Promise<void> {
  const next = { ...plan, activities: sortBlocks(plan.activities) };
  cache.set(dateKey, next);
  notify();
  await AsyncStorage.setItem(storageKey(dateKey), JSON.stringify(next));
}

function updatePlan(dateKey: string, change: (plan: DayPlanData) => DayPlanData): Promise<void> {
  const current = cache.get(dateKey) ?? createEmptyDayPlan();
  return saveDayPlan(dateKey, change(current));
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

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
      activities: plan.activities.map(existing => (existing.id === id ? { ...block, id } : existing)),
    })),
  removeBlock: (dateKey: string, id: string) =>
    updatePlan(dateKey, plan => ({ ...plan, activities: plan.activities.filter(block => block.id !== id) })),
  toggleDone: (dateKey: string, id: string) =>
    updatePlan(dateKey, plan => ({
      ...plan,
      activities: plan.activities.map(block => (block.id === id ? { ...block, done: !block.done } : block)),
    })),
  setDayRange: (dateKey: string, wake: string, sleep: string) => updatePlan(dateKey, plan => ({ ...plan, wake, sleep })),
};

/** Tek günün planı; yüklenene kadar `null`. */
export function useDayPlan(dateKey: string): DayPlanData | null {
  useEffect(() => {
    void ensureDayPlanLoaded(dateKey);
  }, [dateKey]);
  const getSnapshot = useCallback(() => cache.get(dateKey) ?? null, [dateKey]);
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/** Birden çok günün planı (ör. hafta şeridi, haftalık özet). Yüklenmeyen günler boş plan sayılır. */
export function useDayPlans(dateKeys: readonly string[]): Record<string, DayPlanData> {
  const joinedKeys = dateKeys.join("|");
  useEffect(() => {
    joinedKeys.split("|").forEach(key => void ensureDayPlanLoaded(key));
  }, [joinedKeys]);
  const storeVersion = useSyncExternalStore(subscribe, () => version, () => version);
  return useMemo(() => {
    void storeVersion;
    return Object.fromEntries(joinedKeys.split("|").map(key => [key, cache.get(key) ?? createEmptyDayPlan()]));
  }, [joinedKeys, storeVersion]);
}

/** Yalnızca testler için: bellek içi önbelleği temizler. */
export function resetPlanStoreForTests() {
  cache.clear();
  pending.clear();
  notify();
}
