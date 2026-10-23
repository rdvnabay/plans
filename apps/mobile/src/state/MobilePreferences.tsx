import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppModulePreference } from "@personalhub/api-client";
import { mobileApi } from "@/api/client";
import { useAuth } from "@/state/AuthSession";
import {
  loadLocalMobilePreferences,
  saveLocalHapticsPreference,
  saveLocalModulePreferences,
} from "./mobilePreferencesStorage";

export const mobileModules = [
  { key: "exams", name: "Sınav hazırlığı", description: "Ders, konu ve deneme performansını takip et." },
  { key: "library", name: "Kitaplar", description: "Okuma listeni ve sayfa ilerlemeni yönet." },
  { key: "language", name: "Dil öğrenme", description: "Kelime çalışmalarını ve tekrarlarını takip et." },
  { key: "sports", name: "Spor takibi", description: "Antrenman ve hareket kayıtlarını izle." },
  { key: "islam", name: "İslami gelişim", description: "İbadet ve öğrenme takibini yönet." },
  { key: "budget", name: "Bütçe", description: "Gelir ve gider kayıtlarını düzenle." },
] as const;

const defaultEnabled = new Set<string>(mobileModules.map(module => module.key));
const userPreferencesKey = ["mobile-preferences"] as const;
const defaultTimeZone = "Europe/Istanbul";

type UserPreferences = { modules: AppModulePreference[]; timeZone: string };

async function loadUserPreferences(): Promise<UserPreferences> {
  const [modules, timeZone] = await Promise.all([mobileApi.getUserModules(), mobileApi.getUserPreferences()]);
  return { modules: modules.data.preferences, timeZone: timeZone.data.timeZoneId };
}

type MobilePreferences = {
  ready: boolean;
  accountPreferencesReady: boolean;
  serverPreferencesError: boolean;
  retryServerPreferences: () => Promise<void>;
  enabledModules: ReadonlySet<string>;
  timeZone: string;
  hapticsEnabled: boolean;
  setModuleEnabled: (key: string, enabled: boolean) => Promise<void>;
  setTimeZone: (timeZone: string) => Promise<void>;
  setHapticsEnabled: (enabled: boolean) => Promise<void>;
};

const PreferencesContext = createContext<MobilePreferences | null>(null);

export function MobilePreferencesProvider({ children }: PropsWithChildren) {
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const userPreferences = useQuery({
    queryKey: userPreferencesKey,
    queryFn: loadUserPreferences,
    enabled: status === "user",
  });
  const refetchUserPreferences = userPreferences.refetch;
  const [localEnabledModules, setLocalEnabledModules] = useState<ReadonlySet<string>>(defaultEnabled);
  const [localTimeZone, setLocalTimeZone] = useState(defaultTimeZone);
  const [hapticsEnabled, setHapticsEnabledState] = useState(true);
  const [localReady, setLocalReady] = useState(false);
  const [guestPreferencesReady, setGuestPreferencesReady] = useState(false);
  const localEnabledRef = useRef<ReadonlySet<string>>(defaultEnabled);
  const localTimeZoneRef = useRef(defaultTimeZone);
  const hapticsEnabledRef = useRef(true);
  const localWriteQueue = useRef<Promise<void>>(Promise.resolve());
  const serverWriteQueue = useRef<Promise<void>>(Promise.resolve());
  const moduleWriteVersion = useRef(0);
  const timeZoneWriteVersion = useRef(0);
  const previousAuthStatus = useRef(status);

  const enabledModules = useMemo(() => {
    if (status !== "user") return localEnabledModules;
    if (!userPreferences.data) return defaultEnabled;
    return new Set(userPreferences.data.modules.filter(module => module.isEnabled).map(module => module.key));
  }, [status, localEnabledModules, userPreferences.data]);
  const timeZone = status === "user" ? (userPreferences.data?.timeZone ?? defaultTimeZone) : localTimeZone;
  const ready = localReady;
  const accountPreferencesReady =
    status === "user" ? userPreferences.data !== undefined : status === "guest" ? guestPreferencesReady : true;
  const serverPreferencesError = status === "user" && userPreferences.isError && userPreferences.data === undefined;
  const retryServerPreferences = useCallback(async () => {
    await refetchUserPreferences();
  }, [refetchUserPreferences]);

  useEffect(() => {
    const previousStatus = previousAuthStatus.current;
    if ((previousStatus === "user" || previousStatus === "guest") && status !== previousStatus) {
      localEnabledRef.current = defaultEnabled;
      localTimeZoneRef.current = defaultTimeZone;
      setLocalEnabledModules(defaultEnabled);
      setLocalTimeZone(defaultTimeZone);
    }
    if (status === "guest" && previousStatus !== "guest") setGuestPreferencesReady(false);
    previousAuthStatus.current = status;
  }, [status]);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const record = await loadLocalMobilePreferences();
        if (!record) return;
        if (typeof record.hapticsEnabled === "boolean" && active) {
          hapticsEnabledRef.current = record.hapticsEnabled;
          setHapticsEnabledState(record.hapticsEnabled);
        }
      } catch {
        // Start with defaults when local preferences are missing or unreadable.
      } finally {
        if (active) setLocalReady(true);
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (status !== "guest" || !localReady) return;
    let active = true;
    void loadLocalMobilePreferences()
      .then(record => {
        if (!active || !record) return;
        if (Array.isArray(record.enabledModules)) {
          const validKeys = new Set<string>(mobileModules.map(module => module.key));
          const next = new Set(
            record.enabledModules.filter((key): key is string => typeof key === "string" && validKeys.has(key))
          );
          localEnabledRef.current = next;
          setLocalEnabledModules(next);
        }
        if (typeof record.timeZone === "string" && ["Europe/Istanbul", "UTC"].includes(record.timeZone)) {
          localTimeZoneRef.current = record.timeZone;
          setLocalTimeZone(record.timeZone);
        }
      })
      .catch(() => {
        // Keep defaults when guest preferences are missing or unreadable.
      })
      .finally(() => {
        if (active) setGuestPreferencesReady(true);
      });
    return () => {
      active = false;
    };
  }, [localReady, status]);

  const persistLocalModules = useCallback((modules: ReadonlySet<string>, zone: string) => {
    localWriteQueue.current = localWriteQueue.current
      .catch(() => undefined)
      .then(() => saveLocalModulePreferences([...modules], zone));
    return localWriteQueue.current;
  }, []);

  const enqueueServerWrite = useCallback((write: () => Promise<void>) => {
    serverWriteQueue.current = serverWriteQueue.current.catch(() => undefined).then(write);
    return serverWriteQueue.current;
  }, []);

  const setModuleEnabled = useCallback(
    async (key: string, enabled: boolean) => {
      if (!mobileModules.some(module => module.key === key)) return;
      if (status === "user") {
        const current = queryClient.getQueryData<UserPreferences>(userPreferencesKey);
        if (!current) throw new Error("Sunucu ayarları henüz yüklenmedi.");
        const previous = current.modules;
        const next = previous.map(module => (module.key === key ? { ...module, isEnabled: enabled } : module));
        const version = ++moduleWriteVersion.current;
        queryClient.setQueryData<UserPreferences>(userPreferencesKey, { ...current, modules: next });
        try {
          await enqueueServerWrite(async () => {
            const latest = queryClient.getQueryData<UserPreferences>(userPreferencesKey);
            if (!latest) throw new Error("Sunucu ayarları yüklenemedi.");
            const result = await mobileApi.updateUserModules(
              latest.modules.filter(module => module.isEnabled).map(module => module.key)
            );
            if (moduleWriteVersion.current === version) {
              queryClient.setQueryData<UserPreferences>(userPreferencesKey, previousValue =>
                previousValue ? { ...previousValue, modules: result.data } : { ...current, modules: result.data }
              );
            }
          });
        } catch (error) {
          if (moduleWriteVersion.current === version) {
            queryClient.setQueryData<UserPreferences>(userPreferencesKey, previousValue =>
              previousValue ? { ...previousValue, modules: previous } : { ...current, modules: previous }
            );
          }
          throw error;
        }
        return;
      }

      const previous = localEnabledRef.current;
      const next = new Set(previous);
      if (enabled) next.add(key);
      else next.delete(key);
      localEnabledRef.current = next;
      setLocalEnabledModules(next);
      try {
        await persistLocalModules(next, localTimeZoneRef.current);
      } catch (error) {
        if (localEnabledRef.current === next) {
          localEnabledRef.current = previous;
          setLocalEnabledModules(previous);
        }
        throw error;
      }
    },
    [enqueueServerWrite, persistLocalModules, queryClient, status]
  );

  const setTimeZone = useCallback(
    async (zone: string) => {
      if (!(["Europe/Istanbul", "UTC"] as string[]).includes(zone)) return;
      if (status === "user") {
        const current = queryClient.getQueryData<UserPreferences>(userPreferencesKey);
        if (!current) throw new Error("Sunucu ayarları henüz yüklenmedi.");
        const version = ++timeZoneWriteVersion.current;
        queryClient.setQueryData<UserPreferences>(userPreferencesKey, { ...current, timeZone: zone });
        try {
          await enqueueServerWrite(async () => {
            const result = await mobileApi.updateTimeZone(zone);
            if (timeZoneWriteVersion.current === version) {
              queryClient.setQueryData<UserPreferences>(userPreferencesKey, previousValue =>
                previousValue
                  ? { ...previousValue, timeZone: result.data.timeZoneId }
                  : { ...current, timeZone: result.data.timeZoneId }
              );
            }
          });
        } catch (error) {
          if (timeZoneWriteVersion.current === version) {
            queryClient.setQueryData<UserPreferences>(userPreferencesKey, previousValue =>
              previousValue ? { ...previousValue, timeZone: current.timeZone } : current
            );
          }
          throw error;
        }
        return;
      }

      const previous = localTimeZoneRef.current;
      localTimeZoneRef.current = zone;
      setLocalTimeZone(zone);
      try {
        await persistLocalModules(localEnabledRef.current, zone);
      } catch (error) {
        if (localTimeZoneRef.current === zone) {
          localTimeZoneRef.current = previous;
          setLocalTimeZone(previous);
        }
        throw error;
      }
    },
    [enqueueServerWrite, persistLocalModules, queryClient, status]
  );

  const setHapticsEnabled = useCallback(async (enabled: boolean) => {
    const previous = hapticsEnabledRef.current;
    hapticsEnabledRef.current = enabled;
    setHapticsEnabledState(enabled);
    try {
      localWriteQueue.current = localWriteQueue.current
        .catch(() => undefined)
        .then(() => saveLocalHapticsPreference(enabled));
      await localWriteQueue.current;
    } catch (error) {
      if (hapticsEnabledRef.current === enabled) {
        hapticsEnabledRef.current = previous;
        setHapticsEnabledState(previous);
      }
      throw error;
    }
  }, []);

  const value = useMemo(
    () => ({
      ready,
      accountPreferencesReady,
      serverPreferencesError,
      retryServerPreferences,
      enabledModules,
      timeZone,
      hapticsEnabled,
      setModuleEnabled,
      setTimeZone,
      setHapticsEnabled,
    }),
    [
      ready,
      accountPreferencesReady,
      serverPreferencesError,
      retryServerPreferences,
      enabledModules,
      timeZone,
      hapticsEnabled,
      setModuleEnabled,
      setTimeZone,
      setHapticsEnabled,
    ]
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useMobilePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("useMobilePreferences must be used inside MobilePreferencesProvider.");
  return context;
}
