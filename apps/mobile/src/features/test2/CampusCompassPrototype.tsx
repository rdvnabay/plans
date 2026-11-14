import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import { ExamCountdownRow } from "./ExamCountdownRow";
import { GradeResultRow } from "./GradeResultRow";
import { HomeworkChecklistRow } from "./HomeworkChecklistRow";
import { resolveToneColor, type StudentScenarioData } from "./types";

type CampusCompassPrototypeProps = {
  data: StudentScenarioData;
  completedHomeworkIds: readonly string[];
  onToggleHomework: (id: string) => void;
};

export function CampusCompassPrototype({ data, completedHomeworkIds, onToggleHomework }: CampusCompassPrototypeProps) {
  const activeLesson = data.todayLessons.find(l => l.status === "current");
  const nextLesson = data.todayLessons.find(l => l.status === "next");

  return (
    <View style={styles.stack}>
      {/* 1. Canlı Kampüs Pusulası (Şimdi & Sıradaki) */}
      <Card style={styles.heroCard}>
        <View style={styles.heroBadgeRow}>
          <View style={styles.livePill}>
            <Ionicons
              name={activeLesson ? "radio-button-on" : nextLesson ? "time-outline" : "checkmark-done-circle-outline"}
              size={14}
              color={mobileTheme.colors.primaryDeep}
            />
            <Text style={styles.livePillText}>
              {activeLesson ? "ŞU AN DERSTESİN" : nextLesson ? "SIRADAKİ DERS" : "GÜNÜN DURUMU"}
            </Text>
          </View>
          {activeLesson ? (
            <Text style={styles.heroClockText}>{activeLesson.remainingMinutes} dk kaldı</Text>
          ) : nextLesson?.startsInMinutes ? (
            <Text style={styles.heroClockText}>{nextLesson.startsInMinutes} dk sonra</Text>
          ) : null}
        </View>

        <Text style={styles.heroTitle}>{data.statusBannerTitle}</Text>
        <Text style={styles.heroSubtitle}>{data.statusBannerSubtitle}</Text>

        {activeLesson?.progressRatio !== undefined ? (
          <View style={styles.progressWrap}>
            <ProgressBar value={activeLesson.progressRatio} label={`${activeLesson.courseName} ders ilerlemesi`} />
            <View style={styles.metaStrip}>
              <View style={styles.metaChip}>
                <Ionicons name="location-outline" size={14} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.metaChipText}>{activeLesson.room}</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="person-outline" size={14} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.metaChipText}>{activeLesson.teacher}</Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* Yatay Ders Adımları */}
        {data.todayLessons.length > 0 ? (
          <View style={styles.stepsRow}>
            {data.todayLessons.map(lesson => {
              const isCurrent = lesson.status === "current";
              const isPast = lesson.status === "past";
              return (
                <View
                  key={lesson.id}
                  style={[styles.stepBox, isCurrent && styles.stepBoxCurrent, isPast && styles.stepBoxPast]}
                >
                  <View style={styles.stepHeader}>
                    <View style={[styles.stepDot, { backgroundColor: resolveToneColor(lesson.tone) }]} />
                    <Text style={styles.stepTime}>{lesson.startTime}</Text>
                    {isPast ? <Ionicons name="checkmark-circle" size={13} color={mobileTheme.colors.success} /> : null}
                  </View>
                  <Text numberOfLines={1} style={[styles.stepName, isCurrent && styles.stepNameCurrent]}>
                    {lesson.courseName}
                  </Text>
                  <Text numberOfLines={1} style={styles.stepRoom}>
                    {lesson.room}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : null}
      </Card>

      {/* 2. Acil Akademik Radar: Teslimler & Yaklaşan Sınav */}
      <Card>
        <SectionHeader title="Bu Hafta Kritik" />
        <View style={styles.listCol}>
          {data.homeworkList.map(hw => (
            <HomeworkChecklistRow
              key={hw.id}
              item={hw}
              completed={completedHomeworkIds.includes(hw.id)}
              onToggle={onToggleHomework}
            />
          ))}
          {data.upcomingExams.slice(0, 1).map(exam => (
            <ExamCountdownRow key={exam.id} exam={exam} />
          ))}
        </View>
      </Card>

      {/* 3. Son Açıklanan Notlar */}
      <Card>
        <SectionHeader title="Son Açıklanan Notlar" />
        <View style={styles.listCol}>
          {data.recentGrades.map(grade => (
            <GradeResultRow key={grade.id} grade={grade} />
          ))}
        </View>
      </Card>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  heroCard: { gap: mobileTheme.spacing.sm },
  heroBadgeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  livePillText: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.primaryDeep },
  heroClockText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  heroTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  heroSubtitle: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  progressWrap: { gap: 8, marginTop: 4 },
  metaStrip: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  metaChipText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  stepsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  stepBox: {
    flex: 1,
    minWidth: 130,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 2,
  },
  stepBoxCurrent: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  stepBoxPast: { opacity: 0.65 },
  stepHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepTime: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  stepName: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  stepNameCurrent: { color: mobileTheme.colors.primaryDeep, fontWeight: "700" },
  stepRoom: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  listCol: { gap: 8 },
}));
