import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveToneColor, type ProtoHomeworkItem } from "./types";

type HomeworkChecklistRowProps = {
  item: ProtoHomeworkItem;
  completed: boolean;
  onToggle: (id: string) => void;
};

export function HomeworkChecklistRow({ item, completed, onToggle }: HomeworkChecklistRowProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: completed }}
      accessibilityLabel={`${item.courseName} ${item.title}, son teslim ${item.dueLabel} ${item.dueTime}`}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <Ionicons
        name={completed ? "checkmark-circle" : "ellipse-outline"}
        size={22}
        color={completed ? mobileTheme.colors.success : resolveToneColor(item.tone)}
      />
      <View style={styles.infoCol}>
        <Text style={[styles.title, completed && styles.strikeText]}>{item.title}</Text>
        <Text style={styles.meta}>
          {item.courseName} · Son teslim: {item.dueLabel} {item.dueTime}
        </Text>
      </View>
      <View style={[styles.duePill, item.isUrgent && !completed ? styles.duePillUrgent : null]}>
        <Text style={[styles.duePillText, item.isUrgent && !completed ? styles.duePillTextUrgent : null]}>
          {completed ? "Bitti" : item.dueLabel}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  row: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  rowPressed: { opacity: 0.75 },
  infoCol: { flex: 1, gap: 2 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  strikeText: { textDecorationLine: "line-through", color: mobileTheme.colors.textMuted },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  duePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  duePillUrgent: { backgroundColor: mobileTheme.colors.dangerSoft, borderColor: mobileTheme.colors.danger },
  duePillText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.textSecondary },
  duePillTextUrgent: { color: mobileTheme.colors.danger },
}));
