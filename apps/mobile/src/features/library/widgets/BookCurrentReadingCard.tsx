import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type BookCurrentReadingCardProps = {
  title?: string;
  author?: string;
  currentPage?: number;
  totalPages?: number;
  onUpdatePress?: () => void;
};

export function BookCurrentReadingCard({
  title = "Dune",
  author = "Frank Herbert",
  currentPage = 284,
  totalPages = 680,
  onUpdatePress,
}: BookCurrentReadingCardProps) {
  const [page, setPage] = useState(currentPage);
  const percent = Math.min(Math.round((page / Math.max(totalPages, 1)) * 100), 100);
  const remainingPages = Math.max(0, totalPages - page);

  const incrementPage = (amount: number) => {
    setPage(prev => Math.min(totalPages, prev + amount));
  };

  return (
    <Card style={styles.card}>
      {/* Üst Bilgi Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>ŞU AN OKUNUYOR</Text>
        </View>

        <Text style={styles.pctText}>%{percent}</Text>
      </View>

      {/* Kitap Detay Hero */}
      <View style={styles.bookContent}>
        {/* Kitap Kapağı Görseli */}
        <View style={styles.coverBox}>
          <Ionicons name="book" size={28} color={mobileTheme.colors.onPrimary} />
          <Text numberOfLines={1} style={styles.coverMiniTitle}>
            DUNE
          </Text>
        </View>

        {/* Başlık, Yazar ve İlerleme */}
        <View style={styles.bookInfo}>
          <Text numberOfLines={1} style={styles.bookTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {author}
          </Text>

          <View style={styles.pagesRow}>
            <Text style={styles.pagesNumber}>
              {page} <Text style={styles.pagesTotal}>/ {totalPages} sf</Text>
            </Text>
            <Text style={styles.remainingText}>{remainingPages} sayfa kaldı</Text>
          </View>
        </View>
      </View>

      {/* İlerleme Çubuğu */}
      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Hızlı İlerleme Ekle Butonları */}
      <View style={styles.actionRow}>
        <View style={styles.quickAddGroup}>
          <Text style={styles.quickAddLabel}>Hızlı Ekle:</Text>
          {[5, 10, 20].map(amt => (
            <Pressable
              key={amt}
              style={styles.quickAddPill}
              onPress={() => incrementPage(amt)}
              accessibilityRole="button"
              accessibilityLabel={`+${amt} sayfa ekle`}
            >
              <Text style={styles.quickAddText}>+{amt}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.detailBtn}
          onPress={onUpdatePress}
          accessibilityRole="button"
          accessibilityLabel="Kitap detayına git"
        >
          <Ionicons name="create-outline" size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.detailBtnText}>Güncelle</Text>
        </Pressable>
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
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  liveText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  pctText: {
    ...mobileTheme.type.caption,
    fontSize: 13,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  bookContent: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  coverBox: {
    width: 60,
    height: 84,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primaryDeep,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    padding: 4,
    ...mobileTheme.shadow.card,
  },
  coverMiniTitle: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "800",
    color: mobileTheme.colors.accentSoft,
    letterSpacing: 0.5,
  },
  bookInfo: {
    flex: 1,
    gap: 3,
  },
  bookTitle: {
    ...mobileTheme.type.title,
    fontSize: 17,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  pagesRow: {
    marginTop: 6,
    gap: 2,
  },
  pagesNumber: {
    ...mobileTheme.type.body,
    fontSize: 16,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  pagesTotal: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
  },
  progressContainer: {
    gap: 4,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  quickAddGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quickAddLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  quickAddPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
  },
  quickAddText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  detailBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: `${mobileTheme.colors.primary}12`,
  },
  detailBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
