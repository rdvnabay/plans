import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  PanoAiWeeklyAdvisorCard,
  PanoExecutiveCockpitCard,
  PanoFocusDomainDistributionCard,
  PanoGoalPaceTrackerCard,
  PanoHabitConsistencyMatrixCard,
  PanoLifeBalanceRadarCard,
  PanoMultiDomainKpiCard,
  PanoQuickActionDockCard,
  PanoSmartPrioritiesCard,
  PanoWeeklyActivityHeatmapCard,
} from "@/features/test2/widgets";
import { mobileTheme, themedStyles } from "@/theme";

type PanoMode = "showroom" | "bentoPro" | "cockpit";
type FilterCategory = "all" | "balance" | "activity" | "goals" | "metrics";

/**
 * Test 2 Ekranı: Pano (Dashboard) için profesyonel widget vitrini ve alternatif sayfa düzenleri.
 */
export function Test2Screen() {
  const [mode, setMode] = useState<PanoMode>("showroom");
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string) => {
    setFavorites(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const favoriteCount = Object.values(favorites).filter(Boolean).length;

  return (
    <Screen>
      <ScreenHeader
        title="Pano Laboratuvarı"
        subtitle="Pano için tasarlanan profesyonel widget'lar ve alternatif sayfa düzenleri."
      />

      {/* Sayfa Düzeni / Mod Seçici */}
      <View style={styles.modeSelector}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Widget Vitrini Görünümü"
          onPress={() => setMode("showroom")}
          style={[styles.modeTab, mode === "showroom" && styles.modeTabActive]}
        >
          <Ionicons
            name="grid-outline"
            size={14}
            color={mode === "showroom" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.modeTabText, mode === "showroom" && styles.modeTabTextActive]}>Widget Vitrini</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bento Pro Sayfası Görünümü"
          onPress={() => setMode("bentoPro")}
          style={[styles.modeTab, mode === "bentoPro" && styles.modeTabActive]}
        >
          <Ionicons
            name="layers-outline"
            size={14}
            color={mode === "bentoPro" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.modeTabText, mode === "bentoPro" && styles.modeTabTextActive]}>Bento Pro Sayfası</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yönetici Kokpiti Görünümü"
          onPress={() => setMode("cockpit")}
          style={[styles.modeTab, mode === "cockpit" && styles.modeTabActive]}
        >
          <Ionicons
            name="analytics-outline"
            size={14}
            color={mode === "cockpit" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
          />
          <Text style={[styles.modeTabText, mode === "cockpit" && styles.modeTabTextActive]}>Yönetici Kokpiti</Text>
        </Pressable>
      </View>

      {/* 1. MOD: Widget Vitrini (Filtreli & Beğenili) */}
      {mode === "showroom" && (
        <>
          <View style={styles.infoBanner}>
            <View style={styles.infoLeft}>
              <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.infoText}>10 Profesyonel Widget</Text>
            </View>
            <View style={styles.favoriteBadge}>
              <Ionicons
                name={favoriteCount > 0 ? "heart" : "heart-outline"}
                size={14}
                color={mobileTheme.colors.primary}
              />
              <Text style={styles.favoriteText}>{favoriteCount} Seçildi</Text>
            </View>
          </View>

          {/* Kategori Filtresi */}
          <View style={styles.filterRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tüm widget'ları göster"
              onPress={() => setFilter("all")}
              style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>Tümü (10)</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Denge ve kokpit widget'ları"
              onPress={() => setFilter("balance")}
              style={[styles.filterChip, filter === "balance" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "balance" && styles.filterChipTextActive]}>
                Denge & Kokpit (2)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aktivite ve odak widget'ları"
              onPress={() => setFilter("activity")}
              style={[styles.filterChip, filter === "activity" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "activity" && styles.filterChipTextActive]}>
                Aktivite & Odak (2)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hedef ve eylem widget'ları"
              onPress={() => setFilter("goals")}
              style={[styles.filterChip, filter === "goals" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "goals" && styles.filterChipTextActive]}>
                Hedef & Eylem (3)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Metrik ve yapay zeka tavsiyeleri"
              onPress={() => setFilter("metrics")}
              style={[styles.filterChip, filter === "metrics" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, filter === "metrics" && styles.filterChipTextActive]}>
                Metrik & AI (3)
              </Text>
            </Pressable>
          </View>

          {/* Widget Kartları */}
          <View style={styles.widgetContainer}>
            {(filter === "all" || filter === "balance") && (
              <WidgetWrapper
                tag="DENGE #1"
                title="6 Alan Yaşam Dengesi Skoru"
                isFav={!!favorites.lifeBalance}
                onToggle={() => toggleFavorite("lifeBalance")}
              >
                <PanoLifeBalanceRadarCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "balance") && (
              <WidgetWrapper
                tag="KOKPİT #2"
                title="Yönetici Kokpiti & Momentum"
                isFav={!!favorites.cockpit}
                onToggle={() => toggleFavorite("cockpit")}
              >
                <PanoExecutiveCockpitCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "activity") && (
              <WidgetWrapper
                tag="MATRİS #3"
                title="7 Günlük Çoklu Alan Aktivite Haritası"
                isFav={!!favorites.activityHeatmap}
                onToggle={() => toggleFavorite("activityHeatmap")}
              >
                <PanoWeeklyActivityHeatmapCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "activity") && (
              <WidgetWrapper
                tag="DAĞILIM #4"
                title="Alan Bazlı Odaklanma Süre Dağılımı"
                isFav={!!favorites.focusDist}
                onToggle={() => toggleFavorite("focusDist")}
              >
                <PanoFocusDomainDistributionCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "goals") && (
              <WidgetWrapper
                tag="TEMPO #5"
                title="Hedef Temposu & Milestone Takibi"
                isFav={!!favorites.goalPace}
                onToggle={() => toggleFavorite("goalPace")}
              >
                <PanoGoalPaceTrackerCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "goals") && (
              <WidgetWrapper
                tag="DOCK #6"
                title="Sıfır Gezinmeyle Hızlı Eylem Rıhtımı"
                isFav={!!favorites.actionDock}
                onToggle={() => toggleFavorite("actionDock")}
              >
                <PanoQuickActionDockCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "goals") && (
              <WidgetWrapper
                tag="ÖNCELİK #7"
                title="Günün 3 Stratejik Önceliği"
                isFav={!!favorites.priorities}
                onToggle={() => toggleFavorite("priorities")}
              >
                <PanoSmartPrioritiesCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "metrics") && (
              <WidgetWrapper
                tag="CANLI #8"
                title="6 Alan Canlı Metrik Paneli"
                isFav={!!favorites.multiKpi}
                onToggle={() => toggleFavorite("multiKpi")}
              >
                <PanoMultiDomainKpiCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "metrics") && (
              <WidgetWrapper
                tag="YAPAY ZEKA #9"
                title="Gelişim Danışmanı & AI Haftalık Karnesi"
                isFav={!!favorites.aiAdvisor}
                onToggle={() => toggleFavorite("aiAdvisor")}
              >
                <PanoAiWeeklyAdvisorCard />
              </WidgetWrapper>
            )}

            {(filter === "all" || filter === "metrics") && (
              <WidgetWrapper
                tag="İSTİKRAR #10"
                title="Çapraz Alışkanlık Tutarlılık Skoru"
                isFav={!!favorites.habitMatrix}
                onToggle={() => toggleFavorite("habitMatrix")}
              >
                <PanoHabitConsistencyMatrixCard />
              </WidgetWrapper>
            )}
          </View>
        </>
      )}

      {/* 2. MOD: Bento Pro Tam Sayfa Düzeni */}
      {mode === "bentoPro" && (
        <View style={styles.pageLayoutContainer}>
          <View style={styles.pageHeaderBanner}>
            <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.pageHeaderText}>
              Bento Pro Kompozisyonu: Asimetrik kartlar & anında mikro aksiyonlar.
            </Text>
          </View>

          <PanoExecutiveCockpitCard />
          <PanoQuickActionDockCard />
          <PanoMultiDomainKpiCard />
          <PanoLifeBalanceRadarCard />
          <PanoSmartPrioritiesCard />
          <PanoAiWeeklyAdvisorCard />
        </View>
      )}

      {/* 3. MOD: Yönetici Kokpiti Analitik Sayfası */}
      {mode === "cockpit" && (
        <View style={styles.pageLayoutContainer}>
          <View style={styles.pageHeaderBanner}>
            <Ionicons name="analytics" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.pageHeaderText}>
              Yönetici Kokpiti Kompozisyonu: Veri yoğunluklu derinlemesine analiz.
            </Text>
          </View>

          <PanoExecutiveCockpitCard />
          <PanoLifeBalanceRadarCard />
          <PanoWeeklyActivityHeatmapCard />
          <PanoFocusDomainDistributionCard />
          <PanoGoalPaceTrackerCard />
          <PanoHabitConsistencyMatrixCard />
        </View>
      )}
    </Screen>
  );
}

function WidgetWrapper({
  tag,
  title,
  isFav,
  onToggle,
  children,
}: {
  tag: string;
  title: string;
  isFav: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapperHeader}>
        <View style={styles.wrapperHeaderLeft}>
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
          <Text style={styles.wrapperTitle} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFav ? "Beğeniyi kaldır" : "Widget'ı seç"}
          onPress={onToggle}
          style={[styles.favBtn, isFav && styles.favBtnActive]}
        >
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={16}
            color={isFav ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
          />
        </Pressable>
      </View>

      {children}
    </View>
  );
}

const styles = themedStyles(() => ({
  modeSelector: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.full,
    padding: 3,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: mobileTheme.radius.full,
    paddingHorizontal: 8,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  favoriteBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  favoriteText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  filterChipText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  filterChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  widgetContainer: {
    gap: 20,
    paddingBottom: 40,
  },
  wrapper: {
    gap: 8,
  },
  wrapperHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  wrapperHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  tagBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  tagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  wrapperTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  favBtn: {
    minHeight: 48,
    minWidth: 48,
    padding: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  favBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  pageLayoutContainer: {
    gap: 16,
    paddingBottom: 40,
  },
  pageHeaderBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pageHeaderText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.text,
    flex: 1,
    lineHeight: 18,
  },
}));
