import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import { resolveScoreColor, type ProtoGradeItem } from "./types";

type GradeResultRowProps = {
  grade: ProtoGradeItem;
  showProgress?: boolean;
};

export function GradeResultRow({ grade, showProgress = false }: GradeResultRowProps) {
  const scoreColor = resolveScoreColor(grade.score, grade.maxScore);
  const ratio = grade.maxScore > 0 ? grade.score / grade.maxScore : 0;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <Ionicons name="ribbon-outline" size={18} color={scoreColor} />
          <Text style={styles.title}>
            {grade.courseName} · {grade.examTypeLabel}
          </Text>
        </View>
        <Text style={[styles.score, { color: scoreColor }]}>
          {grade.score}/{grade.maxScore}
        </Text>
      </View>

      {showProgress ? (
        <ProgressBar value={ratio} color={scoreColor} label={`${grade.courseName} ${grade.examTypeLabel} puanı`} />
      ) : null}

      <Text style={styles.meta}>
        {grade.dateLabel} · {grade.feedback}
      </Text>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titleGroup: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  score: { ...mobileTheme.type.label, fontWeight: "800", fontVariant: ["tabular-nums"] },
  meta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
}));
