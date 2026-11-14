import { EmptyState } from "@/components/ui/EmptyState";
import type { CourseHomework } from "./courseHomeworkPreferences";

type HomeworkTabProps = {
  homeworkList?: readonly CourseHomework[];
  onAddHomework?: () => void;
  onEditHomework?: (hw: CourseHomework) => void;
  onDeleteHomework?: (id: string) => void;
  onToggleComplete?: (id: string) => void;
};

export function CourseHomeworkTab(_props: HomeworkTabProps) {
  return (
    <EmptyState
      icon="warning-outline"
      title="Bu Alan Henüz API'den Beslenmiyor"
      message="Ders ödevleri ve teslim takibi için sunucu (API) uç noktası henüz aktif değil."
    />
  );
}
