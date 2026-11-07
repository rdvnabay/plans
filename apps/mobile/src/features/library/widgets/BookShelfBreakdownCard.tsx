import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ShelfItem = {
  id: string;
  name: string;
  count: number;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

export function BookShelfBreakdownCard() {
  const shelves: ShelfItem[] = [
    { id: "1", name: "Okunuyor", count: 3, icon: "book-outline", color: mobileTheme.colors.primary },
    { id: "2", name: "Okunacak (İstek)", count: 26, icon: "bookmark-outline", color: mobileTheme.colors.accent },
    { id: "3", name: "Okundu (Bitenler)", count: 14, icon: "checkmark-circle-outline", color: mobileTheme.colors.success },
    { id: "4", name: "Yarıda Bırakılan", count: 1, icon: "pause-circle-outline", color: mobileTheme.colors.textSecondary },
  ];

  const totalBooks = shelves.reduce((acc, curr) => acc + curr.count, 0);

  return (
    <Card style={styles.card}>
      {/* Başlık & Toplam */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="library-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Raf & Kütüphane Dağılımı</Text>
            <Text style={styles.cardSubtitle}>Kitaplığındaki tüm eserler</Text>
          </View>
        </View>

        <View style={styles.totalBadge}>
          <Text style={styles.totalText}>{totalBooks} Kitap</Text>
        </View>
      </View>

      {/* Çok Segmentli Yatay Çubuk */}
      <View style={styles.barContainer}>
        <View style={styles.multiBar}>
          {shelves.map(shelf => {
            const pct = (shelf.count / totalBooks) * 100;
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

      {/* Raflar Listesi */}
      <View style={styles.shelfList}>
        {shelves.map(shelf => {
          const pct = Math.round((shelf.count / totalBooks) * 100);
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
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  totalBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  totalText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  barContainer: {
    gap: 4,
  },
  multiBar: {
    height: 12,
    borderRadius: 6,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    gap: 2,
  },
  barSegment: {
    height: "100%",
    borderRadius: 2,
  },
  shelfList: {
    gap: 10,
    paddingTop: 4,
  },
  shelfRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  shelfLeft: {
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
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  shelfRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  shelfCount: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  shelfPct: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    width: 32,
    textAlign: "right",
  },
}));
