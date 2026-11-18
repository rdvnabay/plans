import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import type { ModuleKey } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";
import { AreasEditSheet } from "./AreasEditSheet";
import { buildAreaDisplayItems, DEFAULT_PINNED_KEYS, type AreaDisplayItem } from "./areasData";
import { OtherAreaGridCard } from "./OtherAreaGridCard";
import { PinnedAreaCard } from "./PinnedAreaCard";

const INITIAL_PRAYERS = 3;
const INITIAL_READ_PAGES = 142;
const TOTAL_BOOK_PAGES = 320;

/**
 * Alanlar ekranı: sabitlenen gelişim modülleri (tam genişlikli ilerleme/durum kartları)
 * ve diğer modüller (2 sütunlu hızlı erişim ızgarası).
 */
export function TestHubScreen() {
  const [pinnedKeys, setPinnedKeys] = useState<ReadonlySet<ModuleKey>>(() => new Set(DEFAULT_PINNED_KEYS));
  const [hiddenKeys, setHiddenKeys] = useState<ReadonlySet<ModuleKey>>(() => new Set());
  const [completedPrayers, setCompletedPrayers] = useState(INITIAL_PRAYERS);
  const [readPages, setReadPages] = useState(INITIAL_READ_PAGES);
  const [workoutDoneToday, setWorkoutDoneToday] = useState(false);
  const [editSheetOpen, setEditSheetOpen] = useState(false);
  const [toast, setToast] = useState<UndoToastState>(null);

  const allItems = buildAreaDisplayItems({
    completedPrayers,
    readPages,
    totalPages: TOTAL_BOOK_PAGES,
    workoutDoneToday,
  });

  const visibleItems = allItems.filter(item => !hiddenKeys.has(item.key));
  const pinnedItems = visibleItems.filter(item => pinnedKeys.has(item.key));
  const otherItems = visibleItems.filter(item => !pinnedKeys.has(item.key));

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    AccessibilityInfo.announceForAccessibility(message);
    setToast({ id: String(Date.now()), message, onUndo });
  }, []);

  const handleOpenArea = useCallback((item: AreaDisplayItem) => {
    router.push(item.route);
  }, []);

  const handleQuickAction = useCallback(
    (item: AreaDisplayItem) => {
      if (item.key === "islam" && completedPrayers < 5) {
        const prev = completedPrayers;
        const next = Math.min(5, prev + 1);
        setCompletedPrayers(next);
        showToast(`İslami gelişim: ${next}/5 vakit işaretlendi.`, () => setCompletedPrayers(prev));
        return;
      }
      if (item.key === "library" && readPages < TOTAL_BOOK_PAGES) {
        const prev = readPages;
        const next = Math.min(TOTAL_BOOK_PAGES, prev + 10);
        setReadPages(next);
        showToast(`Kitaplar: ${next} / ${TOTAL_BOOK_PAGES} sayfa kaydedildi.`, () => setReadPages(prev));
        return;
      }
      if (item.key === "sports" && !workoutDoneToday) {
        setWorkoutDoneToday(true);
        showToast("Spor: Bugünkü antrenman kaydedildi.", () => setWorkoutDoneToday(false));
        return;
      }
      router.push(item.route);
    },
    [completedPrayers, readPages, showToast, workoutDoneToday]
  );

  const handleTogglePin = useCallback((key: ModuleKey) => {
    setPinnedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleToggleHidden = useCallback((key: ModuleKey) => {
    setHiddenKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  return (
    <View style={styles.root}>
      <Screen>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text accessibilityRole="header" style={styles.headerTitle}>
              Alanlar
            </Text>
            <Text style={styles.headerSubtitle}>Gelişim ve takip modülleri</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Alanları düzenle"
            onPress={() => setEditSheetOpen(true)}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Ionicons name="pencil-outline" size={16} color={mobileTheme.colors.text} />
            <Text style={styles.editButtonText}>Düzenle</Text>
          </Pressable>
        </View>

        {visibleItems.length === 0 ? (
          <EmptyState
            icon="apps-outline"
            title="Açık alan yok"
            message="Takip etmek istediğin gelişim modüllerini seçerek ekranına ekleyebilirsin."
            actionLabel="Alan ekle"
            onAction={() => setEditSheetOpen(true)}
          />
        ) : (
          <View style={styles.sections}>
            {pinnedItems.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text accessibilityRole="header" style={styles.sectionLabel}>
                  Sabitlenenler
                </Text>
                <View style={styles.pinnedList}>
                  {pinnedItems.map(item => (
                    <PinnedAreaCard
                      key={item.key}
                      item={item}
                      onOpenArea={handleOpenArea}
                      onQuickAction={handleQuickAction}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.sectionBlock}>
              <Text accessibilityRole="header" style={styles.sectionLabel}>
                Diğer alanlar
              </Text>
              <View style={styles.grid}>
                {otherItems.map(item => (
                  <OtherAreaGridCard
                    key={item.key}
                    item={item}
                    onOpenArea={handleOpenArea}
                    onQuickAction={handleQuickAction}
                  />
                ))}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Alan ekle"
                  onPress={() => setEditSheetOpen(true)}
                  style={({ pressed }) => [styles.addAreaCard, pressed && styles.pressed]}
                >
                  <Ionicons name="add" size={22} color={mobileTheme.colors.textSecondary} />
                  <Text style={styles.addAreaText}>Alan ekle</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </Screen>

      <AreasEditSheet
        visible={editSheetOpen}
        items={allItems}
        pinnedKeys={pinnedKeys}
        hiddenKeys={hiddenKeys}
        onClose={() => setEditSheetOpen(false)}
        onTogglePin={handleTogglePin}
        onToggleHidden={handleToggleHidden}
      />

      <UndoToast toast={toast} onDismiss={() => setToast(null)} bottomOffset={mobileTheme.spacing.md} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: mobileTheme.spacing.xxs,
  },
  headerTitle: {
    ...mobileTheme.type.display,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: mobileTheme.touchTarget.min,
    paddingHorizontal: mobileTheme.spacing.md,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  editButtonText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  sections: {
    gap: 18,
  },
  sectionBlock: {
    gap: mobileTheme.spacing.sm,
  },
  sectionLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textMuted,
    paddingHorizontal: mobileTheme.spacing.xs,
  },
  pinnedList: {
    gap: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  addAreaCard: {
    width: "48.4%",
    flexGrow: 1,
    minHeight: 108,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 12,
  },
  addAreaText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.8,
  },
}));
