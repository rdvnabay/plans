import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

/**
 * Tasarım Laboratuvarı:
 * Yeni bileşen ve arayüz denemeleri için çalışma alanı.
 */
export function TestHubScreen() {
  return (
    <Screen>
      <ScreenHeader title="Tasarım Laboratuvarı" subtitle="Yeni bileşen ve arayüz denemeleri için çalışma alanı." />
      <EmptyState
        icon="flask-outline"
        title="Laboratuvar Boş"
        message="Yeni tasarım ve bileşen denemelerini buraya ekleyebilirsin."
      />
    </Screen>
  );
}
