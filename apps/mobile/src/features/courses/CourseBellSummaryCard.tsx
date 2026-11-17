import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { CourseSettingsData } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";
import { formatBellSummary } from "./bellSchedule";

interface CourseBellSummaryCardProps {
  settings: CourseSettingsData;
  /** Programda hiç ders yoksa kart ilk adım çağrısına dönüşür. */
  isFirstRun: boolean;
  onEdit: () => void;
}

/** Program sekmesinin üstünde zil düzeninin özeti; dokununca zil saatleri paneli açılır. */
export function CourseBellSummaryCard({ settings, isFirstRun, onEdit }: CourseBellSummaryCardProps) {
  const summary = formatBellSummary(settings);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Zil saatleri: ${summary.range}, ${summary.detail}, ${summary.lunch}`}
      accessibilityHint="Başlangıç saati, teneffüs ve öğle arasını düzenlemek için dokun"
      onPress={onEdit}
      style={({ pressed }) => [styles.card, isFirstRun && styles.cardFirstRun, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}>
        <Ionicons name="notifications-outline" size={20} color={mobileTheme.colors.primaryDeep} />
      </View>
      <View style={styles.body}>
        {isFirstRun ? <Text style={styles.firstRunTitle}>Önce zil saatlerini ayarla</Text> : null}
        <Text style={styles.range}>{summary.range}</Text>
        <Text style={styles.detail}>{summary.detail}</Text>
        <Text style={styles.detail}>{summary.lunch}</Text>
      </View>
      <View style={styles.editPill}>
        <Text style={styles.editText}>{isFirstRun ? "Ayarla" : "Düzenle"}</Text>
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  cardFirstRun: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.8 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  body: { flex: 1, gap: 2 },
  firstRunTitle: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
  range: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  detail: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  editPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  editText: { ...mobileTheme.type.captionStrong, color: mobileTheme.colors.primaryDeep },
}));
