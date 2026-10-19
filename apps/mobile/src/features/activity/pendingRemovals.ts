import { useSyncExternalStore } from "react";
import type { DayActivity } from "@personalhub/shared";

/**
 * Silinmek üzere bekleyen kayıtlar: "Geri al" süresi boyunca listeden gizlenir, süre dolunca sunucudan
 * silinir. Yalnız bellekte tutulur; silme isteği gidince ya da geri alınınca kayıt buradan çıkar.
 */

let removed: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

/** Kaydın alanlar arasında tekil anahtarı (kimlikler yalnız kendi alanında tekil). */
export const activityKeyOf = (item: Pick<DayActivity, "module" | "id">) => `${item.module}:${item.id}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setRemoved(item: DayActivity, hidden: boolean) {
  const next = new Set(removed);
  if (hidden) next.add(activityKeyOf(item));
  else next.delete(activityKeyOf(item));
  removed = next;
  listeners.forEach(listener => listener());
}

export const pendingRemovals = {
  hide: (item: DayActivity) => setRemoved(item, true),
  show: (item: DayActivity) => setRemoved(item, false),
};

export function usePendingRemovals(): ReadonlySet<string> {
  return useSyncExternalStore(subscribe, () => removed);
}

export function withoutPendingRemovals(items: readonly DayActivity[], hidden: ReadonlySet<string>): DayActivity[] {
  return hidden.size ? items.filter(item => !hidden.has(activityKeyOf(item))) : [...items];
}
