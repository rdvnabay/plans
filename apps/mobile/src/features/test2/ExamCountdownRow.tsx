import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { ProtoExamItem } from "./types";

type ExamCountdownRowProps = {
  exam: ProtoExamItem;
};

export function ExamCountdownRow({ exam }: ExamCountdownRowProps) {
  return (
    <View style={styles.row}>
      <Ionicons name="alarm-outline" size={20} color={mobileTheme.colors.danger} />
      <View style={styles.infoCol}>
        <Text style={styles.title}>
          {exam.courseName} · {exam.examTypeLabel}
        </Text>
        <Text style={styles.meta}>
          {exam.dateLabel} · {exam.timeLabel} · {exam.room}
        </Text>
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{exam.daysLeft} gün kaldı</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.dangerSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.danger,
  },
  infoCol: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.danger,
    fontVariant: ["tabular-nums"],
  },
}));
