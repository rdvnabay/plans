import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";

export type QuickModule = {
  id: string;
  name: string;
  route: Href;
  icon: keyof typeof Ionicons.glyphMap;
};

export const quickModules: readonly QuickModule[] = [
  { id: "exams", name: "Sınav Hazırlığı", route: "/exams" as Href, icon: "school-outline" },
  { id: "courses", name: "Dersler", route: "/courses" as Href, icon: "calendar-outline" },
  { id: "library", name: "Kitaplar", route: "/library" as Href, icon: "book-outline" },
  { id: "sports", name: "Spor", route: "/sports" as Href, icon: "barbell-outline" },
  { id: "islam", name: "İslami Gelişim", route: "/islam" as Href, icon: "moon-outline" },
  { id: "language", name: "Yabancı Dil", route: "/language" as Href, icon: "language-outline" },
  { id: "budget", name: "Bütçe", route: "/budget" as Href, icon: "wallet-outline" },
];
