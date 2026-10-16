/**
 * React Native tasarım token'ları (sayısal değerler, dp/sp).
 *
 * Web token'ları (`./index.ts`) CSS string'i döndürür; mobil istemci bu dosyayı kullanır.
 * Kurallar: docs/mobile/06-ui-ux-tasarim-kurallari.md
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
    textMuted: "#7B747D",
    primary: "#C34B35",
    primaryDeep: "#2B2630",
    primarySoft: "#FBEAE4",
    onPrimary: "#FFFFFF",
    accent: "#E99A53",
    accentSoft: "#FFF0DE",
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
    success: "#5CC98A",
    warning: "#F2B266",
    danger: "#FF8A80",
    dangerSoft: "#3A1F1C",
    focusRing: "#FFB39F",
    scrim: "rgba(0, 0, 0, 0.6)",
  },
};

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
