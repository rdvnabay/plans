import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { BOOK_STATUS } from "@/features/library/api";
import { mobileTheme, themedStyles } from "@/theme";

type BookStatTilesCardProps = {
  books?: readonly BookDetailDto[];
};

type StatItem = {
  label: string;
  value: string;
  unit?: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

export function BookStatTilesCard({ books = [] }: BookStatTilesCardProps) {
  const stats: StatItem[] = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let monthlyPages = 0;
    let totalMinutes = 0;
    let finishedBooks = 0;

    for (const b of books) {
      if (b.status === BOOK_STATUS.done) {
        finishedBooks++;
      }
      for (const session of b.readingSessions) {
        totalMinutes += session.durationMinutes;
        const d = new Date(session.createdAt);
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
          monthlyPages += session.pagesRead ?? 0;
        }
      }
    }

    const totalHours = (totalMinutes / 60).toFixed(1);

    return [
      {
        label: "Bu Ay Okunan",
        value: String(monthlyPages),
        unit: "sf",
        icon: "book",
        color: mobileTheme.colors.primary,
      },
      {
        label: "Biten Kitap",
        value: String(finishedBooks),
        unit: "kitap",
        icon: "checkmark-done-circle",
        color: mobileTheme.colors.success,
      },
      { label: "Toplam Süre", value: totalHours, unit: "saat", icon: "time", color: mobileTheme.colors.accent },
    ];
  }, [books]);

  return (
    <View style={styles.tilesRow}>
      {stats.map(item => (
        <View key={item.label} style={styles.tile}>
          <View style={[styles.iconWrap, { backgroundColor: `${item.color}18` }]}>
            <Ionicons name={item.icon} size={16} color={item.color} />
          </View>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.value}>
            {item.value}
            {item.unit && <Text style={styles.unit}> {item.unit}</Text>}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = themedStyles(() => ({
  tilesRow: {
    flexDirection: "row",
    gap: 10,
  },
  tile: {
    flex: 1,
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    ...mobileTheme.shadow.card,
    gap: 4,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  label: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  value: {
    ...mobileTheme.type.body,
    fontSize: 16,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  unit: {
    fontSize: 11,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
}));
