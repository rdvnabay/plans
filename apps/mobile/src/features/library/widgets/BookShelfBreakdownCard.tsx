import { useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Card } from "@/components/ui/Card";
import { BOOK_STATUS } from "@/features/library/api";
import { mobileTheme, themedStyles } from "@/theme";

type BookShelfBreakdownCardProps = {
  books?: readonly BookDetailDto[];
};

type ShelfItem = {
  id: string;
  name: string;
  count: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

export function BookShelfBreakdownCard({ books = [] }: BookShelfBreakdownCardProps) {
  const shelves: ShelfItem[] = useMemo(() => {
    let reading = 0;
    let planned = 0;
    let done = 0;
    let paused = 0;

    for (const b of books) {
      if (b.status === BOOK_STATUS.reading) reading++;
      else if (b.status === BOOK_STATUS.planned) planned++;
      else if (b.status === BOOK_STATUS.done) done++;
      else if (b.status === BOOK_STATUS.paused) paused++;
    }

    return [
      { id: "1", name: "Okunuyor", count: reading, icon: "book-outline", color: mobileTheme.colors.primary },
      { id: "2", name: "Okunacak (İstek)", count: planned, icon: "bookmark-outline", color: mobileTheme.colors.accent },
      {
        id: "3",
        name: "Okundu (Bitenler)",
        count: done,
        icon: "checkmark-circle-outline",
        color: mobileTheme.colors.success,
      },
      {
        id: "4",
        name: "Ara Verilen",
        count: paused,
        icon: "pause-circle-outline",
        color: mobileTheme.colors.textSecondary,
      },
    ];
  }, [books]);

  const totalBooks = shelves.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <Card style={styles.card}>
      {/* Başlık & Toplam */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="library-outline" size={18} color={mobileTheme.colors.primaryDeep} />
          </View>
          <View style={styles.titleTextGroup}>
            <Text style={styles.cardTitle}>Raf & Kütüphane Dağılımı</Text>
            <Text style={styles.cardSubtitle}>Kitaplığındaki tüm eserler</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalBooks} Kitap</Text>
        </View>
      </View>

      {/* Çok Segmentli Yatay Çubuk */}
      {totalBooks > 0 ? (
        <View style={styles.barContainer}>
          <View style={styles.multiBar}>
            {shelves.map(shelf => {
              const pct = (shelf.count / totalBooks) * 100;
              if (shelf.count === 0) return null;
              return (
                <View
                  key={shelf.id}
                  style={[
                    styles.barSegment,
                    {
                      flex: Math.max(pct, 3),
                      backgroundColor: shelf.color,
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Raflar Listesi */}
      <View style={styles.shelfList}>
        {shelves.map(shelf => {
          const pct = totalBooks > 0 ? Math.round((shelf.count / totalBooks) * 100) : 0;
          return (
            <View key={shelf.id} style={styles.shelfRow}>
              <View style={styles.shelfLeft}>
                <View style={[styles.shelfDot, { backgroundColor: shelf.color }]} />
                <Ionicons name={shelf.icon} size={15} color={mobileTheme.colors.textSecondary} />
                <Text style={styles.shelfName}>{shelf.name}</Text>
              </View>

              <View style={styles.shelfRight}>
                <Text style={styles.shelfCount}>{shelf.count} kitap</Text>
                <Text style={styles.shelfPct}>%{pct}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  titleGroup: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  titleTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  totalText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  barContainer: {
    paddingTop: 4,
  },
  multiBar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    flexDirection: "row",
    overflow: "hidden",
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  shelfList: {
    gap: 12,
  },
  shelfRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  shelfLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shelfDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  shelfName: {
    flexShrink: 1,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  shelfRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shelfCount: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  shelfPct: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    minWidth: 36,
    textAlign: "right",
  },
}));
