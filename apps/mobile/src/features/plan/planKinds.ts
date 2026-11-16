import type { Ionicons } from "@expo/vector-icons";
import {
  getBlockMinutes,
  type PlanBlock,
  type PlanLink,
  type PlanTarget,
  type PlanTargetUnit,
} from "@personalhub/shared";
import type { ModuleKey } from "@/features/modules";

/** Plan türü: genel bir iş ya da bir alana bağlı çalışma. */
export type PlanKind = "general" | PlanLink["module"];

export type PlanKindMeta = {
  kind: PlanKind;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** Bu türün görünmesi için açık olması gereken modül. */
  module?: ModuleKey;
  /** Miktar hedefi birimi; yoksa yalnızca süre/gün içinde planlanır. */
  amountUnit?: PlanTargetUnit;
  amountLabel?: string;
  amountPresets?: readonly number[];
};

export const planKinds: readonly PlanKindMeta[] = [
  { kind: "general", label: "Genel", icon: "create-outline" },
  { kind: "courses", label: "Dersler", icon: "calendar-outline", module: "courses" },
  {
    kind: "library",
    label: "Kitap okuma",
    icon: "book-outline",
    module: "library",
    amountUnit: "pages",
    amountLabel: "Sayfa",
    amountPresets: [10, 20, 30, 50],
  },
  {
    kind: "exams",
    label: "Sınav çalışması",
    icon: "school-outline",
    module: "exams",
    amountUnit: "questions",
    amountLabel: "Soru",
    amountPresets: [20, 40, 60, 80],
  },
  { kind: "sports", label: "Spor", icon: "fitness-outline", module: "sports" },
  // Dil pratiği süreyle planlanır (okuma, yazma, dinleme, konuşma); kelime hedefi yok.
  { kind: "language", label: "Dil", icon: "language-outline", module: "language" },
  { kind: "islam", label: "İslami gelişim", icon: "moon-outline", module: "islam" },
];

export function getKindMeta(kind: PlanKind): PlanKindMeta {
  return planKinds.find(item => item.kind === kind) ?? planKinds[0]!;
}

export function kindOf(block: Pick<PlanBlock, "link">): PlanKind {
  return block.link?.module ?? "general";
}

/** Plandan ("Tamamla") açılan kayıt formuna taşınan değerler; kayıt bu plana bağlanır. */
export type PlanPrefill = { blockId: string; minutes?: number; target?: PlanTarget };

export function prefillFor(block: PlanBlock): PlanPrefill {
  const minutes = getBlockMinutes(block);
  return { blockId: block.id, ...(minutes ? { minutes } : {}), ...(block.target ? { target: block.target } : {}) };
}
