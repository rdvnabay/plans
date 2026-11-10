import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { nativeThemes, THEME_IDS, type NativeColorScheme } from "@personalhub/ui-tokens/native";
import { SegmentedControl } from "@/components/ui/Chip";
import { useThemePreferences, type ThemeMode } from "@/state/ThemePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const modes = [
  { value: "system", label: "Sistem" },
  { value: "light", label: "Açık" },
  { value: "dark", label: "Koyu" },
] as const satisfies readonly { value: ThemeMode; label: string }[];

/**
 * Görünüm: mod (Sistem/Açık/Koyu) ve renk teması.
 * Temalar 2 sütunlu kompakt bir ızgarada sunulur; seçim anında uygulanır ve cihazda saklanır.
 */
export function ThemePicker() {
  const { themeId, mode, resolvedMode, setThemeId, setMode } = useThemePreferences();

  return (
    <View style={styles.container}>
      <SegmentedControl options={modes} value={mode} onChange={setMode} />
      {themeId === "monoLight" || themeId === "monoDark" ? (
        <Text style={styles.hint}>
          Bu tema kendi sabit {themeId === "monoDark" ? "koyu" : "açık"} görünümünü kullanır.
        </Text>
      ) : mode === "system" ? (
        <Text style={styles.hint}>
          Telefonun açık/koyu ayarını izler; şu an {resolvedMode === "dark" ? "koyu" : "açık"}.
        </Text>
      ) : null}

      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Renk teması">
        {THEME_IDS.map(id => {
          const theme = nativeThemes[id];
          const selected = id === themeId;
          const isContrast = id === "contrast";

          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${theme.name}: ${theme.description}`}
              onPress={() => setThemeId(id)}
              style={({ pressed }) => [
                styles.option,
                isContrast && styles.optionWide,
                selected && styles.optionSelected,
                pressed && styles.pressed,
              ]}
            >
              {isContrast ? (
                <View style={styles.wideRow}>
                  <View style={styles.wideCopy}>
                    <Text style={styles.name}>{theme.name}</Text>
                    <Text numberOfLines={1} style={styles.description}>
                      {theme.description}
                    </Text>
                  </View>
                  <View style={styles.wideRight}>
                    <ColorSwatches colors={theme[resolvedMode]} />
                    {selected ? (
                      <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.primary} />
                    ) : null}
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.optionTop}>
                    <ColorSwatches colors={theme[resolvedMode]} />
                    {selected ? (
                      <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.primary} />
                    ) : null}
                  </View>
                  <Text numberOfLines={1} style={styles.name}>
                    {theme.name}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ColorSwatches({ colors }: { colors: NativeColorScheme }) {
  return (
    <View style={styles.swatches} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View
        style={[
          styles.swatchDot,
          { backgroundColor: colors.primary, borderColor: colors.border, borderWidth: 1, zIndex: 3 },
        ]}
      />
      <View
        style={[
          styles.swatchDot,
          styles.swatchOverlap,
          { backgroundColor: colors.accent, borderColor: colors.border, borderWidth: 1, zIndex: 2 },
        ]}
      />
      <View
        style={[
          styles.swatchDot,
          styles.swatchOverlap,
          { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1, zIndex: 1 },
        ]}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  option: {
    width: "48.3%",
    minHeight: 64,
    justifyContent: "space-between",
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  optionWide: {
    width: "100%",
    minHeight: 52,
    justifyContent: "center",
  },
  optionSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pressed: { opacity: 0.8 },
  optionTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wideRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  wideCopy: {
    flex: 1,
    gap: 2,
  },
  wideRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  swatches: {
    flexDirection: "row",
    alignItems: "center",
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  swatchOverlap: {
    marginLeft: -4,
  },
}));
