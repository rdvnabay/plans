import { useSyncExternalStore } from "react";
import type { DayActivity } from "@personalhub/shared";

/**
 * GEÇİCİ (deneme): Bugün akışındaki kayıt ayrıntı panelinden yapılan düzenleme ve silmeler.
 * Sunucuda kayıt güncelleme/silme uçları henüz bağlanmadığı için değişiklikler yalnız bu açılışta, bellekte
 * tutulur ve sunucudan gelen listenin üstüne uygulanır; uygulama yeniden açılınca kaybolur.
 * TODO(backend): Uçlar hazır olunca bu store kaldırılıp `activityEditsActions` yerine alan alan
 * güncelleme/silme mutasyonları kullanılacak (ardından `activityKeys` geçersiz kılınır).
 */

export type ActivityPatch = Partial<Pick<DayActivity, "occurredAt" | "durationMinutes" | "amount">>;

type ActivityEdits = { removed: ReadonlySet<string>; patches: ReadonlyMap<string, ActivityPatch> };

let state: ActivityEdits = { removed: new Set(), patches: new Map() };
const listeners = new Set<() => void>();

const keyOf = (item: Pick<DayActivity, "module" | "id">) => `${item.module}:${item.id}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function set(next: ActivityEdits) {
  state = next;
  listeners.forEach(listener => listener());
}

function withRemoved(item: DayActivity, removed: boolean): ReadonlySet<string> {
  const next = new Set(state.removed);
  if (removed) next.add(keyOf(item));
  else next.delete(keyOf(item));
  return next;
}

export const activityEditsActions = {
  update: (item: DayActivity, patch: ActivityPatch) => {
    const patches = new Map(state.patches);
    patches.set(keyOf(item), { ...patches.get(keyOf(item)), ...patch });
    set({ ...state, patches });
  },
  remove: (item: DayActivity) => set({ ...state, removed: withRemoved(item, true) }),
  restore: (item: DayActivity) => set({ ...state, removed: withRemoved(item, false) }),
};

export function useActivityEdits(): ActivityEdits {
  return useSyncExternalStore(subscribe, () => state);
}

export function applyActivityEdits(items: readonly DayActivity[], edits: ActivityEdits): DayActivity[] {
  return items.filter(item => !edits.removed.has(keyOf(item))).map(item => ({ ...item, ...edits.patches.get(keyOf(item)) }));
}
