import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { PROTOTYPE_5_SPECS } from "./mockData";
import { AccordionInlineKindPrototype } from "./prototypes/AccordionInlineKindPrototype";
import { BentoGridKindPrototype } from "./prototypes/BentoGridKindPrototype";
import { CommandHudKindPrototype } from "./prototypes/CommandHudKindPrototype";
import { RadialDialKindPrototype } from "./prototypes/RadialDialKindPrototype";
import { SmartIntentKindPrototype } from "./prototypes/SmartIntentKindPrototype";
import { PlanAddModalSimulator } from "./PlanAddModalSimulator";
import type { Prototype5Id, SelectedPlanAreaState } from "./types";

export function Test5Screen() {
  const [activePrototype, setActivePrototype] = useState<Prototype5Id>("bento");
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);

  const [previewSelected, setPreviewSelected] = useState<SelectedPlanAreaState>({
    areaKey: "exams",
    subItemId: "tyt_mat",
  });

  const activeSpec = PROTOTYPE_5_SPECS.find(s => s.id === activePrototype) ?? PROTOTYPE_5_SPECS[0];

  return (
    <Screen scrollable={false} horizontalPadding={0}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Üst Başlık & Açıklama */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="sparkles" size={20} color={mobileTheme.colors.primary} />
            <Text style={styles.headerTitle}>Plan Ekle (1/3 Alan) Prototip Laboratuvarı</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            Plan ekleme penceresindeki 1/3 Alan Seçimi aşaması için 5 özgün UX/UI paradigması.
          </Text>
        </View>

        {/* Canlı Modal Simülatörü Açma Kartı */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Modal Popup'ı Canlı Aç"
          onPress={() => setIsSimulatorOpen(true)}
          style={({ pressed }) => [styles.simulatorCta, pressed && styles.pressed]}
        >
          <View style={styles.simulatorCtaLeft}>
            <View style={styles.simulatorIconWrap}>
              <Ionicons name="phone-portrait-outline" size={22} color={mobileTheme.colors.onPrimary} />
            </View>
            <View style={styles.simulatorTextWrap}>
              <Text style={styles.simulatorCtaTitle}>Gerçek Popup İçinde Dene (1/3 + 2/3 + 3/3)</Text>
              <Text style={styles.simulatorCtaSub}>
                Seçili prototipi tam akışlı (alan, zaman, hedef) bir Sheet içinde test et.
              </Text>
            </View>
          </View>
          <View style={styles.simulatorArrow}>
            <Ionicons name="arrow-forward" size={18} color={mobileTheme.colors.onPrimary} />
          </View>
        </Pressable>

        {/* Son Kaydedilen Plan Bildirimi (Simülatörden) */}
        {lastSavedMessage ? (
          <View style={styles.toastCard}>
            <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
            <Text style={styles.toastText} numberOfLines={2}>
              {lastSavedMessage}
            </Text>
            <Pressable onPress={() => setLastSavedMessage(null)} hitSlop={8}>
              <Ionicons name="close" size={16} color={mobileTheme.colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}

        {/* Yatay Prototip Seçici Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {PROTOTYPE_5_SPECS.map(spec => {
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

        {/* Seçili Prototipin Tasarım Künyesi / UX Rationale Kartı */}
        <Card style={styles.specCard}>
          <View style={styles.specHeaderRow}>
            <View style={styles.specTitleWrap}>
              <Text style={styles.specTitle}>{activeSpec.title}</Text>
              <Text style={styles.specPhilosophy}>
                <Text style={styles.specBold}>Tasarım Felsefesi: </Text>
                {activeSpec.philosophy}
              </Text>
            </View>
          </View>

          <Text style={styles.specSummary}>{activeSpec.conceptSummary}</Text>

          <View style={styles.specMetricsRow}>
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Bilişsel Yük:</Text>
              <Text style={styles.metricValue}>{activeSpec.cognitiveLoad}</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Hız Derecesi:</Text>
              <Text style={styles.metricValue}>{activeSpec.speedRating}</Text>
            </View>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <Text style={styles.metricLabel}>Hedef Kitle:</Text>
              <Text style={styles.metricValueSmall} numberOfLines={1}>
                {activeSpec.bestFor}
              </Text>
            </View>
          </View>

          <View style={styles.highlightRow}>
            <Ionicons name="bulb-outline" size={15} color={mobileTheme.colors.warning} />
            <Text style={styles.highlightText}>
              <Text style={styles.highlightBold}>UX Farkı: </Text>
              {activeSpec.uxHighlight}
            </Text>
          </View>
        </Card>

        {/* Aktif Prototip Canlı İnceleme Alanı (Live Inline Preview) */}
        <View style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <View style={styles.previewDot} />
            <Text style={styles.previewTitle}>Canlı Bileşen İnceleme Yüzeyi</Text>
            <Text style={styles.previewSub}>Aşağıdaki alana dokunarak etkileşimi test edin</Text>
          </View>

          <View style={styles.previewBox}>
            {activePrototype === "bento" && (
              <BentoGridKindPrototype selected={previewSelected} onSelect={setPreviewSelected} />
            )}
            {activePrototype === "dial" && (
              <RadialDialKindPrototype selected={previewSelected} onSelect={setPreviewSelected} />
            )}
            {activePrototype === "intent" && (
              <SmartIntentKindPrototype selected={previewSelected} onSelect={setPreviewSelected} />
            )}
            {activePrototype === "accordion" && (
              <AccordionInlineKindPrototype selected={previewSelected} onSelect={setPreviewSelected} />
            )}
            {activePrototype === "hud" && (
              <CommandHudKindPrototype selected={previewSelected} onSelect={setPreviewSelected} />
            )}
          </View>
        </View>

        {/* 5 Prototip Tasarım Karşılaştırma Matrisi (Bölüm Sonu) */}
        <Card style={styles.comparisonCard}>
          <Text style={styles.comparisonTitle}>5 Prototipin Tasarım & Ergonomi Karşılaştırması</Text>
          <View style={styles.tableWrap}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCol, styles.col1]}>Prototip</Text>
              <Text style={[styles.tableCol, styles.col2]}>Öne Çıkan Güçlü Yön</Text>
              <Text style={[styles.tableCol, styles.col3]}>İdeal Durum</Text>
            </View>
            {PROTOTYPE_5_SPECS.map(s => (
              <View key={s.id} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.col1, styles.boldCell]}>{s.label}</Text>
                <Text style={[styles.tableCell, styles.col2]}>{s.badge}</Text>
                <Text style={[styles.tableCell, styles.col3]}>{s.bestFor}</Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>

      {/* Gerçek Popup Simülatörü Modal / Sheet */}
      <PlanAddModalSimulator
        visible={isSimulatorOpen}
        activePrototype={activePrototype}
        onClose={() => setIsSimulatorOpen(false)}
        onAddSuccess={msg => setLastSavedMessage(msg)}
      />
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
  simulatorCta: {
    marginHorizontal: mobileTheme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primary,
  },
  simulatorCtaLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  simulatorIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.onPrimaryOverlay,
    justifyContent: "center",
    alignItems: "center",
  },
  simulatorTextWrap: {
    flex: 1,
  },
  simulatorCtaTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.onPrimary,
  },
  simulatorCtaSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.onPrimary,
    opacity: 0.85,
  },
  simulatorArrow: {
    paddingLeft: 6,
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
    gap: 8,
    padding: 14,
  },
  specHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  specTitleWrap: {
    flex: 1,
    gap: 2,
  },
  specTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  specPhilosophy: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  specBold: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  specSummary: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  specMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    marginTop: 2,
  },
  metricItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 20,
    backgroundColor: mobileTheme.colors.border,
  },
  metricLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  metricValue: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  metricValueSmall: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  highlightText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  highlightBold: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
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
  previewBox: {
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
    width: 75,
  },
  col2: {
    width: 90,
  },
  col3: {
    flex: 1,
  },
  pressed: {
    opacity: 0.8,
  },
}));
