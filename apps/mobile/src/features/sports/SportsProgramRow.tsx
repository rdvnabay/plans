import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { resolveSportsCoverTone, type SportsDiscoverProgram } from "@/features/sports/sportsDiscoverCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type SportsProgramRowProps = {
  program: SportsDiscoverProgram;
  isAdded: boolean;
  isLast?: boolean;
  onPress: (program: SportsDiscoverProgram) => void;
};

/** "Öne çıkan programlar" listesindeki yatay program satırı; dokunulduğunda detay panelini açar. */
export function SportsProgramRow({ program, isAdded, isLast = false, onPress }: SportsProgramRowProps) {
  const tone = resolveSportsCoverTone(program.coverTone);
  const isFreeBadge = program.badgeTone === "free";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${program.title}, ${program.durationLabel}, ${program.levelMetaLabel}, ${program.frequencyLabel}${isAdded ? ", planına eklendi" : ""}`}
      accessibilityHint="Program ayrıntılarını açar"
      onPress={() => onPress(program)}
      style={({ pressed }) => [styles.row, !isLast && styles.rowDivider, pressed && styles.rowPressed]}
    >
      <View style={[styles.thumbnail, { backgroundColor: tone.tint }]} pointerEvents="none">
        <View style={[styles.thumbOrb, { backgroundColor: tone.accent }]} />
        <View style={styles.thumbHorizon} />
        <View style={styles.thumbBadge}>
          <Ionicons name={program.icon} size={24} color={tone.color} />
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{program.title}</Text>
        <Text style={styles.metaSecondary}>{`${program.durationLabel} · ${program.levelMetaLabel}`}</Text>
        <Text style={styles.metaPrimary}>{program.frequencyLabel}</Text>

        <View style={styles.badgesRow}>
          <View style={[styles.badge, isFreeBadge ? styles.badgeFree : styles.badgeNeutral]}>
            <Text
              textBreakStrategy="simple"
              style={[styles.badgeText, isFreeBadge ? styles.badgeTextFree : styles.badgeTextNeutral]}
            >
              {program.badgeLabel}
            </Text>
          </View>

          {isAdded ? (
            <View style={[styles.badge, styles.badgeAdded]}>
              <Ionicons name="checkmark" size={12} color={mobileTheme.colors.primaryDeep} />
              <Text textBreakStrategy="simple" style={styles.badgeTextAdded}>
                Planına eklendi
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.md,
    paddingVertical: mobileTheme.spacing.md,
    minHeight: mobileTheme.touchTarget.min,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  rowPressed: {
    opacity: 0.82,
  },
  thumbnail: {
    width: 84,
    height: 84,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  thumbOrb: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 32,
    right: -14,
    top: -14,
    opacity: 0.85,
  },
  thumbHorizon: {
    position: "absolute",
    left: -8,
    right: -8,
    bottom: -18,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surface,
    opacity: 0.45,
  },
  thumbBadge: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.card,
  },
  content: {
    flex: 1,
    gap: mobileTheme.spacing.xxs + 1,
  },
  title: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  metaSecondary: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  metaPrimary: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: mobileTheme.spacing.xs,
    marginTop: mobileTheme.spacing.xs,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
    paddingHorizontal: mobileTheme.spacing.sm + mobileTheme.spacing.xxs,
    paddingVertical: mobileTheme.spacing.xxs + 1,
    borderRadius: mobileTheme.radius.full,
  },
  badgeFree: {
    backgroundColor: mobileTheme.colors.successSoft,
  },
  badgeNeutral: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeAdded: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
  },
  badgeTextFree: {
    color: mobileTheme.colors.success,
  },
  badgeTextNeutral: {
    color: mobileTheme.colors.text,
  },
  badgeTextAdded: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
}));
