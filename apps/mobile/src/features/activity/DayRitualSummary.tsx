import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { DayRituals } from "@personalhub/shared";
import { clockOfIso, moodLabel } from "@/features/today/dayRituals";
import { mobileTheme, themedStyles } from "@/theme";

/** Günlük'te seçili günün ritüel özeti: gerçek uyanış/yatış, ruh hali ve gün sonu notu. */
export function DayRitualSummary({ rituals }: { rituals: DayRituals | undefined }) {
  if (!rituals) return null;
  const started = clockOfIso(rituals.startedAt);
  const closed = clockOfIso(rituals.closedAt);
  const mood = moodLabel(rituals.mood);
  const parts = [
    started ? `Uyanış ${started}` : null,
    closed ? `Yatış ${closed}` : null,
    mood ? `Gün: ${mood}` : null,
  ].filter(Boolean);

  return (
    <View
      style={styles.card}
      accessible
      accessibilityLabel={[...parts, rituals.note ? `Not: ${rituals.note}` : null].filter(Boolean).join(". ")}
    >
      {parts.length ? (
        <View style={styles.row}>
          <Ionicons
            name={closed ? "moon-outline" : "sunny-outline"}
            size={18}
            color={mobileTheme.colors.textSecondary}
          />
          <Text style={styles.meta}>{parts.join(" · ")}</Text>
        </View>
      ) : null}
      {rituals.note ? <Text style={styles.note}>{rituals.note}</Text> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  meta: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, flex: 1 },
  note: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
}));
