import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  TodayCircularClockDialCard,
  TodayContextualRoutineCard,
  TodayDeepVsShallowRatioCard,
  TodayDynamicIslandNowNextCard,
  TodayEnergyBiorhythmCurveCard,
  TodayGanttBlockFlowCard,
  TodayHourlyTimelineChartCard,
  TodayMicroBreaksRegenCard,
  TodayQuickVoiceThoughtCard,
  TodaySmartRescheduleCard,
} from "@/features/test3/widgets";
import { mobileTheme, themedStyles } from "@/theme";

type ViewMode = "all" | "timeline" | "rhythm";

interface ModeOption {
  key: ViewMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  desc: string;
}

const MODES: ModeOption[] = [
  {
    key: "all",
    label: "Tüm Vitrin",
    icon: "grid-outline",
    desc: "10 Gün Akışı & Çizelge Widgetı",
  },
  {
    key: "timeline",
    label: "Saatlik Akış",
    icon: "time-outline",
    desc: "Zaman Çizelgesi & Gantt Blokları",
  },
  {
    key: "rhythm",
    label: "Ritim & Zihin",
    icon: "pulse-outline",
    desc: "Bioritim, Mola & Rutinler",
  },
];

export function Test3Screen() {
  const [selectedMode, setSelectedMode] = useState<ViewMode>("all");

  return (
    <Screen>
      <ScreenHeader title="Bugün Çizelgeleri" subtitle="Zaman blokları, sirkadiyen ritim ve canlı gün akışı" />

      {/* Başlık ve Mod Seçici Kartı */}
      <Card>
        <View style={styles.headerInfoRow}>
          <View style={styles.headerBadge}>
            <Ionicons name="speedometer-outline" size={20} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerTitle}>Bugün Sayfası Tasarım Laboratuvarı</Text>
            <Text style={styles.headerSubtitle}>
              Saatlik zaman çizgileri, 24 saat kadranı, biyolojik enerji eğrileri, Now/Next mini kokpiti ve zihin
              araçları.
            </Text>
          </View>
        </View>

        {/* Görünüm Modu Seçici Sekmeler (Min 48dp) */}
        <View style={styles.modeSelector}>
          {MODES.map(mode => {
            const isSelected = selectedMode === mode.key;
            return (
              <Pressable
                key={mode.key}
                style={[styles.modeTab, isSelected && styles.modeTabActive]}
                onPress={() => setSelectedMode(mode.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${mode.label}: ${mode.desc}`}
              >
                <Ionicons
                  name={mode.icon}
                  size={18}
                  color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
                <Text style={[styles.modeLabel, isSelected && styles.modeLabelActive]}>{mode.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* --- GÖRÜNÜM 1: TÜM VİTRİN --- */}
      {selectedMode === "all" && (
        <View style={styles.sectionStack}>
          {/* Çizelgeler & Zaman Akışı Bölümü */}
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionHeading}>1. ZAMAN AKIŞI & GÜN ÇİZELGELERİ</Text>
          </View>
          <TodayHourlyTimelineChartCard />
          <TodayGanttBlockFlowCard />
          <TodayCircularClockDialCard />

          {/* Dinamik Kokpit & Düzenleme Bölümü */}
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionHeading}>2. CANLI KOKPİT & AKILLI YÖNETİM</Text>
          </View>
          <TodayDynamicIslandNowNextCard />
          <TodaySmartRescheduleCard />

          {/* Ritim, Bilişsel Yük & Rutinler Bölümü */}
          <View style={styles.sectionDivider}>
            <Text style={styles.sectionHeading}>3. BİYORİTİM, DERİN ODAK & YENİLENME</Text>
          </View>
          <TodayEnergyBiorhythmCurveCard />
          <TodayDeepVsShallowRatioCard />
          <TodayMicroBreaksRegenCard />
          <TodayContextualRoutineCard />
          <TodayQuickVoiceThoughtCard />
        </View>
      )}

      {/* --- GÖRÜNÜM 2: SAATLİK AKIŞ --- */}
      {selectedMode === "timeline" && (
        <View style={styles.sectionStack}>
          <TodayDynamicIslandNowNextCard />
          <TodayHourlyTimelineChartCard />
          <TodayGanttBlockFlowCard />
          <TodaySmartRescheduleCard />
        </View>
      )}

      {/* --- GÖRÜNÜM 3: RİTİM & ZİHİN --- */}
      {selectedMode === "rhythm" && (
        <View style={styles.sectionStack}>
          <TodayEnergyBiorhythmCurveCard />
          <TodayCircularClockDialCard />
          <TodayDeepVsShallowRatioCard />
          <TodayMicroBreaksRegenCard />
          <TodayContextualRoutineCard />
          <TodayQuickVoiceThoughtCard />
        </View>
      )}
    </Screen>
  );
}

const styles = themedStyles(() => ({
  headerInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  headerBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: mobileTheme.colors.textMuted,
  },
  modeSelector: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    gap: 6,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    gap: 6,
    paddingHorizontal: 4,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
  },
  modeLabel: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  modeLabelActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  sectionStack: {
    gap: 16,
  },
  sectionDivider: {
    marginTop: 8,
    marginBottom: -4,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.primary,
  },
}));
