import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, type AppModuleDefinition, type AppModulePreference } from "@personalhub/api-client";
import { toast } from "sonner";

const STORAGE_KEY = "personalhub.enabled-modules";
const defaultCatalog: AppModuleDefinition[] = [
  { key: "dashboard", name: "Genel Bakış", description: "Günlük ilerlemenizi tek ekranda görün.", route: "/", isCore: true, enabledByDefault: true },
  { key: "settings", name: "Ayarlar", description: "Uygulama ve modül tercihlerinizi yönetin.", route: "/settings", isCore: true, enabledByDefault: true },
  { key: "daily-flow", name: "Günlük Akış", description: "Gün içi planınızı ve modül kayıtlarınızı zaman çizelgesinde görün.", route: "/daily-flow", isCore: false, enabledByDefault: true },
  { key: "exams", name: "Sınav Hazırlık", description: "Ders, konu ve deneme performansınızı izleyin.", route: "/exams", isCore: false, enabledByDefault: true },
  { key: "library", name: "Kitap Rafı", description: "Okuma listenizi ve kitap ilerlemenizi yönetin.", route: "/library", isCore: false, enabledByDefault: true },
  { key: "language", name: "Dil Öğrenme", description: "Kelime çalışmalarınızı ve tekrarlarınızı takip edin.", route: "/language", isCore: false, enabledByDefault: true },
  { key: "sports", name: "Spor Takibi", description: "Antrenman ve aktivite kayıtlarınızı izleyin.", route: "/sports", isCore: false, enabledByDefault: true },
  { key: "health", name: "Sağlık & Aktivite", description: "Günlük adım ve kilo takibinizi yönetin.", route: "/health", isCore: false, enabledByDefault: true },
  { key: "budget", name: "Bütçe & Harcamalar", description: "Gelir ve giderlerinizi düzenleyin.", route: "/budget", isCore: false, enabledByDefault: true },
  { key: "islam", name: "İslami Gelişim", description: "İbadet ve öğrenme takibinizi yönetin.", route: "/islam", isCore: false, enabledByDefault: true },
  { key: "tech", name: "Yazılım & YZ", description: "Teknoloji öğrenme yol haritanızı izleyin.", route: "/tech", isCore: false, enabledByDefault: true },
];
const defaults = defaultCatalog.map(module => module.key);
type PreferencesContext = { catalog: AppModuleDefinition[]; enabledKeys: Set<string>; setEnabled: (key: string, enabled: boolean) => void; loading: boolean };
const Context = createContext<PreferencesContext | null>(null);

function readGuestModules() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const keys = stored ? JSON.parse(stored) as unknown : defaults;
    if (!Array.isArray(keys) || !keys.every(key => typeof key === "string")) return defaults;
    const available = new Set(defaultCatalog.map(module => module.key));
    const selected = new Set(keys.filter((key: string) => available.has(key)));
    defaultCatalog.filter(module => module.isCore).forEach(module => selected.add(module.key));
    const catalogVersionKey = `${STORAGE_KEY}.catalog-version`;
    if (stored && localStorage.getItem(catalogVersionKey) !== "2") {
      selected.add("daily-flow");
      localStorage.setItem(catalogVersionKey, "2");
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
    }
    return [...selected];
  } catch {
    return defaults;
  }
}

export function ModulePreferencesProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const guest = apiClient.isGuestSession();
  const [guestKeys, setGuestKeys] = useState<string[]>(readGuestModules);
  const { data, isLoading } = useQuery({
    queryKey: ["user-modules", guest ? "guest" : "account"],
    queryFn: () => apiClient.getUserModules().then(response => response.data),
    staleTime: 60_000,
  });
  const mutation = useMutation({
    mutationFn: (keys: string[]) => apiClient.updateUserModules(keys),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["user-modules"] });
      toast.success("Modül tercihi kaydedildi.");
    },
    onError: error => toast.error(error instanceof Error ? error.message : "Modül tercihi kaydedilemedi."),
  });

  const enabledKeys = useMemo(() => {
    const keys = guest ? guestKeys : data?.preferences.filter((item: AppModulePreference) => item.isEnabled && item.key !== "goals").map((item: AppModulePreference) => item.key) ?? defaults;
    const selected = new Set(keys);
    defaultCatalog.filter(module => module.isCore).forEach(module => selected.add(module.key));
    return selected;
  }, [data?.preferences, guest, guestKeys]);
  const catalog = (data?.catalog ?? defaultCatalog).filter(module => module.key !== "goals");
  const setEnabled = useCallback((key: string, enabled: boolean) => {
    const module = catalog.find(item => item.key === key);
    if (!module || module.isCore) return;
    const keys = new Set(enabledKeys);
    if (enabled) keys.add(key); else keys.delete(key);
    const next = [...keys];
    if (guest) {
      setGuestKeys(next);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); localStorage.setItem(`${STORAGE_KEY}.catalog-version`, "2"); } catch { toast.error("Tarayıcı tercihleri saklayamadı."); }
      toast.success("Modül tercihi bu cihazda kaydedildi.");
    } else {
      mutation.mutate(next);
    }
  }, [catalog, enabledKeys, guest, mutation]);

  const value = useMemo(() => ({ catalog, enabledKeys, setEnabled, loading: isLoading }), [catalog, enabledKeys, setEnabled, isLoading]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useModulePreferences() {
  const context = useContext(Context);
  if (!context) throw new Error("useModulePreferences must be used inside ModulePreferencesProvider.");
  return context;
}
