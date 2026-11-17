import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";
import type { BookItem } from "../types";

type BookDetailViewProps = {
  book: BookItem;
  onClose: () => void;
  onAddPages: (bookId: string, delta: number) => void;
  onRateBook: (bookId: string, rating: number) => void;
  onNewCycle: (bookId: string) => void;
};

export function BookDetailView({ book, onClose, onAddPages, onRateBook, onNewCycle }: BookDetailViewProps) {
  const percent = Math.min(100, Math.round((book.currentPage / Math.max(book.totalPages, 1)) * 100));
  const remaining = Math.max(0, book.totalPages - book.currentPage);
  const pace = book.pacePerDay || 15;
  const daysLeft = remaining > 0 ? Math.ceil(remaining / pace) : 0;

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Üst Navigasyon Çubuğu */}
      <View style={styles.navRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri dön"
          onPress={onClose}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={20} color={mobileTheme.colors.primary} />
          <Text style={styles.backBtnText}>Kitaplar</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Kitap Detayı</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      {/* 1. Kitap Kimlik & Puan Kartı */}
      <View style={styles.heroCard}>
        <BookCover title={book.title} size="sheet" />
        <View style={styles.heroInfo}>
          <Text style={styles.bookTitle} numberOfLines={2}>
            {book.title}
          </Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {book.author} · {book.category}
          </Text>

          <View style={styles.cycleBadgeRow}>
            <View style={styles.cycleBadge}>
              <Text style={styles.cycleBadgeText}>{book.readingCycle}. Okuma Turu</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>
                {book.status === "reading"
                  ? "Okunuyor"
                  : book.status === "done"
                    ? "Tamamlandı"
                    : book.status === "planned"
                      ? "Okunacak"
                      : "Ara verildi"}
              </Text>
            </View>
          </View>

          {/* 1 - 5 Yıldız Puanlama */}
          <View style={styles.ratingSection}>
            <Text style={styles.ratingLabel}>Değerlendir:</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(star => {
                const isFilled = star <= book.rating;
                return (
                  <Pressable
                    key={star}
                    accessibilityRole="button"
                    accessibilityLabel={`${star} yıldız`}
                    hitSlop={8}
                    onPress={() => onRateBook(book.id, star)}
                    style={styles.starBtn}
                  >
                    <Ionicons
                      name={isFilled ? "star" : "star-outline"}
                      size={20}
                      color={isFilled ? mobileTheme.colors.accentText : mobileTheme.colors.textMuted}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* 2. İlerleme & Bitiş Öngörüsü Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardHeading}>Okuma İlerlemesi</Text>
          <Text style={styles.percentText}>%{percent}</Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.pageMetaText}>
            <Text style={styles.pageMetaStrong}>{book.currentPage}</Text> / {book.totalPages} sayfa
          </Text>
          <Text style={styles.daysLeftText}>
            {remaining > 0 ? `~${daysLeft} günde biter (${pace} sf/gün)` : "Tamamlandı 🎉"}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          {book.status === "done" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yeni okuma turu başlat"
              onPress={() => onNewCycle(book.id)}
              style={({ pressed }) => [styles.primaryActionBtn, pressed && styles.pressed]}
            >
              <Ionicons name="refresh" size={16} color={mobileTheme.colors.onPrimary} />
              <Text style={styles.primaryActionText}>Yeni Okuma Turu Başlat</Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="10 sayfa ilerle"
                onPress={() => onAddPages(book.id, 10)}
                style={({ pressed }) => [styles.primaryActionBtn, pressed && styles.pressed]}
              >
                <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
                <Text style={styles.primaryActionText}>+10 Sayfa Kaydet</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kitabı tamamla"
                onPress={() => onAddPages(book.id, remaining)}
                style={({ pressed }) => [styles.secondaryActionBtn, pressed && styles.pressed]}
              >
                <Ionicons name="checkmark" size={16} color={mobileTheme.colors.text} />
                <Text style={styles.secondaryActionText}>Bitir</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>

      {/* 3. Seans Geçmişi Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleGroup}>
            <Ionicons name="time-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.cardHeading}>Okuma Seansları</Text>
          </View>
          <Text style={styles.sessionCountBadge}>{book.sessions.length} kayıt</Text>
        </View>

        {book.sessions.length === 0 ? (
          <Text style={styles.emptySessionsText}>Henüz bu kitaba ait okuma seansı kaydedilmedi.</Text>
        ) : (
          <View style={styles.sessionsList}>
            {book.sessions.map(s => (
              <View key={s.id} style={styles.sessionRow}>
                <View style={styles.sessionLeft}>
                  <Text style={styles.sessionDate}>{s.dateLabel}</Text>
                  <Text style={styles.sessionRange}>{s.pageRange}</Text>
                </View>
                <View style={styles.sessionRight}>
                  <Text style={styles.sessionPages}>+{s.pagesRead} sf</Text>
                  <Text style={styles.sessionDuration}>{s.durationMinutes} dk</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
    paddingBottom: 24,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 2,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: 6,
  },
  backBtnText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  headerTitle: {
    ...mobileTheme.type.subheading,
    color: mobileTheme.colors.text,
  },
  headerPlaceholder: {
    width: 60,
  },
  heroCard: {
    flexDirection: "row",
    gap: 14,
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  bookTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  cycleBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  cycleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  cycleBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  statusBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  ratingSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },
  ratingLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  starBtn: {
    padding: 2,
  },
  card: {
    padding: 14,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardHeading: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  percentText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pageMetaText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  pageMetaStrong: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  daysLeftText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  primaryActionBtn: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 14,
  },
  primaryActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  secondaryActionBtn: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 16,
  },
  secondaryActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  sessionCountBadge: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  emptySessionsText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    paddingVertical: 8,
  },
  sessionsList: {
    gap: 8,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  sessionLeft: {
    gap: 2,
  },
  sessionDate: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  sessionRange: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  sessionRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  sessionPages: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primaryDeep,
    fontVariant: ["tabular-nums"],
  },
  sessionDuration: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.75,
  },
}));
