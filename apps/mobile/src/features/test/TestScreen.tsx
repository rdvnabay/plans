import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  PanoAiWeeklyAdvisorCard,
  PanoExecutiveCockpitCard,
  PanoGoalPaceTrackerCard,
  PanoLifeBalanceRadarCard,
  PanoMultiDomainKpiCard,
  TodayContextualRoutineCard,
  TodayDailyQuoteCard,
  TodayEnergyMoodCard,
  TodayEveningReflectionCard,
  TodayHabitStreakCard,
  TodayMicroBreaksRegenCard,
  TodayProgressHeroCard,
  TodayQuickVoiceThoughtCard,
  TodaySmartAssistantCard,
  TodayWaterTrackerCard,
} from "@/features/test/widgets";
import { mobileTheme, themedStyles } from "@/theme";

type MainSection = "today" | "pano" | "routines";
type TodayFilterCategory = "all" | "focus" | "habits" | "insights";
type PanoMode = "showroom" | "bentoPro" | "cockpit";
type PanoFilterCategory = "all" | "balance" | "goals" | "metrics";

interface SectionTabOption {
  key: MainSection;
  title: string;
  badge: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const SECTION_TABS: SectionTabOption[] = [
  { key: "today", title: "Bugün Vitrini", badge: "7", icon: "sunny-outline" },
  { key: "pano", title: "Pano Laboratuvarı", badge: "5", icon: "analytics-outline" },
  { key: "routines", title: "Rutin & Mola", badge: "3", icon: "pulse-outline" },
];

/**
 * Birleşik Test & Tasarım Laboratuvarı:
 * Bugün, Pano ve Rutin/Mola alanlarına ait tüm prototip widget ve sayfa tasarımları tek sekmede gruplanmıştır.
 */
export function TestScreen() {
  const [activeSection, setActiveSection] = useState<MainSection>("today");

  // Bugün Vitrini State
  const [todayFilter, setTodayFilter] = useState<TodayFilterCategory>("all");
  const [todayFavs, setTodayFavs] = useState<Record<string, boolean>>({});

  // Pano Vitrini State
  const [panoMode, setPanoMode] = useState<PanoMode>("showroom");
  const [panoFilter, setPanoFilter] = useState<PanoFilterCategory>("all");
  const [panoFavs, setPanoFavs] = useState<Record<string, boolean>>({});

  const toggleTodayFav = (id: string) => {
    setTodayFavs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePanoFav = (id: string) => {
    setPanoFavs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const todayFavCount = Object.values(todayFavs).filter(Boolean).length;
  const panoFavCount = Object.values(panoFavs).filter(Boolean).length;

  return (
    <Screen>
      <ScreenHeader
        showBack
        title="Tasarım Laboratuvarı"
        subtitle="Bugün, Pano ve Rutin widget prototipleri tek çatı altında."
      />

      {/* Ana Bölüm Seçici (Segmented Switcher) */}
      <View style={styles.sectionSelector}>
        {SECTION_TABS.map(tab => {
          const isActive = activeSection === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${tab.title} (${tab.badge} widget)`}
              onPress={() => setActiveSection(tab.key)}
              style={[styles.sectionTab, isActive && styles.sectionTabActive]}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.sectionTabText, isActive && styles.sectionTabTextActive]}>{tab.title}</Text>
              <View style={[styles.tabBadge, isActive && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, isActive && styles.tabBadgeTextActive]}>{tab.badge}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* ======================================================== */}
      {/* 1. BÖLÜM: BUGÜN VİTRİNİ                                  */}
      {/* ======================================================== */}
      {activeSection === "today" && (
        <View style={styles.sectionBody}>
          {/* Bilgi Banner */}
          <View style={styles.infoBanner}>
            <View style={styles.infoLeft}>
              <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.infoText}>7 Prototip Vitrinde</Text>
            </View>
            <View style={styles.favoriteBadge}>
              <Ionicons
                name={todayFavCount > 0 ? "heart" : "heart-outline"}
                size={14}
                color={mobileTheme.colors.primary}
              />
              <Text style={styles.favoriteText}>{todayFavCount} Beğenildi</Text>
            </View>
          </View>

          {/* Kategori Filtresi */}
          <View style={styles.filterRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tüm widget'ları göster"
              onPress={() => setTodayFilter("all")}
              style={[styles.filterChip, todayFilter === "all" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, todayFilter === "all" && styles.filterChipTextActive]}>
                Tümü (7)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="İlerleme ve aktif odak"
              onPress={() => setTodayFilter("focus")}
              style={[styles.filterChip, todayFilter === "focus" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, todayFilter === "focus" && styles.filterChipTextActive]}>
                İlerleme & Odak (1)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Alışkanlıklar ve sağlık"
              onPress={() => setTodayFilter("habits")}
              style={[styles.filterChip, todayFilter === "habits" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, todayFilter === "habits" && styles.filterChipTextActive]}>
                Alışkanlık & Sağlık (3)
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="İçgörüler ve akşam muhasebesi"
              onPress={() => setTodayFilter("insights")}
              style={[styles.filterChip, todayFilter === "insights" && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, todayFilter === "insights" && styles.filterChipTextActive]}>
                İçgörü & Kapanış (3)
              </Text>
            </Pressable>
          </View>

          {/* Widget Kartları */}
          <View style={styles.widgetContainer}>
            {(todayFilter === "all" || todayFilter === "focus") && (
              <WidgetWrapper
                tag="HERO #1"
                title="Günün İlerlemesi & Momentum"
                isFav={!!todayFavs.progressHero}
                onToggle={() => toggleTodayFav("progressHero")}
              >
                <TodayProgressHeroCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "habits") && (
              <WidgetWrapper
                tag="ALIŞKANLIK #6"
                title="Günlük Mikro Alışkanlıklar Listesi"
                isFav={!!todayFavs.habits}
                onToggle={() => toggleTodayFav("habits")}
              >
                <TodayHabitStreakCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "habits") && (
              <WidgetWrapper
                tag="MOD #7"
                title="Enerji Seviyesi & Ruh Hali"
                isFav={!!todayFavs.energyMood}
                onToggle={() => toggleTodayFav("energyMood")}
              >
                <TodayEnergyMoodCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "habits") && (
              <WidgetWrapper
                tag="SAĞLIK #8"
                title="8 Bardaklık Hidrasyon Takibi"
                isFav={!!todayFavs.waterTracker}
                onToggle={() => toggleTodayFav("waterTracker")}
              >
                <TodayWaterTrackerCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "insights") && (
              <WidgetWrapper
                tag="İLHAM #9"
                title="Günün Sözü & Farkındalık"
                isFav={!!todayFavs.quote}
                onToggle={() => toggleTodayFav("quote")}
              >
                <TodayDailyQuoteCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "insights") && (
              <WidgetWrapper
                tag="YAPAY ZEKA #10"
                title="Günün Asistanı & Akıllı İçgörüler"
                isFav={!!todayFavs.assistant}
                onToggle={() => toggleTodayFav("assistant")}
              >
                <TodaySmartAssistantCard />
              </WidgetWrapper>
            )}

            {(todayFilter === "all" || todayFilter === "insights") && (
              <WidgetWrapper
                tag="KAPANIŞ #11"
                title="Akşam Muhasebesi & Günü Kapatma"
                isFav={!!todayFavs.reflection}
                onToggle={() => toggleTodayFav("reflection")}
              >
                <TodayEveningReflectionCard />
              </WidgetWrapper>
            )}
          </View>
        </View>
      )}

      {/* ======================================================== */}
      {/* 2. BÖLÜM: PANO LABORATUVARI                              */}
      {/* ======================================================== */}
      {activeSection === "pano" && (
        <View style={styles.sectionBody}>
          {/* Sayfa Düzeni / Mod Seçici */}
          <View style={styles.modeSelector}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Widget Vitrini Görünümü"
              onPress={() => setPanoMode("showroom")}
              style={[styles.modeTab, panoMode === "showroom" && styles.modeTabActive]}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={panoMode === "showroom" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.modeTabText, panoMode === "showroom" && styles.modeTabTextActive]}>
                Widget Vitrini
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bento Pro Sayfası Görünümü"
              onPress={() => setPanoMode("bentoPro")}
              style={[styles.modeTab, panoMode === "bentoPro" && styles.modeTabActive]}
            >
              <Ionicons
                name="layers-outline"
                size={14}
                color={panoMode === "bentoPro" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.modeTabText, panoMode === "bentoPro" && styles.modeTabTextActive]}>Bento Pro</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Yönetici Kokpiti Görünümü"
              onPress={() => setPanoMode("cockpit")}
              style={[styles.modeTab, panoMode === "cockpit" && styles.modeTabActive]}
            >
              <Ionicons
                name="analytics-outline"
                size={14}
                color={panoMode === "cockpit" ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.modeTabText, panoMode === "cockpit" && styles.modeTabTextActive]}>Kokpit</Text>
            </Pressable>
          </View>

          {/* PANO MOD 1: Widget Vitrini */}
          {panoMode === "showroom" && (
            <>
              <View style={styles.infoBanner}>
                <View style={styles.infoLeft}>
                  <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
                  <Text style={styles.infoText}>5 Profesyonel Widget</Text>
                </View>
                <View style={styles.favoriteBadge}>
                  <Ionicons
                    name={panoFavCount > 0 ? "heart" : "heart-outline"}
                    size={14}
                    color={mobileTheme.colors.primary}
                  />
                  <Text style={styles.favoriteText}>{panoFavCount} Seçildi</Text>
                </View>
              </View>

              {/* Kategori Filtresi */}
              <View style={styles.filterRow}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tüm widget'ları göster"
                  onPress={() => setPanoFilter("all")}
                  style={[styles.filterChip, panoFilter === "all" && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, panoFilter === "all" && styles.filterChipTextActive]}>
                    Tümü (5)
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Denge ve kokpit widget'ları"
                  onPress={() => setPanoFilter("balance")}
                  style={[styles.filterChip, panoFilter === "balance" && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, panoFilter === "balance" && styles.filterChipTextActive]}>
                    Denge & Kokpit (2)
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Hedef ve eylem widget'ları"
                  onPress={() => setPanoFilter("goals")}
                  style={[styles.filterChip, panoFilter === "goals" && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, panoFilter === "goals" && styles.filterChipTextActive]}>
                    Hedef & Tempo (1)
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Metrik ve yapay zeka tavsiyeleri"
                  onPress={() => setPanoFilter("metrics")}
                  style={[styles.filterChip, panoFilter === "metrics" && styles.filterChipActive]}
                >
                  <Text style={[styles.filterChipText, panoFilter === "metrics" && styles.filterChipTextActive]}>
                    Metrik & AI (2)
                  </Text>
                </Pressable>
              </View>

              {/* Widget Listesi */}
              <View style={styles.widgetContainer}>
                {(panoFilter === "all" || panoFilter === "balance") && (
                  <WidgetWrapper
                    tag="DENGE #1"
                    title="6 Alan Yaşam Dengesi Skoru"
                    isFav={!!panoFavs.lifeBalance}
                    onToggle={() => togglePanoFav("lifeBalance")}
                  >
                    <PanoLifeBalanceRadarCard />
                  </WidgetWrapper>
                )}

                {(panoFilter === "all" || panoFilter === "balance") && (
                  <WidgetWrapper
                    tag="KOKPİT #2"
                    title="Yönetici Kokpiti & Momentum"
                    isFav={!!panoFavs.cockpit}
                    onToggle={() => togglePanoFav("cockpit")}
                  >
                    <PanoExecutiveCockpitCard />
                  </WidgetWrapper>
                )}

                {(panoFilter === "all" || panoFilter === "goals") && (
                  <WidgetWrapper
                    tag="TEMPO #5"
                    title="Hedef Temposu & Milestone Takibi"
                    isFav={!!panoFavs.goalPace}
                    onToggle={() => togglePanoFav("goalPace")}
                  >
                    <PanoGoalPaceTrackerCard />
                  </WidgetWrapper>
                )}

                {(panoFilter === "all" || panoFilter === "metrics") && (
                  <WidgetWrapper
                    tag="CANLI #8"
                    title="6 Alan Canlı Metrik Paneli"
                    isFav={!!panoFavs.multiKpi}
                    onToggle={() => togglePanoFav("multiKpi")}
                  >
                    <PanoMultiDomainKpiCard />
                  </WidgetWrapper>
                )}

                {(panoFilter === "all" || panoFilter === "metrics") && (
                  <WidgetWrapper
                    tag="YAPAY ZEKA #9"
                    title="Gelişim Danışmanı & AI Haftalık Karnesi"
                    isFav={!!panoFavs.aiAdvisor}
                    onToggle={() => togglePanoFav("aiAdvisor")}
                  >
                    <PanoAiWeeklyAdvisorCard />
                  </WidgetWrapper>
                )}
              </View>
            </>
          )}

          {/* PANO MOD 2: Bento Pro */}
          {panoMode === "bentoPro" && (
            <View style={styles.pageLayoutContainer}>
              <View style={styles.pageHeaderBanner}>
                <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
                <Text style={styles.pageHeaderText}>
                  Bento Pro Kompozisyonu: Asimetrik kartlar & anında mikro aksiyonlar.
                </Text>
              </View>

              <PanoExecutiveCockpitCard />
              <PanoMultiDomainKpiCard />
              <PanoLifeBalanceRadarCard />
              <PanoAiWeeklyAdvisorCard />
            </View>
          )}

          {/* PANO MOD 3: Kokpit */}
          {panoMode === "cockpit" && (
            <View style={styles.pageLayoutContainer}>
              <View style={styles.pageHeaderBanner}>
                <Ionicons name="analytics" size={16} color={mobileTheme.colors.primary} />
                <Text style={styles.pageHeaderText}>
                  Yönetici Kokpiti Kompozisyonu: Veri yoğunluklu derinlemesine analiz.
                </Text>
              </View>

              <PanoExecutiveCockpitCard />
              <PanoLifeBalanceRadarCard />
              <PanoGoalPaceTrackerCard />
            </View>
          )}
        </View>
      )}

      {/* ======================================================== */}
      {/* 3. BÖLÜM: RUTİN & MOLA (ESKİ TEST 3)                     */}
      {/* ======================================================== */}
      {activeSection === "routines" && (
        <View style={styles.sectionBody}>
          <Card>
            <View style={styles.routineHeaderRow}>
              <View style={styles.routineBadge}>
                <Ionicons name="pulse" size={20} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.routineTextWrap}>
                <Text style={styles.routineTitle}>Rutinler, Mola & Zihin</Text>
                <Text style={styles.routineSubtitle}>
                  Mikro molalar, bağlamsal rutinler ve hızlı düşünce yakalama araçları.
                </Text>
              </View>
            </View>
          </Card>

          <View style={styles.widgetContainer}>
            <TodayMicroBreaksRegenCard />
            <TodayContextualRoutineCard />
            <TodayQuickVoiceThoughtCard />
          </View>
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
          accessibilityLabel={isFav ? "Beğeniyi kaldır" : "Widget'ı beğen"}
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
  sectionSelector: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 4,
    marginBottom: 4,
  },
  sectionTab: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: mobileTheme.radius.full,
    paddingHorizontal: 8,
  },
  sectionTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  sectionTabText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  sectionTabTextActive: {
    color: mobileTheme.colors.onPrimary,
    fontWeight: "700",
  },
  tabBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  tabBadgeActive: {
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  tabBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  tabBadgeTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  sectionBody: {
    gap: 16,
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
    minHeight: 48,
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
  routineHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  routineBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  routineTextWrap: {
    flex: 1,
  },
  routineTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 2,
  },
  routineSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    lineHeight: 16,
  },
}));
