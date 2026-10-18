import { useSyncExternalStore } from "react";
import type { DayActivity } from "@personalhub/shared";

/**
 * GEÇİCİ (deneme): Bugün akışındaki kayıt ayrıntı panelinden yapılan düzenleme ve silmeler.
 * Sunucuda kayıt güncelleme/silme uçları henüz bağlanmadığı için değişiklikler yalnız bu açılışta, bellekte
 * tutulur ve yalnız Bugün akışının listesine uygulanır (alan ekranları ve günün sayaçları etkilenmez);
 * uygulama yeniden açılınca kaybolur.
 * TODO(backend): Uçlar hazır olunca bu store kaldırılıp `activityEditsActions` yerine alan alan
 * güncelleme/silme mutasyonları kullanılacak (ardından `activityKeys` geçersiz kılınır).
 */

export type ActivityPatch = Partial<Pick<DayActivity, "occurredAt" | "durationMinutes" | "amount">>;

type ActivityEdits = { removed: ReadonlySet<string>; patches: ReadonlyMap<string, ActivityPatch> };

let state: ActivityEdits = { removed: new Set(), patches: new Map() };
const listeners = new Set<() => void>();

/** Kaydın alanlar arasında tekil anahtarı (kimlikler yalnız kendi alanında tekil). */
export const activityKeyOf = (item: Pick<DayActivity, "module" | "id">) => `${item.module}:${item.id}`;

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
  if (removed) next.add(activityKeyOf(item));
  else next.delete(activityKeyOf(item));
  return next;
}

function withPatch(item: DayActivity, patch: ActivityPatch | undefined): ReadonlyMap<string, ActivityPatch> {
  const next = new Map(state.patches);
  if (patch) next.set(activityKeyOf(item), patch);
  else next.delete(activityKeyOf(item));
  return next;
}

export const activityEditsActions = {
  /** Düzenlemeyi uygular; "Geri al" için önceki düzenlemeyi geri yükleyen işlevi döner. */
  update: (item: DayActivity, patch: ActivityPatch): (() => void) => {
    const previous = state.patches.get(activityKeyOf(item));
    set({ ...state, patches: withPatch(item, { ...previous, ...patch }) });
    return () => set({ ...state, patches: withPatch(item, previous) });
  },
  remove: (item: DayActivity) => set({ ...state, removed: withRemoved(item, true) }),
  restore: (item: DayActivity) => set({ ...state, removed: withRemoved(item, false) }),
};

export function useActivityEdits(): ActivityEdits {
  return useSyncExternalStore(subscribe, () => state);
}

export function applyActivityEdits(items: readonly DayActivity[], edits: ActivityEdits): DayActivity[] {
  return items.filter(item => !edits.removed.has(activityKeyOf(item))).map(item => ({ ...item, ...edits.patches.get(activityKeyOf(item)) }));
}
