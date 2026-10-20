import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mockBook } from "@/features/test/mockReading";
import { mobileTheme, themedStyles } from "@/theme";

type Pace = "easy" | "balanced" | "fast";

const paces: readonly { value: Pace; label: string; pages: number }[] = [
  { value: "easy", label: "Rahat", pages: 10 },
  { value: "balanced", label: "Dengeli", pages: 20 },
  { value: "fast", label: "Hızlı", pages: 35 },
];

function finishDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

/**
 * Tasarım C · Kitap odaklı: hedef sayı değil "bu kitabı ne zaman bitiririm?" sorusuyla kurulur. Üç tempo
 * yan yana bitiş tarihiyle karşılaştırılır; seçilen tempo günlük hedef olur.
 */
export function BookGoalDesign() {
  const [pace, setPace] = useState<Pace>("balanced");
  const [saved, setSaved] = useState<Pace | null>(null);

  const left = mockBook.totalPages - mockBook.currentPage;
  const progress = mockBook.currentPage / mockBook.totalPages;
  const selected = paces.find(item => item.value === pace) ?? paces[1];
  const days = Math.ceil(left / selected.pages);

  return (
    <View style={styles.stack}>
      <Card style={styles.book}>
        <View style={styles.bookRow}>
          <View style={styles.cover} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name="book" size={28} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.bookCopy}>
            <Text numberOfLines={1} style={styles.bookTitle}>
              {mockBook.title}
            </Text>
            <Text numberOfLines={1} style={styles.bookAuthor}>
              {mockBook.author}
            </Text>
            <Text style={styles.bookPages}>
              {mockBook.currentPage} / {mockBook.totalPages} sayfa · %{Math.round(progress * 100)}
            </Text>
          </View>
        </View>
        <ProgressBar value={progress} label={`Kitap ilerlemesi yüzde ${Math.round(progress * 100)}`} />
      </Card>

      <View
        style={styles.finish}
        accessible
        accessibilityLabel={`Günde ${selected.pages} sayfa ile ${days} günde, ${finishDate(days)} tarihinde bitirirsin`}
      >
        <Text style={styles.finishLabel}>Günde {selected.pages} sayfa ile</Text>
        <Text style={styles.finishValue}>{days} günde bitirirsin</Text>
        <View style={styles.finishDateRow}>
          <Ionicons name="flag-outline" size={16} color={mobileTheme.colors.textSecondary} />
          <Text style={styles.finishDate}>
            {finishDate(days)} · {left} sayfa kaldı
          </Text>
        </View>
      </View>

      <View style={styles.paces} accessibilityRole="radiogroup">
        {paces.map(item => {
          const isSelected = item.value === pace;
          const itemDays = Math.ceil(left / item.pages);
          return (
            <Pressable
              key={item.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${item.label}: günde ${item.pages} sayfa, ${itemDays} gün`}
              onPress={() => setPace(item.value)}
              style={({ pressed }) => [styles.pace, isSelected && styles.paceSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.paceLabel, isSelected && styles.paceTextSelected]}>{item.label}</Text>
              <Text style={[styles.pacePages, isSelected && styles.paceTextSelected]}>{item.pages}</Text>
              <Text style={styles.paceMeta}>sayfa/gün</Text>
              <Text style={styles.paceMeta}>{itemDays} gün</Text>
            </Pressable>
          );
        })}
      </View>

      <Button
        label={saved === pace ? "Günlük hedefin bu" : `Günde ${selected.pages} sayfayı hedef yap`}
        variant={saved === pace ? "secondary" : "primary"}
        onPress={() => setSaved(pace)}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  book: { gap: 14, padding: 16 },
  bookRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  cover: {
    width: 56,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  bookCopy: { flex: 1, gap: 2 },
  bookTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  bookAuthor: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  bookPages: { ...mobileTheme.type.caption, marginTop: 4, color: mobileTheme.colors.textMuted },
  finish: { alignItems: "center", gap: 4, paddingVertical: 8 },
  finishLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  finishValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  finishDateRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  finishDate: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  paces: { flexDirection: "row", gap: 8 },
  pace: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  paceSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  pressed: { opacity: 0.75 },
  paceLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  pacePages: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  paceTextSelected: { color: mobileTheme.colors.primaryDeep },
  paceMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
