/**
 * İki cihazda aynı gün değiştiğinde üç yollu birleştirme: ortak taban (son eşitlenen hal), bu cihaz ve sunucu.
 * Plan bazında karar verilir; yalnız bir tarafın değiştirdiği plan o taraftan alınır, iki taraf da
 * değiştirdiyse bu cihazdaki (kullanıcının son dokunduğu) hal kazanır. Yeni eklenen planlar iki taraftan da
 * korunur; bir tarafın sildiği plan, öbür taraf değiştirmediyse silinir.
 */
import { sortBlocks, type DayPlanData, type PlanBlock } from "./day-plan";

function signature(block: PlanBlock | undefined): string {
  if (!block) return "";
  return JSON.stringify([
    block.title,
    block.category,
    block.start ?? null,
    block.end ?? null,
    block.done === true,
    block.link ? [block.link.module, block.link.refId, block.link.label, block.link.examType ?? null] : null,
    block.target ? [block.target.unit, block.target.value] : null,
    block.recurringId ?? null,
  ]);
}

function pick(
  base: PlanBlock | undefined,
  local: PlanBlock | undefined,
  remote: PlanBlock | undefined
): PlanBlock | undefined {
  const localChanged = signature(local) !== signature(base);
  const remoteChanged = signature(remote) !== signature(base);
  if (local && remote) return localChanged ? local : remote;
  // Bir tarafta yok: ya yeni eklendi (tabanda yok) ya da silindi.
  if (local) return !base || localChanged ? local : undefined;
  if (remote) return !base || remoteChanged ? remote : undefined;
  return undefined;
}

export function mergeDayPlans(base: DayPlanData | null, local: DayPlanData, remote: DayPlanData): DayPlanData {
  const byId = (plan: DayPlanData | null) => new Map((plan?.activities ?? []).map(block => [block.id, block]));
  const baseById = byId(base);
  const localById = byId(local);
  const remoteById = byId(remote);
  const ids = [...new Set([...localById.keys(), ...remoteById.keys(), ...baseById.keys()])];
  const activities = ids.flatMap(id => {
    const block = pick(baseById.get(id), localById.get(id), remoteById.get(id));
    return block ? [block] : [];
  });

  const changedLocally = (field: "wake" | "sleep") => !base || local[field] !== base[field];
  const handled = [...new Set([...(remote.handledRecurring ?? []), ...(local.handledRecurring ?? [])])];
  // Ritüeller tek birim: bu cihazda değiştiyse buradaki, değişmediyse sunucudaki hal.
  const ritualsChangedLocally = !base || JSON.stringify(local.rituals ?? null) !== JSON.stringify(base.rituals ?? null);
  const rituals = ritualsChangedLocally ? local.rituals : remote.rituals;
  return {
    wake: changedLocally("wake") ? local.wake : remote.wake,
    sleep: changedLocally("sleep") ? local.sleep : remote.sleep,
    activities: sortBlocks(activities),
    ...(handled.length ? { handledRecurring: handled } : {}),
    ...(rituals ? { rituals } : {}),
  };
}
