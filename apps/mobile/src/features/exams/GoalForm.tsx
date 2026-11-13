import type { ExamKind } from "@personalhub/shared";
import { EmptyState } from "@/components/ui/EmptyState";
import type { ExamGoal } from "@/features/exams/examPreferences";

type GoalFormProps = {
  examType: ExamKind;
  goal: ExamGoal | undefined;
  saving: boolean;
  onSave: (goal: ExamGoal) => void;
};

/** Hedef net ve sınav tarihi alanı; henüz sunucu (API) üzerinden beslenmiyor. */
export function GoalForm(_props: GoalFormProps) {
  return (
    <EmptyState
      icon="warning-outline"
      title="Bu Alan Henüz API'den Beslenmiyor"
      message="Kişisel sınav hedef neti ve özel sınav tarihi kaydı için sunucu (API) uç noktası henüz aktif değil."
    />
  );
}
