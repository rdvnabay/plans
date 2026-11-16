import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { isTimed, parseClock, type ExamKind, type PlanBlock, type PlanLink } from "@personalhub/shared";
import {
  TopicLogForm,
  TopicPicker,
  useExamCurriculum,
  useExamSessions,
  type LogCarryOver,
  type TopicTarget,
} from "@/features/exams";
import { PracticeLogForm } from "@/features/language";
import { ProgressForm, useLibrarySummary } from "@/features/library";
import { prefillFor, type PlanPrefill } from "@/features/plan/planKinds";
import { SportLogForm } from "@/features/sports";
import { mobileTheme, themedStyles } from "@/theme";

type PlanInlineLogProps = {
  block: PlanBlock;
  focusMinutes?: number;
  onBack: () => void;
  onLogged: (message: string) => void;
};

function getBlockDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(15, end - start);
}

/**
 * Plan detayı çekmecesi içinde açılan sade ilerleme kaydı görünümü.
 * Kalabalık önizleme kartlarını gizleyerek yalnızca ilgili alanın kayıt formunu gösterir.
 */
export function PlanInlineLog({ block, focusMinutes, onBack, onLogged }: PlanInlineLogProps) {
  const link = block.link;
  if (!link?.refId) return null;

  const basePrefill = prefillFor(block);
  const plan: PlanPrefill = {
    ...basePrefill,
    minutes: focusMinutes ?? (isTimed(block) ? getBlockDuration(block) : basePrefill.minutes),
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Plan detayına dön"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.backText}>Plan detayına dön</Text>
        </Pressable>
        <Text numberOfLines={1} style={styles.planTitle}>
          {block.title}
        </Text>
      </View>

      <LinkedModuleForm link={link} plan={plan} onDone={onLogged} />
    </View>
  );
}

function LinkedModuleForm({
  link,
  plan,
  onDone,
}: {
  link: PlanLink;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  switch (link.module) {
    case "exams":
      return (
        <ExamProgressLog
          subjectId={link.refId}
          examType={(link.examType ?? "tyt") as ExamKind}
          plan={plan}
          onDone={onDone}
        />
      );
    case "library":
      return <ReadingProgressLog bookId={link.refId} plan={plan} onDone={onDone} />;
    case "sports":
      return (
        <SportLogForm
          template={{ branch: link.refId, durationMinutes: plan.minutes ?? 30, distanceKm: null }}
          plan={plan}
          onSaved={session => onDone(`${session.branch} kaydedildi.`)}
        />
      );
    case "language":
      return (
        <PracticeLogForm
          languageCode={link.refId}
          languageName={link.label}
          initialSkill="reading"
          plan={plan}
          onSaved={message => onDone(message)}
        />
      );
    case "courses":
    case "islam":
    default:
      return null;
  }
}

function ExamProgressLog({
  subjectId,
  examType,
  plan,
  onDone,
}: {
  subjectId: string;
  examType: ExamKind;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  const curriculum = useExamCurriculum(examType);
  const sessions = useExamSessions();
  const [topic, setTopic] = useState<TopicTarget | null>(null);
  const [carryOver, setCarryOver] = useState<LogCarryOver | undefined>();

  if (!curriculum.data) {
    return <Text style={styles.hintText}>{curriculum.isError ? "Konular alınamadı." : "Konular yükleniyor…"}</Text>;
  }
  if (!topic) {
    return (
      <View style={styles.subBody}>
        <Text style={styles.subLabel}>Hangi konuyu çalıştın?</Text>
        <TopicPicker
          subjects={curriculum.data}
          sessions={sessions.data ?? []}
          initialSubjectId={subjectId}
          onPick={setTopic}
        />
      </View>
    );
  }
  return (
    <TopicLogForm
      key={topic.id}
      examType={examType}
      topic={topic}
      plan={plan}
      {...(carryOver ? { carryOver } : {})}
      onSaved={(session, again, next) => {
        if (!again) {
          onDone(`${session.subjectName} kaydedildi.`);
          return;
        }
        setCarryOver(next);
        setTopic(null);
      }}
    />
  );
}

function ReadingProgressLog({
  bookId,
  plan,
  onDone,
}: {
  bookId: string;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  const library = useLibrarySummary();
  const book = library.data?.books.find(item => item.id === bookId);
  if (!library.data) {
    return <Text style={styles.hintText}>{library.isError ? "Kitaplar alınamadı." : "Kitaplar yükleniyor…"}</Text>;
  }
  if (!book) {
    return <Text style={styles.hintText}>Bu plandaki kitap artık kitaplığında yok.</Text>;
  }
  return <ProgressForm book={book} plan={plan} onSaved={onDone} />;
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  backBtn: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingRight: 8,
  },
  backText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  planTitle: {
    flex: 1,
    textAlign: "right",
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subBody: {
    gap: 8,
  },
  subLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  hintText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.72,
  },
}));
