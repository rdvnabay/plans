import type { Ionicons } from "@expo/vector-icons";

export type IconName = keyof typeof Ionicons.glyphMap;

/** Branş adları kayıtlarda metin olarak saklanır; istatistikler ada göre gruplandığından adlar değiştirilmez. */
export const branches: { name: string; icon: IconName }[] = [
  { name: "Yürüyüş", icon: "walk-outline" },
  { name: "Koşu", icon: "speedometer-outline" },
  { name: "Fitness / Ağırlık", icon: "barbell-outline" },
  { name: "Bisiklet", icon: "bicycle-outline" },
  { name: "Yüzme", icon: "water-outline" },
  { name: "İp Atlama", icon: "pulse-outline" },
  { name: "Yoga / Esneme", icon: "body-outline" },
  { name: "Dövüş Sanatları", icon: "hand-left-outline" },
  { name: "Basketbol", icon: "basketball-outline" },
  { name: "Futbol", icon: "football-outline" },
];

export function iconFor(branch: string): IconName {
  return branches.find(item => item.name === branch)?.icon ?? "fitness-outline";
}
