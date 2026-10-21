import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { formatDuration, PLANNABLE_RATIO, type PlanLoad } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type PlanLoadNoticeProps = {
  load: PlanLoad;
  /** Bitmemiş plan yoksa taşıma önerilmez. */
  canMove: boolean;
  onMove: () => void;
  onDismiss: () => void;
};

/**
 * Planlama yanılgısına karşı nazik uyarı: günün planı boş sürenin `PLANNABLE_RATIO` oranını aşınca gösterilir. Ceza ya da
 * kırmızı yok; yalnız bilgi ve birkaç planı yarına taşıma önerisi (ürün kuralı 4).
 */
export function PlanLoadNotice({ load, canMove, onMove, onDismiss }: PlanLoadNoticeProps) {
  return (
    <View style={styles.card}>
      <Ionicons name="hourglass-outline" size={22} color={mobileTheme.colors.primaryDeep} />
      <View style={styles.copy}>
        <Text style={styles.title}>Bu gün biraz dolu görünüyor</Text>
        <Text style={styles.body}>{noticeText(load, canMove)}</Text>
        <View style={styles.actions}>
          {canMove ? (
            <Pressable
              accessibilityRole="button"
              onPress={onMove}
              style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
            >
              <Text style={styles.primaryText}>Yarına taşı</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={onDismiss}
            style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryText}>Şimdi değil</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function noticeText(load: PlanLoad, canMove: boolean): string {
  const planned = formatDuration(load.plannedMinutes);
  const plannable = formatDuration(load.plannableMinutes);
  const advice = canMove ? "; birkaçını yarına taşımak günü rahatlatır." : ".";
  return `${planned} planladın; gün aralığının %${Math.round(PLANNABLE_RATIO * 100)}'i ${plannable}. Planlar çoğu zaman tahminden uzun sürer${advice}`;
}

const styles = themedStyles(() => ({
  card: {
    flexDirection: "row",
    gap: mobileTheme.spacing.md,
    padding: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  copy: { flex: 1, gap: mobileTheme.spacing.xs },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  body: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: mobileTheme.spacing.sm, marginTop: mobileTheme.spacing.sm },
  primary: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
  },
  primaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  secondary: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    paddingHorizontal: mobileTheme.spacing.md,
  },
  secondaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.8 },
}));
