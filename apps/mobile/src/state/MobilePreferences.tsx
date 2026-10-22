import AsyncStorage from "@react-native-async-storage/async-storage";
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

export const mobileModules = [
  { key: "exams", name: "Sınav hazırlığı", description: "Ders, konu ve deneme performansını takip et." },
  { key: "library", name: "Kitaplar", description: "Okuma listeni ve sayfa ilerlemeni yönet." },
  { key: "language", name: "Dil öğrenme", description: "Kelime çalışmalarını ve tekrarlarını takip et." },
  { key: "sports", name: "Spor takibi", description: "Antrenman ve hareket kayıtlarını izle." },
  { key: "islam", name: "İslami gelişim", description: "İbadet ve öğrenme takibini yönet." },
  { key: "budget", name: "Bütçe", description: "Gelir ve gider kayıtlarını düzenle." },
] as const;

const storageKey = "personalhub.mobile.preferences.v1";
const defaultEnabled = new Set<string>(mobileModules.map(module => module.key));

type MobilePreferences = {
  ready: boolean;
  enabledModules: ReadonlySet<string>;
  timeZone: string;
  hapticsEnabled: boolean;
  setModuleEnabled: (key: string, enabled: boolean) => Promise<void>;
  setTimeZone: (timeZone: string) => Promise<void>;
  setHapticsEnabled: (enabled: boolean) => Promise<void>;
};

const PreferencesContext = createContext<MobilePreferences | null>(null);

export function MobilePreferencesProvider({ children }: PropsWithChildren) {
  const [enabledModules, setEnabledModules] = useState<ReadonlySet<string>>(defaultEnabled);
  const [timeZone, setTimeZoneState] = useState("Europe/Istanbul");
  const [hapticsEnabled, setHapticsEnabledState] = useState(true);
  const [ready, setReady] = useState(false);
  const enabledRef = useRef<ReadonlySet<string>>(defaultEnabled);
  const timeZoneRef = useRef("Europe/Istanbul");
  const hapticsEnabledRef = useRef(true);
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const stored = await AsyncStorage.getItem(storageKey);
        if (!stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object") return;
        const record = parsed as { enabledModules?: unknown; timeZone?: unknown; hapticsEnabled?: unknown };
        if (Array.isArray(record.enabledModules)) {
          const validKeys = new Set<string>(mobileModules.map(module => module.key));
          const next = new Set(
            record.enabledModules.filter((key): key is string => typeof key === "string" && validKeys.has(key))
          );
          if (active) {
            enabledRef.current = next;
            setEnabledModules(next);
          }
        }
        if (typeof record.timeZone === "string" && ["Europe/Istanbul", "UTC"].includes(record.timeZone) && active) {
          timeZoneRef.current = record.timeZone;
          setTimeZoneState(record.timeZone);
        }
        if (typeof record.hapticsEnabled === "boolean" && active) {
          hapticsEnabledRef.current = record.hapticsEnabled;
          setHapticsEnabledState(record.hapticsEnabled);
        }
      } catch {
        // Start with defaults when local preferences are missing or unreadable.
      } finally {
        if (active) setReady(true);
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback((modules: ReadonlySet<string>, zone: string, haptics: boolean) => {
    writeQueue.current = writeQueue.current
      .catch(() => undefined)
      .then(() =>
        AsyncStorage.setItem(
          storageKey,
          JSON.stringify({ enabledModules: [...modules], timeZone: zone, hapticsEnabled: haptics })
        )
      );
    return writeQueue.current;
  }, []);

  const setModuleEnabled = useCallback(
    async (key: string, enabled: boolean) => {
      if (!mobileModules.some(module => module.key === key)) return;
      const previous = enabledRef.current;
      const next = new Set(previous);
      if (enabled) next.add(key);
      else next.delete(key);
      enabledRef.current = next;
      setEnabledModules(next);
      try {
        await persist(next, timeZoneRef.current, hapticsEnabledRef.current);
      } catch (error) {
        if (enabledRef.current === next) {
          enabledRef.current = previous;
          setEnabledModules(previous);
        }
        throw error;
      }
    },
    [persist]
  );

  const setTimeZone = useCallback(
    async (zone: string) => {
      if (!(["Europe/Istanbul", "UTC"] as string[]).includes(zone)) return;
      const previous = timeZoneRef.current;
      timeZoneRef.current = zone;
      setTimeZoneState(zone);
      try {
        await persist(enabledRef.current, zone, hapticsEnabledRef.current);
      } catch (error) {
        if (timeZoneRef.current === zone) {
          timeZoneRef.current = previous;
          setTimeZoneState(previous);
        }
        throw error;
      }
    },
    [persist]
  );

  const setHapticsEnabled = useCallback(
    async (enabled: boolean) => {
      const previous = hapticsEnabledRef.current;
      hapticsEnabledRef.current = enabled;
      setHapticsEnabledState(enabled);
      try {
        await persist(enabledRef.current, timeZoneRef.current, enabled);
      } catch (error) {
        if (hapticsEnabledRef.current === enabled) {
          hapticsEnabledRef.current = previous;
          setHapticsEnabledState(previous);
        }
        throw error;
      }
    },
    [persist]
  );

  const value = useMemo(
    () => ({ ready, enabledModules, timeZone, hapticsEnabled, setModuleEnabled, setTimeZone, setHapticsEnabled }),
    [ready, enabledModules, timeZone, hapticsEnabled, setModuleEnabled, setTimeZone, setHapticsEnabled]
  );
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useMobilePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("useMobilePreferences must be used inside MobilePreferencesProvider.");
  return context;
}
