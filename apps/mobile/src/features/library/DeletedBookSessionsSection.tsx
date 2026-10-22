import type { DeletedBookReadingDto } from "@personalhub/api-client";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";

type DeletedBookSessionsSectionProps = {
  sessions: DeletedBookReadingDto[];
};

const sessionDateFormatter = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function DeletedBookSessionsSection({ sessions }: DeletedBookSessionsSectionProps) {
  const recentFirst = [...(sessions ?? [])].sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  return (
    <View style={styles.section}>
      <SectionHeader title="Silinmiş kitap geçmişi" />
      {recentFirst.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="Henüz kayıt yok"
          message="Silinmiş kitapların okuma kayıtları burada görünür."
        />
      ) : (
        <View style={styles.list}>
          {recentFirst.map(session => (
            <Card key={session.id}>
              <Text style={styles.title}>{session.bookTitle}</Text>
              <Text style={styles.detail}>{sessionDateFormatter.format(new Date(session.createdAt))}</Text>
              <Text style={styles.detail}>{formatPages(session)}</Text>
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

function formatPages(session: DeletedBookReadingDto): string {
  if (session.startPage !== null && session.endPage !== null) {
    return `Sayfalar ${session.startPage}–${session.endPage}`;
  }

  if (session.pagesRead !== null) return `${session.pagesRead} sayfa okundu`;
  return "Sayfa aralığı belirtilmemiş";
}

const styles = themedStyles(() => ({
  section: { gap: 10 },
  list: { gap: 10 },
  title: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  detail: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
