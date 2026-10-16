import { useMemo } from "react";
import { getVisibleModules } from "@/features/modules/moduleCatalog";
import { useMobilePreferences } from "@/state/MobilePreferences";

/** Blok formundaki "Alan" seçenekleri: Genel + kullanıcının açık modülleri. */
export function usePlanCategories(): readonly string[] {
  const { enabledModules } = useMobilePreferences();
  return useMemo(() => ["Genel", ...getVisibleModules(enabledModules).map(entry => entry.title)], [enabledModules]);
}
