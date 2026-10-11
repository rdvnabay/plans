import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";

export type ThemeMode = "dark" | "light";
export type FontSize = "small" | "medium" | "large";
export type FontFamily = "inter" | "system" | "serif";

export interface AppearanceSettings {
  theme: ThemeMode;
  fontSize: FontSize;
  fontFamily: FontFamily;
}

interface AppearanceContextValue {
  settings: AppearanceSettings;
  updateSettings: (changes: Partial<AppearanceSettings>) => void;
}

const STORAGE_KEY = "personalhub.appearance";
const DEFAULT_SETTINGS: AppearanceSettings = {
  theme: "dark",
  fontSize: "medium",
  fontFamily: "inter",
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function readSettings(): AppearanceSettings {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return DEFAULT_SETTINGS;

    const stored = JSON.parse(storedValue) as Partial<AppearanceSettings>;
    return {
      theme: stored.theme === "light" ? "light" : "dark",
      fontSize: stored.fontSize === "small" || stored.fontSize === "large" ? stored.fontSize : "medium",
      fontFamily: stored.fontFamily === "system" || stored.fontFamily === "serif" ? stored.fontFamily : "inter",
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function applySettings(settings: AppearanceSettings) {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.style.setProperty("--font-scale", settings.fontSize === "small" ? "0.9375" : settings.fontSize === "large" ? "1.125" : "1");

  const fontFamilies: Record<FontFamily, string> = {
    inter: 'Inter, "Segoe UI", sans-serif',
    system: 'system-ui, "Segoe UI", sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
  };
  root.style.setProperty("--font-family", fontFamilies[settings.fontFamily]);
  root.style.colorScheme = settings.theme;
}

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings>(readSettings);

  useLayoutEffect(() => {
    applySettings(settings);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Appearance still works for the current tab when browser storage is unavailable.
    }
  }, [settings]);

  const value = useMemo<AppearanceContextValue>(() => ({
    settings,
    updateSettings: (changes) => setSettings((current) => ({ ...current, ...changes })),
  }), [settings]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance must be used inside AppearanceProvider.");
  return context;
}
