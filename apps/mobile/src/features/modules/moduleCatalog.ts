import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";

export type ModuleKey = "exams" | "library" | "language" | "sports" | "islam" | "budget";

export type ModuleEntry = {
  key: ModuleKey;
  title: string;
  /** Alanlar ekranındaki tek satırlık açıklama. */
  description: string;
  /** Bugün ekranındaki "Hızlı kayıt" kısayollarında görünen eylem adı. */
  actionLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  tint: string;
  route: Href;
};

/** Tüm modül listeleri (Bugün, Alanlar, Hızlı ekle, Profil) bu katalogdan beslenir. */
export const moduleCatalog: readonly ModuleEntry[] = [
  {
    key: "exams",
    title: "Sınav hazırlığı",
    description: "Konu çalış, süreni ve netini kaydet",
    actionLabel: "Çalışma kaydet",
    icon: "school-outline",
    color: "#5B47A8",
    tint: "#F0EDFA",
    route: "/exams",
  },
  {
    key: "library",
    title: "Kitaplar",
    description: "Okuma seansı ve sayfa ilerlemesi",
    actionLabel: "Okuma kaydet",
    icon: "book-outline",
    color: "#2A6690",
    tint: "#EAF3F8",
    route: "/library",
  },
  {
    key: "language",
    title: "Dil öğrenme",
    description: "Kelime kartları ve tekrarlar",
    actionLabel: "Kelime çalış",
    icon: "language-outline",
    color: "#7A4699",
    tint: "#F4ECF8",
    route: "/language",
  },
  {
    key: "sports",
    title: "Spor",
    description: "Antrenman ve hareket geçmişi",
    actionLabel: "Antrenman kaydet",
    icon: "fitness-outline",
    color: "#14713A",
    tint: "#E9F4EC",
    route: "/sports",
  },
  {
    key: "islam",
    title: "İslami gelişim",
    description: "Namaz ve Kur’an hatmi takibi",
    actionLabel: "Namaz / Kur’an",
    icon: "moon-outline",
    color: "#8A5A12",
    tint: "#FBF2E4",
    route: "/islam",
  },
  {
    key: "budget",
    title: "Bütçe",
    description: "Gelir ve gider kayıtları",
    actionLabel: "Harcama ekle",
    icon: "wallet-outline",
    color: "#24695E",
    tint: "#E9F4F1",
    route: "/budget",
  },
];

export function getVisibleModules(enabledModules: ReadonlySet<string>): readonly ModuleEntry[] {
  return moduleCatalog.filter(entry => enabledModules.has(entry.key));
}
