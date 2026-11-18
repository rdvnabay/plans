import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { moduleCatalog, type ModuleKey } from "@/features/modules";

export type AreaIconName = keyof typeof Ionicons.glyphMap;

export type AreaIndicator = { type: "progress"; percent: number } | { type: "dots"; filled: number; total: number };

export type AreaDisplayItem = {
  key: ModuleKey;
  title: string;
  subtitle: string;
  icon: AreaIconName;
  color: string;
  tint: string;
  route: Href;
  actionLabel: string;
  actionIcon: AreaIconName;
  indicator: AreaIndicator;
};

type AreaStaticConfig = {
  key: ModuleKey;
  iconOverride?: AreaIconName;
  actionLabel: string;
  actionIcon: AreaIconName;
  defaultSubtitle: string;
  defaultPercent: number;
};

export const DEFAULT_PINNED_KEYS: readonly ModuleKey[] = ["exams", "islam"];

const AREA_CONFIGS: readonly AreaStaticConfig[] = [
  {
    key: "exams",
    actionLabel: "Çalışmayı başlat",
    actionIcon: "play",
    defaultSubtitle: "Deneme sınavına 3 gün kaldı",
    defaultPercent: 62,
  },
  {
    key: "islam",
    actionLabel: "Vakit işaretle",
    actionIcon: "checkmark",
    defaultSubtitle: "3/5 vakit işaretlendi",
    defaultPercent: 60,
  },
  {
    key: "courses",
    actionLabel: "Dersleri aç",
    actionIcon: "chevron-forward",
    defaultSubtitle: "Sıra: 14:30 Fizik",
    defaultPercent: 50,
  },
  {
    key: "library",
    actionLabel: "Sayfa ekle",
    actionIcon: "add",
    defaultSubtitle: "142 / 320 sayfa",
    defaultPercent: 44,
  },
  {
    key: "language",
    iconOverride: "copy-outline",
    actionLabel: "Tekrarı başlat",
    actionIcon: "play",
    defaultSubtitle: "18 kart tekrarda",
    defaultPercent: 60,
  },
  {
    key: "sports",
    actionLabel: "Antrenman ekle",
    actionIcon: "add",
    defaultSubtitle: "Son: 2 gün önce",
    defaultPercent: 75,
  },
  {
    key: "budget",
    actionLabel: "Harcama ekle",
    actionIcon: "add",
    defaultSubtitle: "Bu ay 2.340 ₺",
    defaultPercent: 45,
  },
];

export type AreasDynamicState = {
  completedPrayers: number;
  readPages: number;
  totalPages: number;
  workoutDoneToday: boolean;
};

export function buildAreaDisplayItems(state: AreasDynamicState): AreaDisplayItem[] {
  const result: AreaDisplayItem[] = [];

  for (const config of AREA_CONFIGS) {
    const entry = moduleCatalog.find(item => item.key === config.key);
    if (!entry) continue;

    let subtitle = config.defaultSubtitle;
    let indicator: AreaIndicator = { type: "progress", percent: config.defaultPercent };

    if (config.key === "islam") {
      subtitle = `${state.completedPrayers}/5 vakit işaretlendi`;
      indicator = { type: "dots", filled: state.completedPrayers, total: 5 };
    } else if (config.key === "library") {
      const percent = Math.min(100, Math.round((state.readPages / state.totalPages) * 100));
      subtitle = `${state.readPages} / ${state.totalPages} sayfa`;
      indicator = { type: "progress", percent };
    } else if (config.key === "sports" && state.workoutDoneToday) {
      subtitle = "Son: Bugün tamamlandı";
      indicator = { type: "progress", percent: 100 };
    }

    result.push({
      key: entry.key,
      title: entry.title,
      subtitle,
      icon: config.iconOverride ?? entry.icon,
      color: entry.color,
      tint: entry.tint,
      route: entry.route,
      actionLabel: config.actionLabel,
      actionIcon: config.actionIcon,
      indicator,
    });
  }

  return result;
}
