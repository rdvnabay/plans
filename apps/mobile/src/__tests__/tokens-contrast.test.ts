import { contrastRatio, nativeThemes, type NativeColorScheme } from "@personalhub/ui-tokens/native";

type Pair = [keyof NativeColorScheme, keyof NativeColorScheme];

// WCAG 2.2 AA: normal metin >= 4.5:1. Yeni metin/yüzey çifti eklerken bu listeye ekleyin.
const textPairs: Pair[] = [
  ["text", "background"],
  ["text", "surface"],
  ["text", "surfaceRaised"],
  ["text", "surfaceSoft"],
  ["textSecondary", "background"],
  ["textSecondary", "surface"],
  ["textMuted", "background"],
  ["textMuted", "surface"],
  ["textMuted", "surfaceRaised"],
  ["textSecondary", "surfaceRaised"],
  ["text", "primarySoft"],
  ["textMuted", "primarySoft"],
  ["text", "accentSoft"],
  ["text", "successSoft"],
  ["text", "warningSoft"],
  ["text", "infoSoft"],
  ["text", "dangerSoft"],
  ["onPrimary", "primary"],
  ["onPrimary", "primaryDeep"],
  ["primaryDeep", "primarySoft"],
  ["primary", "primarySoft"],
  // Bağlantılar ve okuma hedefinde "minimum tamam" durum metni kart yüzeyinde primaryDeep kullanır.
  ["primaryDeep", "surface"],
  ["primary", "surface"],
  ["primary", "background"],
  ["accentText", "surface"],
  ["accentText", "background"],
  ["accentText", "surfaceRaised"],
  ["accentText", "accentSoft"],
  ["danger", "surface"],
  ["danger", "dangerSoft"],
  ["warning", "surface"],
  ["warning", "warningSoft"],
  ["success", "surface"],
  ["success", "successSoft"],
  ["info", "surface"],
  ["info", "infoSoft"],
  // Koyu özet kartları (Spor, İslami gelişim, odak kartı) ve "Geri al" bildirimi primaryDeep zemin kullanır.
  ["accentSoft", "primaryDeep"],
  ["onAccent", "accent"],
];

// Tüm temalar × açık/koyu: kullanıcı hangi temayı seçerse seçsin metinler okunur kalır.
const schemes = Object.values(nativeThemes).flatMap(theme => [
  [`${theme.name} açık`, theme.light, theme.moduleColors.light] as const,
  [`${theme.name} koyu`, theme.dark, theme.moduleColors.dark] as const,
]);

describe.each(schemes)("%s tema kontrastı", (_name, palette, modulePalette) => {
  it.each(textPairs)("%s / %s en az 4.5:1", (foreground, background) => {
    expect(contrastRatio(palette[foreground], palette[background])).toBeGreaterThanOrEqual(4.5);
  });

  it("odak halkası yüzeyden en az 3:1 ayrışır", () => {
    expect(contrastRatio(palette.focusRing, palette.surface)).toBeGreaterThanOrEqual(3);
  });

  it("alan renkleri kendi zemininde ve kartlarda en az 4.5:1 ayrışır", () => {
    for (const pair of Object.values(modulePalette)) {
      expect(contrastRatio(pair.color, pair.tint)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(pair.color, palette.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(pair.color, palette.background)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
