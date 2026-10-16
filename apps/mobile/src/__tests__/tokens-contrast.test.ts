import { contrastRatio, nativeColors, type NativeColorScheme } from "@personalhub/ui-tokens/native";

// WCAG 2.2 AA: normal metin >= 4.5:1. Yeni metin/yüzey çifti eklerken bu listeye ekleyin.
const textPairs: [keyof NativeColorScheme, keyof NativeColorScheme][] = [
  ["text", "background"],
  ["text", "surface"],
  ["text", "surfaceRaised"],
  ["textSecondary", "background"],
  ["textSecondary", "surface"],
  ["textMuted", "background"],
  ["textMuted", "surface"],
  ["onPrimary", "primary"],
  ["primaryDeep", "primarySoft"],
  ["primary", "surface"],
  ["danger", "surface"],
  ["danger", "dangerSoft"],
  ["warning", "surface"],
];

describe.each(Object.entries(nativeColors))("%s tema kontrastı", (_scheme, palette) => {
  it.each(textPairs)("%s / %s en az 4.5:1", (foreground, background) => {
    expect(contrastRatio(palette[foreground], palette[background])).toBeGreaterThanOrEqual(4.5);
  });

  it("odak halkası yüzeyden en az 3:1 ayrışır", () => {
    expect(contrastRatio(palette.focusRing, palette.surface)).toBeGreaterThanOrEqual(3);
  });
});
