import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { AREA_PROTOTYPE_SPECS } from "./mockData";
import { BentoEcosystemPrototype } from "./prototypes/BentoEcosystemPrototype";
import { FloatingDockPrototype } from "./prototypes/FloatingDockPrototype";
import { OrbitalRadarPrototype } from "./prototypes/OrbitalRadarPrototype";
import { PeekDrawerPrototype } from "./prototypes/PeekDrawerPrototype";
import { SkillTreePrototype } from "./prototypes/SkillTreePrototype";
import { SplitCategoryRailPrototype } from "./prototypes/SplitCategoryRailPrototype";
import { SpotlightCommandPrototype } from "./prototypes/SpotlightCommandPrototype";
import { StoryCirclesPrototype } from "./prototypes/StoryCirclesPrototype";
import { TimelineMatrixPrototype } from "./prototypes/TimelineMatrixPrototype";
import { WidgetStackPrototype } from "./prototypes/WidgetStackPrototype";
import type { AreaModuleKey, AreaPrototypeId } from "./types";

export function Test5Screen() {
  const [activePrototype, setActivePrototype] = useState<AreaPrototypeId>("bento");
  const [lastActionToast, setLastActionToast] = useState<string | null>(null);

  const activeSpec = AREA_PROTOTYPE_SPECS.find(s => s.id === activePrototype) ?? AREA_PROTOTYPE_SPECS[0];

  const handleAreaAction = (key: AreaModuleKey, action: string) => {
    setLastActionToast(`[${key.toUpperCase()}] "${action}" eylemi tetiklendi!`);
  };

  return (
    <Screen scrollable={false} horizontalPadding={0}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Üst Başlık & Açıklama */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="sparkles" size={20} color={mobileTheme.colors.primary} />
            <Text style={styles.headerTitle}>Alanlar & Erişim Deneyimi Laboratuvarı</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            Alanlar sayfasını ölü bir listeden çıkarıp widget, dock, çark ve spotlight ile zenginleştiren 10 özgün UX
            paradigması.
          </Text>
        </View>

        {/* Canlı Eylem Geri Bildirimi Toast'u */}
        {lastActionToast ? (
          <View style={styles.toastCard}>
            <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
            <Text style={styles.toastText} numberOfLines={2}>
              {lastActionToast}
            </Text>
            <Pressable onPress={() => setLastActionToast(null)} hitSlop={8}>
              <Ionicons name="close" size={16} color={mobileTheme.colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {/* 10 Prototip Yatay Seçici Tabs (Pills) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {AREA_PROTOTYPE_SPECS.map(spec => {
            const isActive = spec.id === activePrototype;
            return (
              <Pressable
                key={spec.id}
                accessibilityRole="button"
                accessibilityLabel={spec.label}
                onPress={() => setActivePrototype(spec.id)}
                style={[styles.selectorPill, isActive && styles.selectorPillActive]}
              >
                <Ionicons
                  name={spec.icon}
                  size={15}
                  color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textSecondary}
                />
                <Text style={[styles.selectorLabel, isActive && styles.selectorLabelActive]}>{spec.label}</Text>
                <View style={[styles.badge, isActive && styles.badgeActive]}>
                  <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>{spec.badge}</Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Seçili Prototipin UX Araştırma & Uzman Görüşü Künyesi */}
        <Card style={styles.specCard}>
          <View style={styles.specHeaderRow}>
            <View style={styles.specTitleWrap}>
              <Text style={styles.specTitle}>{activeSpec.title}</Text>
              <View style={styles.paradigmPill}>
                <Ionicons name="compass-outline" size={13} color={mobileTheme.colors.primary} />
                <Text style={styles.paradigmText}>Format: {activeSpec.accessParadigm}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.specSummary}>{activeSpec.conceptSummary}</Text>

          {/* Uzman Görüşü & UX Analizi Kutusu */}
          <View style={styles.expertBox}>
            <View style={styles.expertHeader}>
              <Ionicons name="school-outline" size={15} color={mobileTheme.colors.primary} />
              <Text style={styles.expertTitle}>{"Uzman Görüşü & Tasarım Rationale'ı:"}</Text>
            </View>
            <Text style={styles.expertText}>{activeSpec.expertRationale}</Text>

            <View style={styles.benchmarkLine}>
              <Ionicons name="bookmark-outline" size={13} color={mobileTheme.colors.accentText} />
              <Text style={styles.benchmarkText}>
                <Text style={styles.bold}>Benchmark: </Text>
                {activeSpec.benchmarkRef}
              </Text>
            </View>
          </View>

          <View style={styles.advantageRow}>
            <Ionicons name="bulb-outline" size={15} color={mobileTheme.colors.warning} />
            <Text style={styles.advantageText}>
              <Text style={styles.bold}>Temel Kazanç: </Text>
              {activeSpec.uxAdvantage}
            </Text>
          </View>
        </Card>

        {/* Aktif Prototipin Canlı Deneyim Sahnesi */}
        <View style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <View style={styles.previewDot} />
            <Text style={styles.previewTitle}>Canlı Deneyim Sahnesi</Text>
            <Text style={styles.previewSub}>Etkileşimi test edin</Text>
          </View>

          <View style={styles.previewSurface}>
            {activePrototype === "bento" && <BentoEcosystemPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "dock" && <FloatingDockPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "spotlight" && <SpotlightCommandPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "widget" && <WidgetStackPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "radar" && <OrbitalRadarPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "stories" && <StoryCirclesPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "rail" && <SplitCategoryRailPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "skill_tree" && <SkillTreePrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "peek_drawer" && <PeekDrawerPrototype onAreaAction={handleAreaAction} />}
            {activePrototype === "timeline_matrix" && <TimelineMatrixPrototype onAreaAction={handleAreaAction} />}
          </View>
        </View>

        {/* 10 Prototipin Kapsamlı Karşılaştırmalı Tasarım Tablosu */}
        <Card style={styles.comparisonCard}>
          <Text style={styles.comparisonTitle}>10 Prototipin Erişim Paradigması & Karşılaştırması</Text>
          <View style={styles.tableWrap}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCol, styles.col1]}># Prototip</Text>
              <Text style={[styles.tableCol, styles.col2]}>Erişim Formatı</Text>
              <Text style={[styles.tableCol, styles.col3]}>Pazar Örneği</Text>
            </View>
            {AREA_PROTOTYPE_SPECS.map(s => (
              <View key={s.id} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.col1, styles.boldCell]}>{s.label}</Text>
                <Text style={[styles.tableCell, styles.col2]}>{s.accessParadigm}</Text>
                <Text style={[styles.tableCell, styles.col3]}>{s.benchmarkRef}</Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  scrollContent: {
    paddingBottom: 40,
    gap: 14,
  },
  header: {
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.sm,
    gap: 4,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  toastCard: {
    marginHorizontal: mobileTheme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.successSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  toastText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  selectorRow: {
    paddingHorizontal: mobileTheme.spacing.md,
    gap: 8,
    alignItems: "center",
  },
  selectorPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 7,
    paddingLeft: 10,
    paddingRight: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  selectorPillActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  selectorLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  selectorLabelActive: {
    color: mobileTheme.colors.onPrimary,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  badgeActive: {
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  specCard: {
    marginHorizontal: mobileTheme.spacing.md,
    gap: 10,
    padding: 14,
  },
  specHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  specTitleWrap: {
    flex: 1,
    gap: 4,
  },
  specTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  paradigmPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.xs,
  },
  paradigmText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  specSummary: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  expertBox: {
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  expertHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  expertTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  expertText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  benchmarkLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  benchmarkText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.accentText,
  },
  bold: {
    ...mobileTheme.type.captionStrong,
  },
  advantageRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  advantageText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  previewContainer: {
    marginHorizontal: mobileTheme.spacing.md,
    gap: 8,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  previewTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  previewSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginLeft: "auto",
  },
  previewSurface: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  comparisonCard: {
    marginHorizontal: mobileTheme.spacing.md,
    gap: 8,
    padding: 14,
  },
  comparisonTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderRadius: mobileTheme.radius.xs,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    alignItems: "center",
  },
  tableCol: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  tableCell: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  boldCell: {
    ...mobileTheme.type.captionStrong,
  },
  col1: {
    width: 110,
  },
  col2: {
    width: 95,
  },
  col3: {
    flex: 1,
  },
}));
