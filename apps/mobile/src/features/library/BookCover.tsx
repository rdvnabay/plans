import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

/** Kapak zemini için aktif temanın token renkleri; aynı kitap her zaman aynı sıradaki rengi alır. */
function palettes() {
  const colors = mobileTheme.colors;
  return [
    { background: colors.primary, text: colors.onPrimary },
    { background: colors.primaryDeep, text: colors.accentSoft },
    { background: colors.accent, text: colors.onAccent },
    { background: colors.accentSoft, text: colors.primaryDeep },
    { background: colors.primarySoft, text: colors.primaryDeep },
  ] as const;
}

function hash(text: string): number {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(value);
}

const sizes = {
  sm: { width: 44, height: 64, title: 9, radius: 6 },
  md: { width: 72, height: 106, title: 12, radius: 8 },
  lg: { width: 96, height: 142, title: 14, radius: 10 },
} as const;

type BookCoverProps = { title: string; author?: string; size?: keyof typeof sizes };

/**
 * Tipografik kapak: kapak görseli olmadığında kitabın adı ve sırtı ile tanınabilir bir kapak çizer.
 * Dış servise istek atmaz; dekoratiftir, ekran okuyucudan gizlenir (başlık yanında zaten yazar).
 */
export function BookCover({ title, author, size = "md" }: BookCoverProps) {
  const options = palettes();
  const palette = options[hash(title) % options.length]!;
  const dimension = sizes[size];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.cover,
        {
          width: dimension.width,
          height: dimension.height,
          borderRadius: dimension.radius,
          backgroundColor: palette.background,
        },
      ]}
    >
      <View style={[styles.spine, { backgroundColor: palette.text }]} />
      <Text
        numberOfLines={size === "sm" ? 3 : 4}
        // Kapak süsü: 12sp altı metin yalnız dekoratif öğede ve ölçek sınırıyla kullanılır.
        maxFontSizeMultiplier={1.2}
        style={[styles.title, { color: palette.text, fontSize: dimension.title, lineHeight: dimension.title * 1.2 }]}
      >
        {title}
      </Text>
      {author && size !== "sm" ? (
        <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.author, { color: palette.text }]}>
          {author}
        </Text>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  cover: {
    justifyContent: "space-between",
    overflow: "hidden",
    paddingVertical: 8,
    paddingLeft: 10,
    paddingRight: 6,
    ...mobileTheme.shadow.card,
  },
  spine: { position: "absolute", left: 3, top: 0, bottom: 0, width: 2, opacity: 0.35 },
  title: { fontWeight: "800" },
  author: { fontSize: 9, lineHeight: 11, fontWeight: "600", opacity: 0.85 },
}));
