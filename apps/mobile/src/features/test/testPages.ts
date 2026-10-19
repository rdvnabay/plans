import type { ComponentType } from "react";
import type { ModuleKey } from "@/features/modules/moduleCatalog";
import { BudgetTests } from "@/features/test/pages/BudgetTests";
import { ExamsTests } from "@/features/test/pages/ExamsTests";
import { GeneralTests } from "@/features/test/pages/GeneralTests";
import { IslamTests } from "@/features/test/pages/IslamTests";
import { LanguageTests } from "@/features/test/pages/LanguageTests";
import { LibraryTests } from "@/features/test/pages/LibraryTests";
import { SportsTests } from "@/features/test/pages/SportsTests";

export type TestPageKey = ModuleKey | "general";

type TestPage = {
  title: string;
  /** Kartlardaki kodların ön eki; geri bildirimde "K2 güzel" gibi anılır. */
  prefix: string;
  /** Sayfadaki öneri sayısı (hub listesinde gösterilir). */
  count: number;
  Page: ComponentType;
};

/** Test sekmesinin sayfaları; modüller katalog sırasıyla, genel sayfa en üstte. */
export const testPages: Record<TestPageKey, TestPage> = {
  general: { title: "Planlama ve istatistik", prefix: "G", count: 4, Page: GeneralTests },
  exams: { title: "Sınav hazırlığı", prefix: "S", count: 4, Page: ExamsTests },
  library: { title: "Kitaplar", prefix: "K", count: 4, Page: LibraryTests },
  language: { title: "Dil öğrenme", prefix: "D", count: 4, Page: LanguageTests },
  sports: { title: "Spor", prefix: "P", count: 4, Page: SportsTests },
  islam: { title: "İslami gelişim", prefix: "İ", count: 4, Page: IslamTests },
  budget: { title: "Bütçe", prefix: "B", count: 4, Page: BudgetTests },
};

export function isTestPageKey(value: unknown): value is TestPageKey {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(testPages, value);
}
