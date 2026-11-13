import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { BOOK_STATUS, useLibrarySummary } from "@/features/library";
import { mobileTheme, themedStyles } from "@/theme";

/** Pano: en son okunan kitabın ilerlemesi; kitap yoksa kütüphaneye yönlendirir. */
export function DashboardBooksCard() {
  const summary = useLibrarySummary();
  const readingBooks = (summary.data?.books ?? [])
    .filter(item => item.status === BOOK_STATUS.reading)
    .sort((a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? ""));
  const book = readingBooks[0];
  const percent = book ? Math.round(book.progressPercentage) : 0;

  const failed = summary.isError;
  const offline = summary.fetchStatus === "paused";
  const title = failed ? "Yüklenemedi" : book ? book.title : summary.isPending ? "Yükleniyor…" : "Okunan kitap yok";
  const detail = failed
    ? "Bağlantını kontrol edip yeniden dene"
    : book
      ? `${book.author} · ${book.currentPage} / ${book.totalPages} sf`
      : offline
        ? "Çevrimdışısın; bağlantı gelince güncellenir"
        : "Okumaya başlamak için kitap ekle";

  const action = failed
    ? { label: "Yeniden dene", icon: "refresh" as const, onPress: () => void summary.refetch() }
    : book
      ? { label: "Okumaya devam et", icon: "play" as const, onPress: () => router.push("/library") }
      : { label: "Kitap ekle", icon: "add" as const, onPress: () => router.push("/library") };

  const cardLabel = failed
    ? "Kitaplar yüklenemedi. Kitaplar alanına git"
    : book
      ? `${book.title}, yüzde ${percent} okundu. Detayına git`
      : "Okunan kitap yok. Kitaplar alanına git";

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={cardLabel}
        onPress={() => router.push("/library")}
        style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
      >
        <View style={styles.topRow}>
          <View style={styles.iconCircle}>
            <Ionicons name="book-outline" size={16} color={mobileTheme.colors.primary} />
          </View>
          {book ? (
            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>%{percent}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.areaTitle}>KİTAPLAR</Text>
          <Text style={styles.bookTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[styles.author, book && styles.numeric]} numberOfLines={2}>
            {detail}
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${percent}%` }]} />
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={action.label}
        onPress={action.onPress}
        style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
      >
        <Ionicons name={action.icon} size={14} color={mobileTheme.colors.primary} />
        <Text style={styles.actionBtnText}>{action.label}</Text>
      </Pressable>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    flex: 1,
    padding: 14,
    justifyContent: "space-between",
    minHeight: 180,
  },
  pressable: {
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  progressBadgeText: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  infoWrap: {
    gap: 2,
  },
  areaTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  bookTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  author: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  numeric: {
    fontVariant: ["tabular-nums"],
  },
  progressTrack: {
    height: 5,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    marginTop: 2,
  },
  progressFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: mobileTheme.radius.full,
  },
  actionBtn: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  actionBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
