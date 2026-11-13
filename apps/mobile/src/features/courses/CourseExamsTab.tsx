import { EmptyState } from "@/components/ui/EmptyState";
import type { CourseExamDate } from "./courseExamPreferences";

type ExamsTabProps = {
  examDates?: readonly CourseExamDate[];
  onAddExam?: () => void;
  onEditExam?: (exam: CourseExamDate) => void;
  onDeleteExam?: (id: string) => void;
  onFocusExam?: (exam: CourseExamDate) => void;
};

export function CourseExamsTab(_props: ExamsTabProps) {
  return (
    <EmptyState
      icon="warning-outline"
      title="Bu Alan Henüz API'den Beslenmiyor"
      message="Ders sınav takvimi ve sınav/quiz notları için sunucu (API) uç noktası henüz aktif değil."
    />
  );
}
