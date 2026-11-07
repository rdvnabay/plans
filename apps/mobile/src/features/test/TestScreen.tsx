import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

/**
 * Test Ekranı: Tasarım ve prototip denemeleri için ayrılmış sandbox alanı.
 */
export function TestScreen() {
  return (
    <Screen>
      <ScreenHeader
        title="Test Alanı"
        subtitle="Yeni prototip ve tasarım denemeleri için sandbox alanı."
      />
      <EmptyState
        icon="flask-outline"
        title="Test alanı boş"
        message="Yeni tasarım prototipleri veya deneysel arayüzler burada geliştirilip test edilebilir."
      />
    </Screen>
  );
}
