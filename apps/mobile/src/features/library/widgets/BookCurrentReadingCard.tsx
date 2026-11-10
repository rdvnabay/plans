import { useCallback, useRef, useState, type ComponentRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  ScrollView,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Card } from "@/components/ui/Card";
import { BookCover } from "@/features/library/BookCover";
import { mobileTheme, themedStyles } from "@/theme";

export type ReadingBookItem = {
  id: string;
  title: string;
  author?: string | null;
  currentPage: number;
  totalPages: number;
};

export type BookCurrentReadingCardProps = {
  books?: readonly ReadingBookItem[];
  onSelectBook?: (book: ReadingBookItem) => void;
  title?: string;
  author?: string;
  currentPage?: number;
  totalPages?: number;
  onUpdatePress?: () => void;
};

export function BookCurrentReadingCard({
  books,
  onSelectBook,
  title = "Kitap",
  author = "Yazar",
  currentPage = 0,
  totalPages = 100,
  onUpdatePress,
}: BookCurrentReadingCardProps) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const programmaticScrollRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideWidth, setSlideWidth] = useState(0);

  const fallbackItem: ReadingBookItem = { id: "single-book", title, author, currentPage, totalPages };
  const items: readonly ReadingBookItem[] = books && books.length > 0 ? books : [fallbackItem];

  const safeIndex = Math.min(activeIndex, Math.max(items.length - 1, 0));
  const activeBook = items[safeIndex] ?? fallbackItem;
  const activePercent = toPercent(activeBook.currentPage, activeBook.totalPages);
  const isMulti = items.length > 1;

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const measured = Math.round(event.nativeEvent.layout.width);
    if (measured > 0) {
      setSlideWidth(prev => (prev !== measured ? measured : prev));
    }
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (programmaticScrollRef.current || slideWidth <= 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.round(offsetX / slideWidth);
      if (nextIndex >= 0 && nextIndex < items.length && nextIndex !== safeIndex) {
        setActiveIndex(nextIndex);
      }
    },
    [slideWidth, items.length, safeIndex]
  );

  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= items.length) return;
      programmaticScrollRef.current = true;
      setActiveIndex(targetIndex);
      if (slideWidth > 0) {
        scrollRef.current?.scrollTo({ x: targetIndex * slideWidth, animated: true });
      }
    },
    [items.length, slideWidth]
  );

  const handleTriggerBook = useCallback(
    (book: ReadingBookItem) => {
      if (onSelectBook) {
        onSelectBook(book);
      } else {
        onUpdatePress?.();
      }
    },
    [onSelectBook, onUpdatePress]
  );

  return (
    <Card style={styles.card}>
      {/* Üst Bilgi Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>ŞU AN OKUNUYOR</Text>
        </View>

        <View style={styles.headerBadges}>
          {isMulti ? (
            <View style={styles.counterBadge} accessibilityLabel={`${items.length} kitaptan ${safeIndex + 1}. kitap`}>
              <Text style={styles.counterText}>
                {safeIndex + 1} / {items.length}
              </Text>
            </View>
          ) : null}
          <View style={styles.pctBadge}>
            <Text style={styles.pctText}>%{activePercent}</Text>
          </View>
        </View>
      </View>

      {/* Tek Kart İçi Yatay Kaydırılabilir Kitap Slaytları */}
      <View onLayout={handleLayout} style={styles.viewport}>
        {isMulti && slideWidth > 0 ? (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            bounces={false}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            onScrollBeginDrag={() => {
              programmaticScrollRef.current = false;
            }}
            onScroll={handleScroll}
            onMomentumScrollEnd={event => {
              programmaticScrollRef.current = false;
              handleScroll(event);
            }}
            scrollEventThrottle={16}
          >
            {items.map(item => (
              <View key={item.id} style={{ width: slideWidth }}>
                <BookSlide item={item} onPress={() => handleTriggerBook(item)} />
              </View>
            ))}
          </ScrollView>
        ) : (
          <BookSlide item={activeBook} onPress={() => handleTriggerBook(activeBook)} />
        )}
      </View>

      {/* Alt Gezinme & Güncelleme Satırı */}
      <View style={styles.actionRow}>
        {isMulti ? (
          <View style={styles.navControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki kitap"
              accessibilityState={{ disabled: safeIndex === 0 }}
              disabled={safeIndex === 0}
              hitSlop={8}
              onPress={() => goToSlide(safeIndex - 1)}
              style={({ pressed }) => [
                styles.navArrowBtn,
                safeIndex === 0 && styles.navArrowDisabled,
                pressed && safeIndex > 0 && styles.pressed,
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={16}
                color={safeIndex === 0 ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
              />
            </Pressable>

            <View style={styles.dotsRow}>
              {items.map((item, idx) => (
                <View key={item.id} style={[styles.dot, idx === safeIndex && styles.dotActive]} />
              ))}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sonraki kitap"
              accessibilityState={{ disabled: safeIndex >= items.length - 1 }}
              disabled={safeIndex >= items.length - 1}
              hitSlop={8}
              onPress={() => goToSlide(safeIndex + 1)}
              style={({ pressed }) => [
                styles.navArrowBtn,
                safeIndex >= items.length - 1 && styles.navArrowDisabled,
                pressed && safeIndex < items.length - 1 && styles.pressed,
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={16}
                color={safeIndex >= items.length - 1 ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
              />
            </Pressable>
          </View>
        ) : (
          <Text style={styles.hintText}>İlerlemeyi kaydetmek için dokun</Text>
        )}

        <Pressable
          style={({ pressed }) => [styles.detailBtn, pressed && styles.pressed]}
          hitSlop={8}
          onPress={() => handleTriggerBook(activeBook)}
          accessibilityRole="button"
          accessibilityLabel={`${activeBook.title} için ilerleme gir`}
        >
          <Ionicons name="create-outline" size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.detailBtnText}>İlerleme Gir</Text>
        </Pressable>
      </View>
    </Card>
  );
}

function BookSlide({ item, onPress }: { item: ReadingBookItem; onPress: () => void }) {
  const authorName = item.author?.trim() || "Bilinmeyen Yazar";
  const percent = toPercent(item.currentPage, item.totalPages);
  const remainingPages = Math.max(0, item.totalPages - item.currentPage);

  return (
    <View style={styles.slideContainer}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${authorName}, sayfa ${item.currentPage}/${item.totalPages}, yüzde ${percent}`}
        style={({ pressed }) => [styles.bookContent, pressed && styles.pressed]}
      >
        <BookCover title={item.title} author={authorName} size="sheet" />

        <View style={styles.bookInfo}>
          <Text numberOfLines={2} style={styles.bookTitle}>
            {item.title}
          </Text>
          <Text numberOfLines={1} style={styles.bookAuthor}>
            {authorName}
          </Text>

          <View style={styles.pagesRow}>
            <Text style={styles.pagesNumber}>
              {item.currentPage} <Text style={styles.pagesTotal}>/ {item.totalPages} sf</Text>
            </Text>
            <Text style={styles.remainingText}>
              {remainingPages > 0 ? `${remainingPages} sayfa kaldı` : "Tamamlandı"}
            </Text>
          </View>
        </View>
      </Pressable>

      <View style={styles.progressContainer}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
      </View>
    </View>
  );
}

function toPercent(currentPage: number, totalPages: number): number {
  return Math.min(Math.round((currentPage / Math.max(totalPages, 1)) * 100), 100);
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.primary,
  },
  liveText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    letterSpacing: 0.4,
  },
  headerBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  counterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  counterText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  pctBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  pctText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "800",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  viewport: {
    width: "100%",
    overflow: "hidden",
  },
  slideContainer: {
    gap: 14,
  },
  bookContent: {
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  bookInfo: {
    flex: 1,
    gap: 3,
  },
  bookTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    lineHeight: 21,
  },
  bookAuthor: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  pagesRow: {
    marginTop: 4,
    gap: 2,
  },
  pagesNumber: {
    ...mobileTheme.type.body,
    fontSize: 15,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  pagesTotal: {
    fontSize: 12,
    fontWeight: "500",
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  remainingText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  progressContainer: {
    gap: 4,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  navControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navArrowBtn: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  navArrowDisabled: {
    opacity: 0.4,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
  },
  dotActive: {
    width: 16,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  hintText: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  detailBtn: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  detailBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
}));
