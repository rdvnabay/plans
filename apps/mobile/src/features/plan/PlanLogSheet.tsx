import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { buildDayFeed, type ExamKind, type PlanBlock } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useExamCurriculum, useExamSessions } from "@/features/exams/api";
import { TopicLogForm, type LogCarryOver, type TopicTarget } from "@/features/exams/TopicLogForm";
import { TopicPicker } from "@/features/exams/TopicPicker";
import { PracticeLogForm } from "@/features/language/PracticeLogForm";
import { useLibrarySummary } from "@/features/library/api";
import { ProgressForm } from "@/features/library/ProgressForm";
import { useDayActivities } from "@/features/activity/api";
import { planActions } from "@/features/plan/planStore";
import { prefillFor, type PlanPrefill } from "@/features/plan/planKinds";
import { SportLogForm } from "@/features/sports/SportLogForm";
import { mobileTheme, themedStyles } from "@/theme";

/** `minutes`: odak sayacında geçen süre; verilirse form planın süresi yerine bununla dolar. */
export type PlanLogTarget = { dateKey: string; block: PlanBlock; minutes?: number };

type PlanLogSheetProps = {
  target: PlanLogTarget | null;
  onClose: () => void;
  /** Kayıt girildi ya da plan kayıtsız işaretlendi; mesaj bildirimde gösterilir. */
  onDone: (message: string) => void;
  onCompletionFeedback?: () => void;
  dayPlans?: readonly PlanBlock[];
};

/**
 * Alana bağlı planı tamamlarken açılan kayıt paneli: ilgili alanın formu plandaki süre ve hedefle dolu gelir,
 * kayıt plana bağlanır (plan, kayıt hedefi karşılayınca kendiliğinden tamamlanır). Veri girmek istemeyen
 * için "Kayıtsız işaretle" kaçış yolu vardır.
 */
export function PlanLogSheet({
  target,
  onClose,
  onDone,
  onCompletionFeedback = () => undefined,
  dayPlans,
}: PlanLogSheetProps) {
  return (
    <Sheet visible={target !== null} title={target?.block.title ?? ""} onClose={onClose}>
      {target ? (
        <PlanLogBody
          key={target.block.id}
          target={target}
          onDone={onDone}
          onCompletionFeedback={onCompletionFeedback}
          dayPlans={dayPlans}
        />
      ) : null}
    </Sheet>
  );
}

function PlanLogBody({
  target,
  onDone,
  onCompletionFeedback,
  dayPlans,
}: {
  target: PlanLogTarget;
  onDone: (message: string) => void;
  onCompletionFeedback: () => void;
  dayPlans?: readonly PlanBlock[];
}) {
  const { block, dateKey } = target;
  const activities = useDayActivities(dateKey);
  const feed = buildDayFeed(dayPlans ?? [block], activities.data ?? [], 24 * 60);
  const planItem = [...feed.anytime, ...feed.timeline].find(item => item.kind === "plan" && item.block.id === block.id);
  const isFulfilled = planItem?.kind === "plan" && planItem.status === "fulfilled";
  const wasFulfilled = useRef(isFulfilled);
  const plan = target.minutes ? { ...prefillFor(block), minutes: target.minutes } : prefillFor(block);

  useEffect(() => {
    if (target.minutes === undefined && isFulfilled && !wasFulfilled.current) onCompletionFeedback();
    wasFulfilled.current = isFulfilled;
  }, [isFulfilled, onCompletionFeedback, target.minutes]);

  const markDone = () => {
    if (!block.done && target.minutes === undefined) onCompletionFeedback();
    void planActions.setDone(dateKey, block.id, true);
    onDone(`“${block.title}” tamamlandı.`);
  };

  return (
    <View style={styles.body}>
      <LinkedForm block={block} plan={plan} onDone={onDone} />
      <View style={styles.divider} />
      <Button label="Kayıtsız işaretle" variant="secondary" onPress={markDone} />
      <Text style={styles.hint}>Plan tamamlanır ama alan istatistiğine bir şey yazılmaz.</Text>
    </View>
  );
}

function LinkedForm({
  block,
  plan,
  onDone,
}: {
  block: PlanBlock;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  const link = block.link;
  if (!link) return null;
  switch (link.module) {
    case "exams":
      return (
        <ExamLog subjectId={link.refId} examType={(link.examType ?? "tyt") as ExamKind} plan={plan} onDone={onDone} />
      );
    case "library":
      return <ReadingLog bookId={link.refId} plan={plan} onDone={onDone} />;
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
  }
}

function ExamLog({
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

  if (!curriculum.data)
    return <Text style={styles.hint}>{curriculum.isError ? "Konular alınamadı." : "Konular yükleniyor…"}</Text>;
  if (!topic) {
    return (
      <View style={styles.body}>
        <Text style={styles.label}>Hangi konuyu çalıştın?</Text>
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
        // "Kaydet ve yeni ekle": aynı plana bir konu daha.
        setCarryOver(next);
        setTopic(null);
      }}
    />
  );
}

function ReadingLog({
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
  if (!library.data)
    return <Text style={styles.hint}>{library.isError ? "Kitaplar alınamadı." : "Kitaplar yükleniyor…"}</Text>;
  if (!book) return <Text style={styles.hint}>Bu plandaki kitap artık kitaplığında yok.</Text>;
  return <ProgressForm book={book} plan={plan} onSaved={onDone} />;
}

const styles = themedStyles(() => ({
  body: { gap: 12 },
  divider: { height: 1, backgroundColor: mobileTheme.colors.border, marginTop: 4 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, textAlign: "center" },
}));
