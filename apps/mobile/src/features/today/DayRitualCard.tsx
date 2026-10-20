import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { parseClock, type DayRituals } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { mobileTheme, themedStyles } from "@/theme";
import { clockOfIso, moodLabel } from "./dayRituals";

type DayRitualCardProps = {
  rituals: DayRituals | undefined;
  /** Planlanan yatış ("SS:DD"); kapatma kartı bundan bir saat önce öne çıkar. */
  sleep: string;
  /** Mantıksal gün içindeki dakika (gece yarısından sonra 24:00'ı geçer). */
  nowMinutes: number;
  /** Bugün bir şey yapıldı mı (kayıt ya da tamamlanan plan); öyleyse gün başlamış sayılır. */
  hasProgress: boolean;
  startSkipped: boolean;
  onStart: () => void;
  onSkipStart: () => void;
  onCloseDay: () => void;
};

/** Bugün'ün gün ritüelleri: sabah "Güne başla", akşam "Günü kapat", kapandıysa özet. */
export function DayRitualCard({
  rituals,
  sleep,
  nowMinutes,
  hasProgress,
  startSkipped,
  onStart,
  onSkipStart,
  onCloseDay,
}: DayRitualCardProps) {
  if (rituals?.closedAt) {
    const mood = moodLabel(rituals.mood);
    return (
      <View style={styles.row}>
        <Ionicons name="moon-outline" size={18} color={mobileTheme.colors.textSecondary} />
        <Text style={styles.rowText}>
          {`${clockOfIso(rituals.closedAt) ?? ""} gün kapandı${mood ? ` · ${mood}` : ""}`}
        </Text>
        <TextAction label="Düzenle" onPress={onCloseDay} />
      </View>
    );
  }

  const evening = nowMinutes >= (parseClock(sleep) ?? 23 * 60) - 60;
  if (!rituals?.startedAt && !hasProgress && !startSkipped && !evening) {
    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <Ionicons name="sunny-outline" size={22} color={mobileTheme.colors.accent} />
          <Text style={styles.title}>Güne başla</Text>
        </View>
        <Text style={styles.body}>Uyanış saatini kaydet, dünden kalan planlara bak.</Text>
        <View style={styles.actions}>
          <Button label="Güne başla" onPress={onStart} block={false} />
          <Button label="Şimdi değil" variant="secondary" onPress={onSkipStart} block={false} />
        </View>
      </View>
    );
  }

  if (evening) {
    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <Ionicons name="moon-outline" size={22} color={mobileTheme.colors.primary} />
          <Text style={styles.title}>Günü kapat</Text>
        </View>
        <Text style={styles.body}>Bugünü özetle, bitmeyenleri yarına taşı, nasıl geçtiğini not et.</Text>
        <Button label="Günü kapat" onPress={onCloseDay} />
      </View>
    );
  }

  const started = clockOfIso(rituals?.startedAt);
  return (
    <View style={styles.row}>
      <Ionicons name="sunny-outline" size={18} color={mobileTheme.colors.textSecondary} />
      <Text style={styles.rowText}>{started ? `${started}'de güne başladın` : "Gün sürüyor"}</Text>
      <TextAction label="Günü kapat" onPress={onCloseDay} />
    </View>
  );
}

function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.textAction, pressed && styles.pressed]}
    >
      <Text style={styles.textActionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: mobileTheme.touchTarget.min },
  rowText: { ...mobileTheme.type.caption, flex: 1, color: mobileTheme.colors.textSecondary },
  textAction: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 8 },
  textActionLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.primary },
  pressed: { opacity: 0.7 },
}));
