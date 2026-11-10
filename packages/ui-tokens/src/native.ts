/**
 * React Native tasarım token'ları (sayısal değerler, dp/sp).
 *
 * Kurallar: docs/standards/ui-ux.md
 * - Metin/yüzey çiftleri WCAG 2.2 AA (normal metin >= 4.5:1) sağlar; apps/mobile testleri bunu doğrular.
 * - Etkileşimli öğeler en az `touchTarget.min` (48dp) dokunma alanına sahip olur.
 */

export type NativeColorScheme = {
  background: string;
  surface: string;
  surfaceRaised: string;
  surfaceSoft: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  onPrimary: string;
  accent: string;
  accentSoft: string;
  /** Vurgu (accent) dolgusu üzerindeki metin/ikon; iki modda da koyu. */
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  dangerSoft: string;
  focusRing: string;
  scrim: string;
};

export const nativeColors: { light: NativeColorScheme; dark: NativeColorScheme } = {
  light: {
    background: "#F8F6F2",
    surface: "#FFFFFF",
    surfaceRaised: "#F3F0EC",
    surfaceSoft: "#FBEAE4",
    border: "#E8E1DB",
    text: "#28242B",
    textSecondary: "#625B64",
    textMuted: "#706972",
    primary: "#C34B35",
    primaryDeep: "#2B2630",
    primarySoft: "#FBEAE4",
    onPrimary: "#FFFFFF",
    accent: "#E99A53",
    accentSoft: "#FFF0DE",
    onAccent: "#2B2630",
    success: "#16803D",
    warning: "#B45309",
    danger: "#B42318",
    dangerSoft: "#FEF2F0",
    focusRing: "#C34B35",
    scrim: "rgba(33, 27, 34, 0.48)",
  },
  dark: {
    background: "#19171C",
    surface: "#242127",
    surfaceRaised: "#302C33",
    surfaceSoft: "#3A3036",
    border: "#493F47",
    text: "#F6F1EC",
    textSecondary: "#D3C9C3",
    textMuted: "#AAA09B",
    primary: "#FF8B72",
    primaryDeep: "#FFD1BE",
    primarySoft: "#3A292C",
    onPrimary: "#2B2227",
    accent: "#FFC16E",
    accentSoft: "#403324",
    onAccent: "#2B2227",
    success: "#5CC98A",
    warning: "#F2B266",
    danger: "#FF8A80",
    dangerSoft: "#3A1F1C",
    focusRing: "#FFB39F",
    scrim: "rgba(0, 0, 0, 0.6)",
  },
};

/** Alışkanlık/alan renk çiftleri. Koyu modda ikon ve zemin değerleri yer değiştirir. */
export type NativeModuleColorKey = "exams" | "courses" | "library" | "language" | "sports" | "islam" | "budget";

export type NativeModuleColorPair = { color: string; tint: string };

export const nativeModuleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>> = {
  light: {
    exams: { color: "#5B47A8", tint: "#F0EDFA" },
    courses: { color: "#1D5C8A", tint: "#EAF3FA" },
    library: { color: "#2A6690", tint: "#EAF3F8" },
    language: { color: "#7A4699", tint: "#F4ECF8" },
    sports: { color: "#14713A", tint: "#E9F4EC" },
    islam: { color: "#8A5A12", tint: "#FBF2E4" },
    budget: { color: "#24695E", tint: "#E9F4F1" },
  },
  dark: {
    exams: { color: "#F0EDFA", tint: "#5B47A8" },
    courses: { color: "#EAF3FA", tint: "#1D5C8A" },
    library: { color: "#EAF3F8", tint: "#2A6690" },
    language: { color: "#F4ECF8", tint: "#7A4699" },
    sports: { color: "#E9F4EC", tint: "#14713A" },
    islam: { color: "#FBF2E4", tint: "#8A5A12" },
    budget: { color: "#E9F4F1", tint: "#24695E" },
  },
};

/**
 * Uygulama temaları. Her temanın açık ve koyu sürümü vardır; koyu sürümlerde saf siyah yerine koyu gri yüzeyler,
 * doygunluğu düşürülmüş vurgular kullanılır ve katman açıklıkla ayrılır. Tüm metin/yüzey çiftleri
 * apps/mobile kontrast testinde WCAG 2.2 AA'ya göre doğrulanır.
 */
export type ThemeId = "clay" | "parchment" | "lavender" | "volt" | "monoLight" | "monoDark" | "contrast";

export type NativeTheme = {
  id: ThemeId;
  name: string;
  description: string;
  light: NativeColorScheme;
  dark: NativeColorScheme;
  moduleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>>;
};

const status = {
  light: { success: "#16803D", warning: "#B45309", danger: "#B42318", dangerSoft: "#FEF2F0" },
  dark: { success: "#5CC98A", warning: "#F2B266", danger: "#FF8A80", dangerSoft: "#3A1F1C" },
} as const;

const monoModuleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>> = {
  light: {
    exams: { color: "#1A1A1A", tint: "#EFEFEF" },
    courses: { color: "#1F1F1F", tint: "#EFEFEF" },
    library: { color: "#262626", tint: "#F0F0F0" },
    language: { color: "#333333", tint: "#F2F2F2" },
    sports: { color: "#141414", tint: "#EDEDED" },
    islam: { color: "#212121", tint: "#EFEFEF" },
    budget: { color: "#2E2E2E", tint: "#F1F1F1" },
  },
  dark: {
    exams: { color: "#F0F0F0", tint: "#262626" },
    courses: { color: "#ECECEC", tint: "#262626" },
    library: { color: "#E8E8E8", tint: "#2A2A2A" },
    language: { color: "#E0E0E0", tint: "#2E2E2E" },
    sports: { color: "#F5F5F5", tint: "#242424" },
    islam: { color: "#ECECEC", tint: "#282828" },
    budget: { color: "#E5E5E5", tint: "#2C2C2C" },
  },
};

const monoLightScheme: NativeColorScheme = {
  background: "#F7F7F7",
  surface: "#FFFFFF",
  surfaceRaised: "#EFEFEF",
  surfaceSoft: "#EAEAEA",
  border: "#DCDCDC",
  text: "#111111",
  textSecondary: "#404040",
  textMuted: "#595959",
  primary: "#141414",
  primaryDeep: "#0A0A0A",
  primarySoft: "#EAEAEA",
  onPrimary: "#FFFFFF",
  accent: "#A3A3A3",
  accentSoft: "#F0F0F0",
  onAccent: "#111111",
  ...status.light,
  focusRing: "#141414",
  scrim: "rgba(0, 0, 0, 0.5)",
};

const monoDarkScheme: NativeColorScheme = {
  background: "#0D0D0D",
  surface: "#171717",
  surfaceRaised: "#222222",
  surfaceSoft: "#292929",
  border: "#383838",
  text: "#F5F5F5",
  textSecondary: "#CCCCCC",
  textMuted: "#A6A6A6",
  primary: "#F0F0F0",
  primaryDeep: "#FFFFFF",
  primarySoft: "#262626",
  onPrimary: "#111111",
  accent: "#D4D4D4",
  accentSoft: "#2E2E2E",
  onAccent: "#111111",
  ...status.dark,
  focusRing: "#F0F0F0",
  scrim: "rgba(0, 0, 0, 0.65)",
};

export const nativeThemes: Record<ThemeId, NativeTheme> = {
  clay: {
    id: "clay",
    name: "Kil",
    description: "Sıcak toprak tonları; uygulamanın özgün görünümü.",
    ...nativeColors,
    moduleColors: nativeModuleColors,
  },
  parchment: {
    id: "parchment",
    name: "Parşömen",
    description: "Sıcak kitap sayfası tonları; uzun okumalar için göz yormaz.",
    light: {
      background: "#F5EEDB",
      surface: "#FBF7EC",
      surfaceRaised: "#EFE5CE",
      surfaceSoft: "#F3E4CB",
      border: "#DFD3B9",
      text: "#2B2118",
      textSecondary: "#524336",
      textMuted: "#635243",
      primary: "#7A4921",
      primaryDeep: "#362112",
      primarySoft: "#F3E4CB",
      onPrimary: "#FFFDF9",
      accent: "#D49B4B",
      accentSoft: "#FAF0DC",
      onAccent: "#2B2118",
      success: "#167938",
      warning: "#A34806",
      danger: "#A82016",
      dangerSoft: "#FCECE8",
      focusRing: "#7A4921",
      scrim: "rgba(32, 24, 16, 0.48)",
    },
    dark: {
      background: "#17130F",
      surface: "#211B16",
      surfaceRaised: "#2B231D",
      surfaceSoft: "#35291E",
      border: "#42362C",
      text: "#EDE3D2",
      textSecondary: "#CBBCA6",
      textMuted: "#A69680",
      primary: "#E0A96D",
      primaryDeep: "#F5E0C6",
      primarySoft: "#35281D",
      onPrimary: "#211811",
      accent: "#E6BC77",
      accentSoft: "#382C1E",
      onAccent: "#211811",
      ...status.dark,
      focusRing: "#E8BA84",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    moduleColors: nativeModuleColors,
  },
  lavender: {
    id: "lavender",
    name: "Lavanta",
    description: "Hafif mor ve pembe; yumuşak ve sakin.",
    light: {
      background: "#F8F6FB",
      surface: "#FFFFFF",
      surfaceRaised: "#F0ECF6",
      surfaceSoft: "#EDE7F8",
      border: "#E0D9EA",
      text: "#241F2E",
      textSecondary: "#544E64",
      textMuted: "#665F76",
      primary: "#6A4DB6",
      primaryDeep: "#2A2140",
      primarySoft: "#EDE7F8",
      onPrimary: "#FFFFFF",
      accent: "#E592B2",
      accentSoft: "#FBE8EF",
      onAccent: "#2A2140",
      ...status.light,
      focusRing: "#6A4DB6",
      scrim: "rgba(28, 22, 38, 0.48)",
    },
    dark: {
      background: "#15121B",
      surface: "#1E1A26",
      surfaceRaised: "#282331",
      surfaceSoft: "#2D2540",
      border: "#3A3348",
      text: "#EEEAF5",
      textSecondary: "#CCC5D9",
      textMuted: "#A59DB3",
      primary: "#B8A2EF",
      primaryDeep: "#E2D9FA",
      primarySoft: "#2D2444",
      onPrimary: "#15121B",
      accent: "#F2A8C4",
      accentSoft: "#3B2430",
      onAccent: "#15121B",
      ...status.dark,
      focusRing: "#C9B8F4",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    moduleColors: nativeModuleColors,
  },
  volt: {
    id: "volt",
    name: "Volt",
    description: "Koyu karbon zemin üzerinde enerjik neon kireç vurgular; antrenman ve yüksek odak için.",
    light: {
      background: "#F7FAF6",
      surface: "#FFFFFF",
      surfaceRaised: "#EDF3EC",
      surfaceSoft: "#E3ECE2",
      border: "#D1DDD0",
      text: "#151B16",
      textSecondary: "#4B594D",
      textMuted: "#5C6C5E",
      primary: "#46720A",
      primaryDeep: "#243D02",
      primarySoft: "#EAF5DC",
      onPrimary: "#FFFFFF",
      accent: "#3F6B07",
      accentSoft: "#EFF8E6",
      onAccent: "#FFFFFF",
      success: "#16803D",
      warning: "#B45309",
      danger: "#B42318",
      dangerSoft: "#FEF2F0",
      focusRing: "#46720A",
      scrim: "rgba(16, 26, 17, 0.48)",
    },
    dark: {
      background: "#101311",
      surface: "#181C19",
      surfaceRaised: "#222723",
      surfaceSoft: "#2A322B",
      border: "#354037",
      text: "#F5F8F5",
      textSecondary: "#B8C2B9",
      textMuted: "#879388",
      primary: "#D4FF32",
      primaryDeep: "#E5FFA0",
      primarySoft: "#212D1B",
      onPrimary: "#101311",
      accent: "#9EFB52",
      accentSoft: "#1B2F18",
      onAccent: "#101311",
      success: "#4ADE80",
      warning: "#FBBF24",
      danger: "#F87171",
      dangerSoft: "#361D1D",
      focusRing: "#D4FF32",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  monoLight: {
    id: "monoLight",
    name: "Beyaz / Siyah",
    description: "Sade açık zemin ve siyah vurgular.",
    light: monoLightScheme,
    dark: monoLightScheme,
    moduleColors: {
      light: monoModuleColors.light,
      dark: monoModuleColors.light,
    },
  },
  monoDark: {
    id: "monoDark",
    name: "Siyah / Beyaz",
    description: "Sade koyu zemin ve beyaz vurgular.",
    light: monoDarkScheme,
    dark: monoDarkScheme,
    moduleColors: {
      light: monoModuleColors.dark,
      dark: monoModuleColors.dark,
    },
  },
  contrast: {
    id: "contrast",
    name: "Yüksek kontrast",
    description: "En net okunurluk; görme zorluğu ve parlak ortam için.",
    light: {
      background: "#FFFFFF",
      surface: "#FFFFFF",
      surfaceRaised: "#F0F0F0",
      surfaceSoft: "#EEF3FC",
      border: "#5E5E5E",
      text: "#000000",
      textSecondary: "#1C1C1C",
      textMuted: "#333333",
      primary: "#003E9E",
      primaryDeep: "#000000",
      primarySoft: "#E5EDFB",
      onPrimary: "#FFFFFF",
      accent: "#FFB347",
      accentSoft: "#FFF3E0",
      onAccent: "#000000",
      success: "#0B6B2C",
      warning: "#8A3B00",
      danger: "#A1120A",
      dangerSoft: "#FDECEA",
      focusRing: "#003E9E",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    dark: {
      background: "#0A0A0A",
      surface: "#121212",
      surfaceRaised: "#1E1E1E",
      surfaceSoft: "#16253A",
      border: "#A6A6A6",
      text: "#FFFFFF",
      textSecondary: "#EDEDED",
      textMuted: "#D0D0D0",
      primary: "#8EC5FF",
      primaryDeep: "#FFFFFF",
      primarySoft: "#10243F",
      onPrimary: "#000000",
      accent: "#FFC266",
      accentSoft: "#3A2A10",
      onAccent: "#000000",
      success: "#7EE2A0",
      warning: "#FFC266",
      danger: "#FF9A90",
      dangerSoft: "#3A1714",
      focusRing: "#8EC5FF",
      scrim: "rgba(0, 0, 0, 0.7)",
    },
    moduleColors: nativeModuleColors,
  },
};

export const THEME_IDS = Object.keys(nativeThemes) as ThemeId[];

/** 4dp ızgara. */
export const nativeSpacing = { xxs: 2, xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40 } as const;

export const nativeRadius = { sm: 12, md: 18, lg: 24, xl: 30, full: 999 } as const;

/**
 * Tip ölçeği (sp). En küçük gövde metni 12sp; 12sp altı yalnızca dekoratif/sayısal rozetlerde,
 * `maxFontSizeMultiplier` ile birlikte kullanılabilir.
 */
export const nativeTypography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: "800" },
  title: { fontSize: 24, lineHeight: 30, fontWeight: "800" },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: "600" },
  label: { fontSize: 13, lineHeight: 18, fontWeight: "600" },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "500" },
} as const;

export const touchTarget = { min: 48, gap: 8 } as const;

/** Süreler (ms). Sistem "animasyonları azalt" ayarında hareket devre dışı bırakılır. */
export const motion = { fast: 120, standard: 220, emphasized: 320 } as const;

/** WCAG göreli parlaklık (yalnızca #RRGGBB). */
export function relativeLuminance(hex: string): number {
  const digits = /^#([0-9a-f]{6})$/i.exec(hex)?.[1];
  if (!digits) throw new Error(`Desteklenmeyen renk: ${hex}`);
  const linear = (offset: number): number => {
    const value = parseInt(digits.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(0) + 0.7152 * linear(2) + 0.0722 * linear(4);
}

/** WCAG kontrast oranı (1–21). */
export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
