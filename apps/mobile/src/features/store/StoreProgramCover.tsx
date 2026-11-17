import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { resolveStoreTone, type StoreProgram } from "@/features/store/storeCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type StoreProgramCoverProps = {
  program: StoreProgram;
};

/** Program kartının üst kapak şeridi; etiket ve simge normal akışta dizilir (%200 ölçekte çakışmaz). */
export function StoreProgramCover({ program }: StoreProgramCoverProps) {
  const tone = resolveStoreTone(program.tone);

  return (
    <View style={[styles.cover, { backgroundColor: tone.tint }]}>
      <View style={styles.ringOuter} pointerEvents="none" />
      <View style={styles.ringInner} pointerEvents="none" />

      <View style={styles.tag}>
        <Text style={styles.tagText}>{program.tag}</Text>
      </View>

      <View style={styles.symbol}>
        <Ionicons name={program.icon} size={26} color={tone.color} />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  cover: {
    minHeight: 116,
    padding: mobileTheme.spacing.md,
    gap: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    alignItems: "flex-start",
    justifyContent: "space-between",
    position: "relative",
    overflow: "hidden",
  },
  ringOuter: {
    position: "absolute",
    right: 16,
    top: 8,
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    opacity: 0.5,
  },
  ringInner: {
    position: "absolute",
    right: 32,
    top: 24,
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    opacity: 0.7,
  },
  tag: {
    paddingHorizontal: mobileTheme.spacing.sm,
    paddingVertical: mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  tagText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  symbol: {
    width: 52,
    height: 52,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...mobileTheme.shadow.card,
  },
}));
