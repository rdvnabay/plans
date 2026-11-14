import type { Ionicons } from "@expo/vector-icons";
import type { Href } from "expo-router";
import { nativeThemes, type NativeModuleColorKey } from "@personalhub/ui-tokens/native";
import { mobileTheme } from "@/theme";

export type ModuleKey = NativeModuleColorKey;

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

type ModuleEntryData = Omit<ModuleEntry, "color" | "tint">;

/** Tüm modül listeleri (Bugün, Alanlar, Hızlı ekle, Profil) bu katalogdan beslenir. */
const entries: readonly ModuleEntryData[] = [
  {
    key: "exams",
    title: "Sınav hazırlığı",
    description: "Konu çalış, süreni ve netini kaydet",
    actionLabel: "Çalışma kaydet",
    icon: "school-outline",
    route: "/exams",
  },
  {
    key: "courses",
    title: "Dersler",
    description: "Haftalık ders programı, zil ve teneffüs düzeni",
    actionLabel: "Ders programı",
    icon: "calendar-outline",
    route: "/courses",
  },
  {
    key: "library",
    title: "Kitaplar",
    description: "Okuma seansı ve sayfa ilerlemesi",
    actionLabel: "Okuma kaydet",
    icon: "book-outline",
    route: "/library",
  },
  {
    key: "language",
    title: "Dil öğrenme",
    description: "Kelime kartları ve tekrarlar",
    actionLabel: "Kelime çalış",
    icon: "language-outline",
    route: "/language",
  },
  {
    key: "sports",
    title: "Spor",
    description: "Antrenman ve hareket geçmişi",
    actionLabel: "Antrenman kaydet",
    icon: "fitness-outline",
    route: "/sports",
  },
  {
    key: "islam",
    title: "İslami gelişim",
    description: "Namaz ve Kur’an hatmi takibi",
    actionLabel: "Namaz / Kur’an",
    icon: "moon-outline",
    route: "/islam",
  },
  {
    key: "budget",
    title: "Bütçe",
    description: "Gelir ve gider kayıtları",
    actionLabel: "Harcama ekle",
    icon: "wallet-outline",
    route: "/budget",
  },
];

/**
 * Modül kimlik renkleri: açık modda açık zemin üzerinde koyu ikon, koyu modda ise derinleşen zemin üzerinde açık ikon
 * kullanılır; kontrast oranı korunur ve açık döşemeler koyu ekranda parlamaz.
 */
export const moduleCatalog: readonly ModuleEntry[] = entries.map(entry => ({
  ...entry,
  get color() {
    return nativeThemes[mobileTheme.themeId].moduleColors[mobileTheme.mode][entry.key].color;
  },
  get tint() {
    return nativeThemes[mobileTheme.themeId].moduleColors[mobileTheme.mode][entry.key].tint;
  },
}));

export function getVisibleModules(enabledModules: ReadonlySet<string>): readonly ModuleEntry[] {
  return moduleCatalog.filter(entry => enabledModules.has(entry.key));
}
