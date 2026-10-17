import { contrastRatio, nativeColors, type NativeColorScheme } from "@personalhub/ui-tokens/native";

type Pair = [keyof NativeColorScheme, keyof NativeColorScheme];

// WCAG 2.2 AA: normal metin >= 4.5:1. Yeni metin/yüzey çifti eklerken bu listeye ekleyin.
const textPairs: Pair[] = [
  ["text", "background"],
  ["text", "surface"],
  ["text", "surfaceRaised"],
  ["textSecondary", "background"],
  ["textSecondary", "surface"],
  ["textMuted", "background"],
  ["textMuted", "surface"],
  ["textMuted", "surfaceRaised"],
  ["textSecondary", "surfaceRaised"],
  ["text", "primarySoft"],
  ["textMuted", "primarySoft"],
  ["onPrimary", "primary"],
  ["onPrimary", "primaryDeep"],
  ["primaryDeep", "primarySoft"],
  ["primary", "surface"],
  ["danger", "surface"],
  ["danger", "dangerSoft"],
  ["warning", "surface"],
  ["success", "surface"],
];

// Bugün ekranındaki odak kartı açık temada koyu zemin kullanır; koyu tema karşılığı S1-6'da tasarlanacak.
const lightOnlyPairs: Pair[] = [
  ["accentSoft", "primaryDeep"],
  ["primaryDeep", "accent"],
  // "Geri al" bildirimi (UndoToast).
  ["accent", "primaryDeep"],
];

describe.each(Object.entries(nativeColors))("%s tema kontrastı", (_scheme, palette) => {
  it.each(textPairs)("%s / %s en az 4.5:1", (foreground, background) => {
    expect(contrastRatio(palette[foreground], palette[background])).toBeGreaterThanOrEqual(4.5);
  });

  it("odak halkası yüzeyden en az 3:1 ayrışır", () => {
    expect(contrastRatio(palette.focusRing, palette.surface)).toBeGreaterThanOrEqual(3);
  });
});

describe("açık tema odak kartı", () => {
  it.each(lightOnlyPairs)("%s / %s en az 4.5:1", (foreground, background) => {
    expect(contrastRatio(nativeColors.light[foreground], nativeColors.light[background])).toBeGreaterThanOrEqual(4.5);
  });
});
