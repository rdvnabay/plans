import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";

export type ThemeMode = "dark" | "light";
export type FontSize = "small" | "medium" | "large" | "xlarge";
export type FontFamily = "inter" | "system" | "serif";
export type ContrastMode = "standard" | "high";
export type LineSpacing = "normal" | "relaxed";

export interface AppearanceSettings {
  theme: ThemeMode;
  fontSize: FontSize;
  fontFamily: FontFamily;
  contrast: ContrastMode;
  lineSpacing: LineSpacing;
  reduceMotion: boolean;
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
  contrast: "standard",
  lineSpacing: "normal",
  reduceMotion: false,
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function readSettings(): AppearanceSettings {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return DEFAULT_SETTINGS;

    const stored = JSON.parse(storedValue) as Partial<AppearanceSettings>;
    return {
      theme: stored.theme === "light" ? "light" : "dark",
      fontSize: stored.fontSize === "small" || stored.fontSize === "large" || stored.fontSize === "xlarge" ? stored.fontSize : "medium",
      fontFamily: stored.fontFamily === "system" || stored.fontFamily === "serif" ? stored.fontFamily : "inter",
      contrast: stored.contrast === "high" ? "high" : "standard",
      lineSpacing: stored.lineSpacing === "relaxed" ? "relaxed" : "normal",
      reduceMotion: stored.reduceMotion === true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function applySettings(settings: AppearanceSettings) {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.dataset.contrast = settings.contrast;
  root.dataset.reducedMotion = String(settings.reduceMotion);
  root.style.setProperty("--font-scale", settings.fontSize === "small" ? "0.9375" : settings.fontSize === "large" ? "1.125" : settings.fontSize === "xlarge" ? "1.25" : "1");
  root.style.setProperty("--body-line-height", settings.lineSpacing === "relaxed" ? "1.75" : "1.5");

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
