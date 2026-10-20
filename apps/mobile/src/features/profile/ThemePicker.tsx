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
 * Görünüm: mod (Sistem/Açık/Koyu) ve renk teması. Her tema kartı, o temanın seçili moddaki gerçek renkleriyle
 * küçük bir önizleme çizer; seçim anında uygulanır ve cihazda saklanır.
 */
export function ThemePicker() {
  const { themeId, mode, resolvedMode, setThemeId, setMode } = useThemePreferences();
  return (
    <View style={styles.container}>
      <SegmentedControl options={modes} value={mode} onChange={setMode} />
      {mode === "system" ? (
        <Text style={styles.hint}>
          Telefonun açık/koyu ayarını izler; şu an {resolvedMode === "dark" ? "koyu" : "açık"}.
        </Text>
      ) : null}
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Renk teması">
        {THEME_IDS.map(id => {
          const theme = nativeThemes[id];
          const selected = id === themeId;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${theme.name}: ${theme.description}`}
              onPress={() => setThemeId(id)}
              style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
            >
              <Preview colors={theme[resolvedMode]} />
              <View style={styles.copy}>
                <View style={styles.titleRow}>
                  <Text style={styles.name}>{theme.name}</Text>
                  {selected ? <Ionicons name="checkmark-circle" size={20} color={mobileTheme.colors.primary} /> : null}
                </View>
                <Text style={styles.description}>{theme.description}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Temanın küçük ekran önizlemesi: zemin, kart, birincil düğme, vurgu ve metin çizgileri. */
function Preview({ colors }: { colors: NativeColorScheme }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.preview, { backgroundColor: colors.background, borderColor: colors.border }]}
    >
      <View style={[styles.previewCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.previewLine, { backgroundColor: colors.text, width: "70%" }]} />
        <View style={[styles.previewLine, { backgroundColor: colors.textMuted, width: "45%" }]} />
      </View>
      <View style={styles.previewRow}>
        <View style={[styles.previewButton, { backgroundColor: colors.primary }]} />
        <View style={[styles.previewDot, { backgroundColor: colors.accent }]} />
        <View style={[styles.previewDot, { backgroundColor: colors.primaryDeep }]} />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 12 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  grid: { gap: 10 },
  option: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  optionSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.8 },
  copy: { flex: 1, gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  description: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  preview: { width: 76, height: 64, justifyContent: "space-between", padding: 6, borderRadius: 12, borderWidth: 1 },
  previewCard: { gap: 4, padding: 5, borderRadius: 6, borderWidth: 1 },
  previewLine: { height: 4, borderRadius: 2 },
  previewRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  previewButton: { flex: 1, height: 10, borderRadius: 5 },
  previewDot: { width: 10, height: 10, borderRadius: 5 },
}));
