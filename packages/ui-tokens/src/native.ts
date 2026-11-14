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
  /** Birincil dolgu (`primary`) üzerindeki rozet ve kapsül katmanı (`onPrimary` metniyle uyumlu). */
  onPrimaryOverlay: string;
  accent: string;
  accentSoft: string;
  /** Kart/yüzey ve `accentSoft` zeminleri üzerinde WCAG AA (>= 4.5:1) sağlayan vurgu ön plan rengi. */
  accentText: string;
  /** Vurgu (accent) dolgusu üzerindeki metin/ikon. */
  onAccent: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  info: string;
  infoSoft: string;
  danger: string;
  dangerSoft: string;
  focusRing: string;
  scrim: string;
};

/** Varsayılan tema (Kobalt) açık ve koyu paletleri. */
export const nativeColors: { light: NativeColorScheme; dark: NativeColorScheme } = {
  light: {
    background: "#F3F6FB",
    surface: "#FFFFFF",
    surfaceRaised: "#E9EFF8",
    surfaceSoft: "#E4EDFC",
    border: "#CFD9E8",
    text: "#0F172A",
    textSecondary: "#3E4C63",
    textMuted: "#516079",
    primary: "#1D4ED8",
    primaryDeep: "#172554",
    primarySoft: "#E2ECFF",
    onPrimary: "#FFFFFF",
    onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
    accent: "#F59E0B",
    accentSoft: "#FEF3D6",
    accentText: "#925204",
    onAccent: "#1F1400",
    success: "#116B34",
    successSoft: "#E5F5EC",
    warning: "#9A4704",
    warningSoft: "#FEF1DA",
    info: "#0E5A9E",
    infoSoft: "#E6F2FE",
    danger: "#B42318",
    dangerSoft: "#FDECEB",
    focusRing: "#1D4ED8",
    scrim: "rgba(15, 23, 42, 0.48)",
  },
  dark: {
    background: "#0D1117",
    surface: "#161B22",
    surfaceRaised: "#21262D",
    surfaceSoft: "#1B2536",
    border: "#30363D",
    text: "#F0F6FC",
    textSecondary: "#C5D1DE",
    textMuted: "#919EAB",
    primary: "#60A5FA",
    primaryDeep: "#DBEAFE",
    primarySoft: "#182942",
    onPrimary: "#0A1220",
    onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
    accent: "#FBBF24",
    accentSoft: "#33260F",
    accentText: "#FCD34D",
    onAccent: "#1F1400",
    success: "#4ADE80",
    successSoft: "#142E22",
    warning: "#FBBF24",
    warningSoft: "#302310",
    info: "#60A5FA",
    infoSoft: "#162840",
    danger: "#FF857D",
    dangerSoft: "#35191A",
    focusRing: "#93C5FD",
    scrim: "rgba(0, 0, 0, 0.65)",
  },
};

/** Alışkanlık/alan renk çiftleri. Koyu modda zemin derinleşir, ikon rengi açılır. */
export type NativeModuleColorKey = "exams" | "courses" | "library" | "language" | "sports" | "islam" | "budget";

export type NativeModuleColorPair = { color: string; tint: string };

export const nativeModuleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>> = {
  light: {
    exams: { color: "#523EA6", tint: "#EFEBF9" },
    courses: { color: "#1A5685", tint: "#E7F2FA" },
    library: { color: "#1F5D82", tint: "#E6F3F8" },
    language: { color: "#743C94", tint: "#F3EBF8" },
    sports: { color: "#116935", tint: "#E5F4EB" },
    islam: { color: "#804F0C", tint: "#FAF0DF" },
    budget: { color: "#1B6357", tint: "#E5F3F0" },
  },
  dark: {
    exams: { color: "#CFC4FA", tint: "#2E2556" },
    courses: { color: "#AAD6F8", tint: "#18364F" },
    library: { color: "#9CD9F2", tint: "#16384B" },
    language: { color: "#E2BEF6", tint: "#3E2152" },
    sports: { color: "#9CE8BA", tint: "#163A26" },
    islam: { color: "#F7CE86", tint: "#3E2C12" },
    budget: { color: "#9BE5D6", tint: "#143832" },
  },
};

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

const highContrastModuleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>> = {
  light: {
    exams: { color: "#3B248F", tint: "#EDE8FA" },
    courses: { color: "#003E8A", tint: "#E4EFFB" },
    library: { color: "#0B4F71", tint: "#E3F2F8" },
    language: { color: "#5D1B82", tint: "#F2E5F9" },
    sports: { color: "#085725", tint: "#E2F4E8" },
    islam: { color: "#6E3A00", tint: "#FAEDD7" },
    budget: { color: "#0A4F44", tint: "#E1F2EE" },
  },
  dark: {
    exams: { color: "#DED4FF", tint: "#261B52" },
    courses: { color: "#B8E0FF", tint: "#102D4B" },
    library: { color: "#B0E6FA", tint: "#0F3145" },
    language: { color: "#ECCBFF", tint: "#37174F" },
    sports: { color: "#A9F5C4", tint: "#103320" },
    islam: { color: "#FFD999", tint: "#38240A" },
    budget: { color: "#A6F2E2", tint: "#0E322C" },
  },
};

/**
 * Uygulama temaları. Her temanın açık ve koyu sürümü vardır; koyu sürümlerde saf siyah yerine koyu yüzeyler,
 * dengeli vurgular kullanılır ve katman açıklıkla ayrılır. Tüm metin/yüzey çiftleri
 * apps/mobile kontrast testinde WCAG 2.2 AA'ya göre doğrulanır.
 */
export type ThemeId =
  | "cobalt"
  | "emerald"
  | "coral"
  | "teal"
  | "indigo"
  | "clay"
  | "parchment"
  | "lavender"
  | "volt"
  | "monochrome"
  | "contrast";

export type NativeTheme = {
  id: ThemeId;
  name: string;
  description: string;
  light: NativeColorScheme;
  dark: NativeColorScheme;
  moduleColors: Record<"light" | "dark", Record<NativeModuleColorKey, NativeModuleColorPair>>;
};

const statusLight = {
  success: "#116B34",
  successSoft: "#E5F5EC",
  warning: "#9A4704",
  warningSoft: "#FEF1DA",
  info: "#0E5A9E",
  infoSoft: "#E6F2FE",
  danger: "#B42318",
  dangerSoft: "#FDECEB",
} as const;

const statusDark = {
  success: "#4ADE80",
  successSoft: "#142E22",
  warning: "#FBBF24",
  warningSoft: "#302310",
  info: "#60A5FA",
  infoSoft: "#162840",
  danger: "#FF857D",
  dangerSoft: "#35191A",
} as const;

export const nativeThemes: Record<ThemeId, NativeTheme> = {
  cobalt: {
    id: "cobalt",
    name: "Kobalt",
    description: "Canlı kobalt mavi ve net yüzeyler; günlük plan ve odak akışı için dengeli.",
    ...nativeColors,
    moduleColors: nativeModuleColors,
  },
  emerald: {
    id: "emerald",
    name: "Zümrüt",
    description: "Canlı zümrüt yeşili ve yumuşak grafit yüzeyler; motivasyon ve süreklilik için.",
    light: {
      background: "#F3F9F6",
      surface: "#FFFFFF",
      surfaceRaised: "#E7F2EC",
      surfaceSoft: "#DFF1E8",
      border: "#C7DFD3",
      text: "#0F241C",
      textSecondary: "#385247",
      textMuted: "#4B675B",
      primary: "#046C4E",
      primaryDeep: "#064030",
      primarySoft: "#D9F3E7",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#F59E0B",
      accentSoft: "#FEF3D6",
      accentText: "#925204",
      onAccent: "#1F1400",
      ...statusLight,
      focusRing: "#046C4E",
      scrim: "rgba(10, 26, 20, 0.48)",
    },
    dark: {
      background: "#0E1512",
      surface: "#161F1B",
      surfaceRaised: "#202C26",
      surfaceSoft: "#192C23",
      border: "#2C3E35",
      text: "#ECF5F0",
      textSecondary: "#BDD1C7",
      textMuted: "#8CA598",
      primary: "#1ED760",
      primaryDeep: "#CCFBE0",
      primarySoft: "#153324",
      onPrimary: "#06190F",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#FBBF24",
      accentSoft: "#33260F",
      accentText: "#FCD34D",
      onAccent: "#1F1400",
      ...statusDark,
      success: "#34D399",
      focusRing: "#4ADE80",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  coral: {
    id: "coral",
    name: "Mercan",
    description: "Enerjik mercan ve sıcak gül vurguları; hareket ve günlük tempo için.",
    light: {
      background: "#FCF5F6",
      surface: "#FFFFFF",
      surfaceRaised: "#F7EAEC",
      surfaceSoft: "#FBE5E9",
      border: "#EAD1D6",
      text: "#271419",
      textSecondary: "#5A3E45",
      textMuted: "#6F5058",
      primary: "#C21E48",
      primaryDeep: "#520A1E",
      primarySoft: "#FDE6EC",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#F59E0B",
      accentSoft: "#FEF3D6",
      accentText: "#925204",
      onAccent: "#1F1400",
      ...statusLight,
      focusRing: "#C21E48",
      scrim: "rgba(34, 15, 21, 0.48)",
    },
    dark: {
      background: "#161114",
      surface: "#1F181C",
      surfaceRaised: "#2A2126",
      surfaceSoft: "#351D26",
      border: "#44323B",
      text: "#FAF1F4",
      textSecondary: "#D9C3CA",
      textMuted: "#AE959E",
      primary: "#FF6E88",
      primaryDeep: "#FFE0E7",
      primarySoft: "#391B26",
      onPrimary: "#1D0910",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#FBBF6B",
      accentSoft: "#362712",
      accentText: "#FDD08E",
      onAccent: "#1F1400",
      ...statusDark,
      focusRing: "#FF8DA2",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  teal: {
    id: "teal",
    name: "Turkuaz",
    description: "Ferah okyanus turkuazı; uzun süreli planlama ve berrak zihin için.",
    light: {
      background: "#F2F9FA",
      surface: "#FFFFFF",
      surfaceRaised: "#E4F1F4",
      surfaceSoft: "#DCF1F5",
      border: "#C5DEE4",
      text: "#0E2228",
      textSecondary: "#375159",
      textMuted: "#4A666E",
      primary: "#0E7490",
      primaryDeep: "#093B4B",
      primarySoft: "#DBF3F8",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#2DD4BF",
      accentSoft: "#DDFBF5",
      accentText: "#0D685E",
      onAccent: "#052420",
      ...statusLight,
      focusRing: "#0E7490",
      scrim: "rgba(10, 27, 32, 0.48)",
    },
    dark: {
      background: "#0C1618",
      surface: "#132023",
      surfaceRaised: "#1C2E32",
      surfaceSoft: "#152D33",
      border: "#2A4147",
      text: "#ECF6F8",
      textSecondary: "#BCD2D7",
      textMuted: "#8CA8AF",
      primary: "#22D3EE",
      primaryDeep: "#CFFAFE",
      primarySoft: "#143038",
      onPrimary: "#061C22",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#5EEAD4",
      accentSoft: "#13322E",
      accentText: "#5EEAD4",
      onAccent: "#06211E",
      ...statusDark,
      focusRing: "#67E8F9",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  indigo: {
    id: "indigo",
    name: "İndigo",
    description: "Modern çivit moru ve derin gece tonları; yoğun odak ve akşam çalışmaları için.",
    light: {
      background: "#F4F5FB",
      surface: "#FFFFFF",
      surfaceRaised: "#EAEBF7",
      surfaceSoft: "#E6E8FC",
      border: "#D2D4EA",
      text: "#17182E",
      textSecondary: "#434668",
      textMuted: "#56597D",
      primary: "#4338CA",
      primaryDeep: "#1E1B4B",
      primarySoft: "#E6E7FD",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#C084FC",
      accentSoft: "#F3E8FF",
      accentText: "#6B21A8",
      onAccent: "#1F0933",
      ...statusLight,
      focusRing: "#4338CA",
      scrim: "rgba(20, 21, 46, 0.48)",
    },
    dark: {
      background: "#0F101A",
      surface: "#171928",
      surfaceRaised: "#22253A",
      surfaceSoft: "#222548",
      border: "#343856",
      text: "#EEF0FA",
      textSecondary: "#C3C7E0",
      textMuted: "#9297B8",
      primary: "#818CF8",
      primaryDeep: "#E0E7FF",
      primarySoft: "#21254A",
      onPrimary: "#0B0D1F",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#D8B4FE",
      accentSoft: "#2E2044",
      accentText: "#D8B4FE",
      onAccent: "#1B0C2E",
      ...statusDark,
      focusRing: "#A5B4FC",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  clay: {
    id: "clay",
    name: "Kil",
    description: "Sıcak toprak tonları; yumuşak ve doğal görünüm.",
    light: {
      background: "#F8F6F2",
      surface: "#FFFFFF",
      surfaceRaised: "#F3F0EC",
      surfaceSoft: "#FBEAE4",
      border: "#E5DDD6",
      text: "#28242B",
      textSecondary: "#5E5760",
      textMuted: "#6E6770",
      primary: "#A93B28",
      primaryDeep: "#2B2630",
      primarySoft: "#FBEAE4",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#E99A53",
      accentSoft: "#FFF0DE",
      accentText: "#944A0B",
      onAccent: "#2B2630",
      ...statusLight,
      focusRing: "#A93B28",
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
      textMuted: "#ACA29D",
      primary: "#FF8B72",
      primaryDeep: "#FFD1BE",
      primarySoft: "#3A292C",
      onPrimary: "#2B2227",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#FFC16E",
      accentSoft: "#403324",
      accentText: "#FFC16E",
      onAccent: "#2B2227",
      ...statusDark,
      focusRing: "#FFB39F",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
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
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#D49B4B",
      accentSoft: "#FAF0DC",
      accentText: "#854909",
      onAccent: "#2B2118",
      success: "#126E32",
      successSoft: "#E6F2E4",
      warning: "#994505",
      warningSoft: "#FAEAD2",
      info: "#12578F",
      infoSoft: "#E6EFF6",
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
      textMuted: "#A89882",
      primary: "#E0A96D",
      primaryDeep: "#F5E0C6",
      primarySoft: "#35281D",
      onPrimary: "#211811",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#E6BC77",
      accentSoft: "#382C1E",
      accentText: "#E6BC77",
      onAccent: "#211811",
      ...statusDark,
      focusRing: "#E8BA84",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    moduleColors: nativeModuleColors,
  },
  lavender: {
    id: "lavender",
    name: "Lavanta",
    description: "Hafif mor ve gül tonları; yumuşak ve sakin.",
    light: {
      background: "#F8F6FB",
      surface: "#FFFFFF",
      surfaceRaised: "#F0ECF6",
      surfaceSoft: "#EDE7F8",
      border: "#DED7EA",
      text: "#241F2E",
      textSecondary: "#544E64",
      textMuted: "#665F76",
      primary: "#6A4DB6",
      primaryDeep: "#2A2140",
      primarySoft: "#EDE7F8",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#E592B2",
      accentSoft: "#FBE8EF",
      accentText: "#9E2457",
      onAccent: "#2A2140",
      ...statusLight,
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
      textMuted: "#A8A0B6",
      primary: "#B8A2EF",
      primaryDeep: "#E2D9FA",
      primarySoft: "#2D2444",
      onPrimary: "#15121B",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#F2A8C4",
      accentSoft: "#3B2430",
      accentText: "#F2A8C4",
      onAccent: "#15121B",
      ...statusDark,
      focusRing: "#C9B8F4",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    moduleColors: nativeModuleColors,
  },
  volt: {
    id: "volt",
    name: "Volt",
    description: "Karbon zemin üzerinde enerjik neon kireç vurgular; antrenman ve yüksek odak için.",
    light: {
      background: "#F7FAF6",
      surface: "#FFFFFF",
      surfaceRaised: "#EDF3EC",
      surfaceSoft: "#E3ECE2",
      border: "#CEE0CD",
      text: "#151B16",
      textSecondary: "#4B594D",
      textMuted: "#5C6C5E",
      primary: "#436E08",
      primaryDeep: "#243D02",
      primarySoft: "#EAF5DC",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#9BE53B",
      accentSoft: "#EEF8E1",
      accentText: "#3F6B07",
      onAccent: "#142202",
      ...statusLight,
      focusRing: "#436E08",
      scrim: "rgba(16, 26, 17, 0.48)",
    },
    dark: {
      background: "#101311",
      surface: "#181C19",
      surfaceRaised: "#222723",
      surfaceSoft: "#2A322B",
      border: "#354037",
      text: "#F5F8F5",
      textSecondary: "#BFC9C0",
      textMuted: "#98A499",
      primary: "#D4FF32",
      primaryDeep: "#E5FFA0",
      primarySoft: "#212D1B",
      onPrimary: "#101311",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#9EFB52",
      accentSoft: "#1B2F18",
      accentText: "#9EFB52",
      onAccent: "#101311",
      ...statusDark,
      focusRing: "#D4FF32",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: nativeModuleColors,
  },
  monochrome: {
    id: "monochrome",
    name: "Monokrom",
    description: "Saf nötr siyah-beyaz dengesi; dikkat dağıtmayan minimalist görünüm.",
    light: {
      background: "#F6F6F7",
      surface: "#FFFFFF",
      surfaceRaised: "#EDEDEF",
      surfaceSoft: "#E7E7EA",
      border: "#D5D5D9",
      text: "#111113",
      textSecondary: "#3F3F46",
      textMuted: "#595962",
      primary: "#18181B",
      primaryDeep: "#09090B",
      primarySoft: "#EAEAEF",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#A1A1AA",
      accentSoft: "#F0F0F3",
      accentText: "#52525B",
      onAccent: "#111113",
      ...statusLight,
      focusRing: "#18181B",
      scrim: "rgba(0, 0, 0, 0.5)",
    },
    dark: {
      background: "#101012",
      surface: "#18181B",
      surfaceRaised: "#232327",
      surfaceSoft: "#2A2A2F",
      border: "#3A3A40",
      text: "#F4F4F5",
      textSecondary: "#CDCDD3",
      textMuted: "#A1A1AA",
      primary: "#F0F0F2",
      primaryDeep: "#FFFFFF",
      primarySoft: "#27272C",
      onPrimary: "#111113",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#D4D4D8",
      accentSoft: "#2E2E33",
      accentText: "#E4E4E7",
      onAccent: "#111113",
      ...statusDark,
      focusRing: "#F0F0F2",
      scrim: "rgba(0, 0, 0, 0.65)",
    },
    moduleColors: monoModuleColors,
  },
  contrast: {
    id: "contrast",
    name: "Yüksek kontrast",
    description: "En net okunurluk; görme zorluğu ve parlak ortam için.",
    light: {
      background: "#FFFFFF",
      surface: "#FFFFFF",
      surfaceRaised: "#EFEFEF",
      surfaceSoft: "#EBF1FC",
      border: "#5E5E5E",
      text: "#000000",
      textSecondary: "#1A1A1A",
      textMuted: "#333333",
      primary: "#003B96",
      primaryDeep: "#000000",
      primarySoft: "#E3ECFB",
      onPrimary: "#FFFFFF",
      onPrimaryOverlay: "rgba(0, 0, 0, 0.18)",
      accent: "#FFB347",
      accentSoft: "#FFF1DA",
      accentText: "#7C3B00",
      onAccent: "#000000",
      success: "#0B662A",
      successSoft: "#E2F4E8",
      warning: "#853800",
      warningSoft: "#FDECD6",
      info: "#004B96",
      infoSoft: "#E3EEFB",
      danger: "#9E1008",
      dangerSoft: "#FDEAE8",
      focusRing: "#003B96",
      scrim: "rgba(0, 0, 0, 0.6)",
    },
    dark: {
      background: "#0B0B0D",
      surface: "#141417",
      surfaceRaised: "#1F1F24",
      surfaceSoft: "#16263D",
      border: "#A6A6AE",
      text: "#FFFFFF",
      textSecondary: "#EDEDEF",
      textMuted: "#D2D2D8",
      primary: "#8EC5FF",
      primaryDeep: "#FFFFFF",
      primarySoft: "#10243F",
      onPrimary: "#000000",
      onPrimaryOverlay: "rgba(255, 255, 255, 0.22)",
      accent: "#FFC266",
      accentSoft: "#3A2A10",
      accentText: "#FFC266",
      onAccent: "#000000",
      success: "#7EE2A0",
      successSoft: "#0E2E1A",
      warning: "#FFC266",
      warningSoft: "#36250B",
      info: "#8EC5FF",
      infoSoft: "#102742",
      danger: "#FF9A90",
      dangerSoft: "#3A1714",
      focusRing: "#8EC5FF",
      scrim: "rgba(0, 0, 0, 0.7)",
    },
    moduleColors: highContrastModuleColors,
  },
};

export const THEME_IDS = Object.keys(nativeThemes) as ThemeId[];

/** 4dp ızgara. */
export const nativeSpacing = { xxs: 2, xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 40 } as const;

export const nativeRadius = { xxs: 4, xs: 8, sm: 12, md: 18, lg: 24, xl: 30, full: 999 } as const;

/** Paketli Plus Jakarta Sans statik yazı tipi aileleri (`apps/mobile` tarafından yüklenir). */
export const nativeFontFamilies = {
  regular: "PlusJakartaSans-Regular",
  medium: "PlusJakartaSans-Medium",
  semiBold: "PlusJakartaSans-SemiBold",
  bold: "PlusJakartaSans-Bold",
  extraBold: "PlusJakartaSans-ExtraBold",
} as const;

/**
 * Sabit 11 rollü tip ölçeği (sp). En küçük metin 12sp; her rol yazı tipi, boyut ve satır yüksekliğini kilitler.
 */
export const nativeTypography = {
  timer: { fontFamily: nativeFontFamilies.extraBold, fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  display: { fontFamily: nativeFontFamilies.extraBold, fontSize: 32, lineHeight: 38, letterSpacing: -0.5 },
  title: { fontFamily: nativeFontFamilies.extraBold, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  titleSm: { fontFamily: nativeFontFamilies.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  heading: { fontFamily: nativeFontFamilies.bold, fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  subheading: { fontFamily: nativeFontFamilies.semiBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: nativeFontFamilies.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: nativeFontFamilies.semiBold, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: nativeFontFamilies.semiBold, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: nativeFontFamilies.medium, fontSize: 12, lineHeight: 16 },
  captionStrong: { fontFamily: nativeFontFamilies.bold, fontSize: 12, lineHeight: 16 },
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
