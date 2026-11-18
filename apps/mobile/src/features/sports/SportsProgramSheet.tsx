import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { Sheet } from "@/components/ui/Sheet";
import type { SportsDiscoverProgram } from "@/features/sports/sportsDiscoverCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type SportsProgramSheetProps = {
  program: SportsDiscoverProgram | null;
  isAdded: boolean;
  isPending?: boolean;
  onClose: () => void;
  onToggleAdd: (program: SportsDiscoverProgram) => void;
};

/** Seçilen spor programının ayrıntılarını, süre/sıklık/seviye özetini ve plana ekleme eylemini gösteren alt panel. */
export function SportsProgramSheet({
  program,
  isAdded,
  isPending = false,
  onClose,
  onToggleAdd,
}: SportsProgramSheetProps) {
  const header = program ? (
    <View style={styles.headerRow}>
      <Text style={styles.eyebrow}>{`${program.goal.toLocaleUpperCase("tr-TR")} · PROGRAM`}</Text>
      <IconButton icon="close" label="Kapat" variant="plain" onPress={onClose} />
    </View>
  ) : null;

  return (
    <Sheet visible={program !== null} header={header} onClose={onClose}>
      {program ? (
        <View style={styles.body}>
          <Text accessibilityRole="header" style={styles.title}>
            {program.title}
          </Text>
          <Text style={styles.description}>{program.description}</Text>

          <View style={styles.factsRow}>
            <View style={styles.factTile}>
              <Text textBreakStrategy="simple" style={styles.factValue}>
                {program.durationLabel}
              </Text>
              <Text style={styles.factLabel}>Süre</Text>
            </View>
            <View style={styles.factTile}>
              <Text textBreakStrategy="simple" style={styles.factValue}>
                {program.frequencyLabel}
              </Text>
              <Text style={styles.factLabel}>Sıklık</Text>
            </View>
            <View style={styles.factTile}>
              <Text textBreakStrategy="simple" style={styles.factValue}>
                {program.level}
              </Text>
              <Text style={styles.factLabel}>Seviye</Text>
            </View>
          </View>

          <View style={styles.listBlock}>
            <Text style={styles.listHeading}>Bu programda neler var?</Text>
            {program.highlights.map(item => (
              <View key={item} style={styles.bulletRow}>
                <Ionicons name="checkmark-circle-outline" size={16} color={mobileTheme.colors.success} />
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionsRow}>
            <View style={styles.secondaryAction}>
              <Button label="Kapat" variant="secondary" onPress={onClose} />
            </View>
            <View style={styles.primaryAction}>
              <Button
                label={isAdded ? "Planından çıkar" : "Planıma ekle"}
                variant={isAdded ? "secondary" : "primary"}
                loading={isPending}
                onPress={() => {
                  onToggleAdd(program);
                  onClose();
                }}
              />
            </View>
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  eyebrow: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.success,
    letterSpacing: 1,
    flexShrink: 1,
  },
  body: {
    gap: mobileTheme.spacing.md,
  },
  title: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  description: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  factsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
  },
  factTile: {
    flexGrow: 1,
    flexBasis: 96,
    minHeight: 64,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xxs,
  },
  factValue: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  factLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  listBlock: {
    gap: mobileTheme.spacing.sm,
  },
  listHeading: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.sm,
  },
  bulletText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
    marginTop: mobileTheme.spacing.xs,
  },
  secondaryAction: {
    flexGrow: 1,
    flexBasis: 120,
  },
  primaryAction: {
    flexGrow: 1.5,
    flexBasis: 160,
  },
}));
