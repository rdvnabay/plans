import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";
import { INITIAL_FLOW_ACTIVITIES, PROTOTYPE_SPECS } from "./mockData";
import { BentoGridPrototype } from "./prototypes/BentoGridPrototype";
import { DialArcPrototype } from "./prototypes/DialArcPrototype";
import { GlanceBarPrototype } from "./prototypes/GlanceBarPrototype";
import { MetroRoutePrototype } from "./prototypes/MetroRoutePrototype";
import { StoryCarouselPrototype } from "./prototypes/StoryCarouselPrototype";
import type { FlowActivity, PrototypeId } from "./types";

export function Test4Screen() {
  const [activePrototype, setActivePrototype] = useState<PrototypeId>("metro");
  const [activities, setActivities] = useState<FlowActivity[]>(INITIAL_FLOW_ACTIVITIES);

  const activeSpec = PROTOTYPE_SPECS.find(s => s.id === activePrototype) ?? PROTOTYPE_SPECS[0];

  const handleToggleComplete = (id: string) => {
    setActivities(prev => prev.map(a => (a.id === id ? { ...a, isCompleted: !a.isCompleted } : a)));
  };

  const handleReset = () => {
    setActivities(INITIAL_FLOW_ACTIVITIES);
  };

  return (
    <Screen scrollable={false} horizontalPadding={0}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Başlık ve Bilgilendirme */}
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="sparkles" size={20} color={mobileTheme.colors.primary} />
            <Text style={styles.headerTitle}>Akış Gösterim Prototip Laboratuvarı</Text>
          </View>
          <Text style={styles.headerSubtitle}>Bugün ekranındaki gün akışı (DayFlow) için 5 farklı UX/UI konsepti.</Text>
        </View>

        {/* Yatay Prototip Seçici (Pill Tabs) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
          {PROTOTYPE_SPECS.map(spec => {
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

        {/* Seçili Prototipin Tasarım Notu */}
        <Card style={styles.specCard}>
          <View style={styles.specHeaderRow}>
            <Text style={styles.specTitle}>{activeSpec.title}</Text>
            <Pressable accessibilityRole="button" onPress={handleReset} style={styles.resetBtn}>
              <Ionicons name="refresh-outline" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.resetBtnText}>Sıfırla</Text>
            </Pressable>
          </View>
          <Text style={styles.specSummary}>{activeSpec.conceptSummary}</Text>
          <View style={styles.highlightRow}>
            <Ionicons name="bulb-outline" size={14} color={mobileTheme.colors.warning} />
            <Text style={styles.highlightText}>
              <Text style={styles.highlightBold}>UX Farkı: </Text>
              {activeSpec.uxHighlight}
            </Text>
          </View>
        </Card>

        {/* Aktif Prototip İçeriği */}
        <View style={styles.prototypeContainer}>
          {activePrototype === "dial" && (
            <DialArcPrototype activities={activities} onToggleComplete={handleToggleComplete} />
          )}
          {activePrototype === "bento" && (
            <BentoGridPrototype activities={activities} onToggleComplete={handleToggleComplete} />
          )}
          {activePrototype === "story" && (
            <StoryCarouselPrototype activities={activities} onToggleComplete={handleToggleComplete} />
          )}
          {activePrototype === "metro" && (
            <MetroRoutePrototype activities={activities} onToggleComplete={handleToggleComplete} />
          )}
          {activePrototype === "glance" && (
            <GlanceBarPrototype activities={activities} onToggleComplete={handleToggleComplete} />
          )}
        </View>

        <View style={styles.footerSpacing} />
      </ScrollView>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: mobileTheme.spacing.md,
    paddingTop: mobileTheme.spacing.sm,
    paddingBottom: 90,
    gap: mobileTheme.spacing.md,
  },
  header: {
    gap: 4,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  selectorRow: {
    gap: 8,
    paddingVertical: 2,
  },
  selectorPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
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
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  selectorLabelActive: {
    color: mobileTheme.colors.onPrimary,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  badgeActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  badgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  badgeTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  specCard: {
    padding: mobileTheme.spacing.md,
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  specHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  specTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  resetBtnText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  specSummary: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textSecondary,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  highlightText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  highlightBold: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.warning,
  },
  prototypeContainer: {
    marginTop: 2,
  },
  footerSpacing: {
    height: 40,
  },
}));
