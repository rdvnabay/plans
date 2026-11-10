import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type PropsWithChildren,
} from "react";
import { useColorScheme } from "react-native";
import { THEME_IDS, type ThemeId } from "@personalhub/ui-tokens/native";
import { activeThemeKey, applyTheme, type ColorMode } from "@/theme";

/** "Sistem": telefonun açık/koyu ayarını izler. */
export type ThemeMode = "system" | ColorMode;

type ThemePreferences = {
  themeId: ThemeId;
  mode: ThemeMode;
  /** Şu an uygulanan mod (sistem seçiliyse telefonun ayarı). */
  resolvedMode: ColorMode;
  /** Tema her değiştiğinde değişen anahtar ("ocean-dark" gibi). */
  themeKey: string;
  setThemeId: (themeId: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
};

const storageKey = "personalhub.mobile.theme.v1";
const ThemeContext = createContext<ThemePreferences | null>(null);

export function parseThemePreferences(raw: string | null): { themeId: ThemeId; mode: ThemeMode } {
  try {
    const parsed = raw ? (JSON.parse(raw) as { themeId?: unknown; mode?: unknown }) : {};
    const themeId = THEME_IDS.includes(parsed.themeId as ThemeId) ? (parsed.themeId as ThemeId) : "clay";
    const mode = parsed.mode === "light" || parsed.mode === "dark" || parsed.mode === "system" ? parsed.mode : "system";
    return { themeId, mode };
  } catch {
    return { themeId: "clay", mode: "system" };
  }
}

/**
 * Tema tercihi: palet (Kil, Okyanus…) ve mod (Sistem/Açık/Koyu). Tercih cihazda saklanır; kaydedilmiş tercih
 * okunana kadar içerik çizilmez, böylece açılışta yanlış temanın görünüp değişmesi (flaş) olmaz.
 */
export function ThemePreferencesProvider({ children }: PropsWithChildren) {
  const system = useColorScheme();
  const [themeId, setThemeIdState] = useState<ThemeId>("clay");
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then(raw => {
        if (!active) return;
        const stored = parseThemePreferences(raw);
        setThemeIdState(stored.themeId);
        setModeState(stored.mode);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const resolvedMode: ColorMode =
    themeId === "monoLight"
      ? "light"
      : themeId === "monoDark"
        ? "dark"
        : mode === "system"
          ? system === "dark"
            ? "dark"
            : "light"
          : mode;
  // Aktif paleti çizimden önce ayarla: alt bileşenler bu çizimde yeni renkleri okur.
  applyTheme(themeId, resolvedMode);
  const themeKey = activeThemeKey();

  const persist = useCallback((next: { themeId: ThemeId; mode: ThemeMode }) => {
    void AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => undefined);
  }, []);
  const setThemeId = useCallback(
    (next: ThemeId) => {
      setThemeIdState(next);
      persist({ themeId: next, mode });
    },
    [mode, persist]
  );
  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      persist({ themeId, mode: next });
    },
    [themeId, persist]
  );

  const value = useMemo(
    () => ({ themeId, mode, resolvedMode, themeKey, setThemeId, setMode }),
    [themeId, mode, resolvedMode, themeKey, setThemeId, setMode]
  );
  if (!ready) return null;
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemePreferences(): ThemePreferences {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useThemePreferences must be used inside ThemePreferencesProvider.");
  return context;
}

/**
 * Rota ekranlarını temaya abone eder: tema değişince ekran yeniden çizilir ve stiller yeni paletten okunur.
 * Gezinme yığını korunur (uygulama yeniden başlamaz).
 */
export function withTheme<P extends object>(Screen: ComponentType<P>): ComponentType<P> {
  function Themed(props: P) {
    useThemePreferences();
    return <Screen {...props} />;
  }
  Themed.displayName = `withTheme(${Screen.displayName ?? Screen.name ?? "Screen"})`;
  return Themed;
}
