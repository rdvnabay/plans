import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { daysBetweenKeys, fromDateKey } from "@personalhub/shared";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import type { CourseExamDate } from "./courseExamPreferences";
import type { CourseHomework } from "./courseHomeworkPreferences";

const EXAM_TYPE_LABELS: Record<CourseExamDate["examType"], string> = {
  vize: "Vize",
  final: "Final",
  yazili1: "1. Yazılı",
  yazili2: "2. Yazılı",
  quiz: "Kısa Quiz",
  sozlu: "Sözlü",
  other: "Sınav",
};

function resolveScoreColor(score: number, maxScore: number): string {
  const ratio = maxScore > 0 ? (score / maxScore) * 100 : score;
  if (ratio >= 85) return mobileTheme.colors.success;
  if (ratio >= 70) return mobileTheme.colors.primary;
  if (ratio >= 50) return mobileTheme.colors.warning;
  return mobileTheme.colors.danger;
}

function formatShortDate(dateKey: string): string {
  return fromDateKey(dateKey).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });
}

type HomeworkRowProps = {
  item: CourseHomework;
  todayKey: string;
  onToggle: (id: string) => void;
};

export function CourseHomeworkChecklistRow({ item, todayKey, onToggle }: HomeworkRowProps) {
  const daysLeft = daysBetweenKeys(todayKey, item.dueDateKey);
  const isUrgent = daysLeft <= 1;
  const dueLabel =
    daysLeft < 0 ? "Gecikti" : daysLeft === 0 ? "Bugün" : daysLeft === 1 ? "Yarın" : formatShortDate(item.dueDateKey);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.completed }}
      accessibilityLabel={`${item.courseName} ${item.title}, son teslim ${dueLabel}${item.dueTime ? ` ${item.dueTime}` : ""}`}
      onPress={() => onToggle(item.id)}
      style={({ pressed }) => [styles.hwRow, pressed && styles.pressed]}
    >
      <Ionicons
        name={item.completed ? "checkmark-circle" : "ellipse-outline"}
        size={22}
        color={item.completed ? mobileTheme.colors.success : mobileTheme.colors.primary}
      />
      <View style={styles.infoCol}>
        <Text style={[styles.title, item.completed && styles.strikeText]}>{item.title}</Text>
        <Text style={styles.meta}>
          {item.courseName} · Son teslim: {dueLabel}
          {item.dueTime ? ` ${item.dueTime}` : ""}
        </Text>
      </View>
      <View style={[styles.duePill, isUrgent && !item.completed ? styles.duePillUrgent : null]}>
        <Text style={[styles.duePillText, isUrgent && !item.completed ? styles.duePillTextUrgent : null]}>
          {item.completed ? "Bitti" : dueLabel}
        </Text>
      </View>
    </Pressable>
  );
}

type ExamCountdownRowProps = {
  exam: CourseExamDate;
  todayKey: string;
};

export function CourseExamCountdownRow({ exam, todayKey }: ExamCountdownRowProps) {
  const daysLeft = Math.max(0, daysBetweenKeys(todayKey, exam.dateKey));
  const examLabel = EXAM_TYPE_LABELS[exam.examType] ?? "Sınav";
  const badgeText = daysLeft === 0 ? "Bugün" : daysLeft === 1 ? "Yarın" : `${daysLeft} gün kaldı`;
  const metaParts = [formatShortDate(exam.dateKey), exam.time, exam.classroom].filter(Boolean);

  return (
    <View style={styles.examRow}>
      <Ionicons name="alarm-outline" size={20} color={mobileTheme.colors.danger} />
      <View style={styles.infoCol}>
        <Text style={styles.title}>
          {exam.courseName} · {examLabel}
        </Text>
        <Text style={styles.meta}>{metaParts.join(" · ")}</Text>
      </View>
      <View style={styles.examBadge}>
        <Text style={styles.examBadgeText}>{badgeText}</Text>
      </View>
    </View>
  );
}

type GradeResultRowProps = {
  exam: CourseExamDate;
};

export function CourseGradeResultRow({ exam }: GradeResultRowProps) {
  const score = exam.score ?? 0;
  const maxScore = exam.maxScore && exam.maxScore > 0 ? exam.maxScore : 100;
  const scoreColor = resolveScoreColor(score, maxScore);
  const ratio = maxScore > 0 ? score / maxScore : 0;
  const examLabel = EXAM_TYPE_LABELS[exam.examType] ?? "Sınav";
  const metaParts = [formatShortDate(exam.dateKey), exam.feedback].filter(Boolean);

  return (
    <View style={styles.gradeCard}>
      <View style={styles.gradeTopRow}>
        <View style={styles.gradeTitleGroup}>
          <Ionicons name="ribbon-outline" size={18} color={scoreColor} />
          <Text style={styles.title}>
            {exam.courseName} · {examLabel}
          </Text>
        </View>
        <Text style={[styles.scoreText, { color: scoreColor }]}>
          {score}/{maxScore}
        </Text>
      </View>
      <ProgressBar value={ratio} color={scoreColor} label={`${exam.courseName} ${examLabel} puanı`} />
      <Text style={styles.meta}>{metaParts.join(" · ")}</Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  hwRow: {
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
  pressed: { opacity: 0.75 },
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
  examRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.dangerSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.danger,
  },
  examBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
  },
  examBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.danger,
    fontVariant: ["tabular-nums"],
  },
  gradeCard: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  gradeTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  gradeTitleGroup: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  scoreText: { ...mobileTheme.type.label, fontWeight: "800", fontVariant: ["tabular-nums"] },
}));
