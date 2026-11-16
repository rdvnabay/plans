import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function BentoGridKindPrototype({ selected, onSelect }: Props) {
  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);

  const handleSelectArea = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    const firstSubItem = area?.subItems[0]?.id;
    onSelect({
      areaKey: key,
      subItemId: firstSubItem,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
  };

  const handleSelectSubItem = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
  };

  const heroAreas = PLAN_AREAS.slice(0, 2); // Sınav & Kitap
  const secondaryAreas = PLAN_AREAS.slice(2, 6); // Spor, Dersler, Dil, İslami
  const generalArea = PLAN_AREAS[6]; // Genel

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>1/3 · ÇALIŞMA ALANI SEÇİMİ</Text>
        <View style={styles.liveBadge}>
          <View style={[styles.liveDot, { backgroundColor: currentTokens.color }]} />
          <Text style={[styles.liveBadgeText, { color: currentTokens.color }]}>{currentArea.shortLabel} Seçili</Text>
        </View>
      </View>

      {/* 1. Sıra: 2 Büyük Hero Bento Kartı */}
      <View style={styles.heroRow}>
        {heroAreas.map(area => {
          const isSelected = selected.areaKey === area.key;
          const tokens = getPlanAreaTokens(area.key);
          return (
            <Pressable
              key={area.key}
              accessibilityRole="button"
              accessibilityLabel={area.label}
              onPress={() => handleSelectArea(area.key)}
              style={({ pressed }) => [
                styles.heroCard,
                isSelected && {
                  borderColor: tokens.color,
                  backgroundColor: tokens.soft,
                  borderWidth: 2,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.heroTop}>
                <View style={[styles.iconCircle, { backgroundColor: tokens.soft }]}>
                  <Ionicons name={area.icon} size={20} color={tokens.color} />
                </View>
                {isSelected ? (
                  <View style={[styles.activeCheck, { backgroundColor: tokens.color }]}>
                    <Ionicons name="checkmark" size={12} color={mobileTheme.colors.onPrimary} />
                  </View>
                ) : null}
              </View>
              <Text style={styles.heroTitle} numberOfLines={1}>
                {area.label}
              </Text>
              <Text style={styles.heroSubtitle} numberOfLines={1}>
                {area.quickStat}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 2. Sıra: 4 Kompakt İkincil Alan (2x2 Grid) */}
      <View style={styles.grid2x2}>
        {secondaryAreas.map(area => {
          const isSelected = selected.areaKey === area.key;
          const tokens = getPlanAreaTokens(area.key);
          return (
            <Pressable
              key={area.key}
              accessibilityRole="button"
              accessibilityLabel={area.label}
              onPress={() => handleSelectArea(area.key)}
              style={({ pressed }) => [
                styles.miniCard,
                isSelected && {
                  borderColor: tokens.color,
                  backgroundColor: tokens.soft,
                  borderWidth: 2,
                },
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.miniIconCircle, { backgroundColor: tokens.soft }]}>
                <Ionicons name={area.icon} size={16} color={tokens.color} />
              </View>
              <View style={styles.miniTextWrap}>
                <Text style={styles.miniTitle} numberOfLines={1}>
                  {area.shortLabel}
                </Text>
                <Text style={styles.miniHint} numberOfLines={1}>
                  {area.subItems.length} konu
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* 3. Sıra: Genel / Serbest Not İnce Barı */}
      {generalArea && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={generalArea.label}
          onPress={() => handleSelectArea(generalArea.key)}
          style={({ pressed }) => [
            styles.generalBar,
            selected.areaKey === generalArea.key && {
              borderColor: mobileTheme.colors.primary,
              backgroundColor: mobileTheme.colors.primarySoft,
              borderWidth: 1.5,
            },
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.generalLeft}>
            <Ionicons name={generalArea.icon} size={16} color={mobileTheme.colors.textSecondary} />
            <Text style={styles.generalText}>{generalArea.label}</Text>
          </View>
          <Text style={styles.generalHint}>Serbest başlık yaz</Text>
        </Pressable>
      )}

      {/* Seçili Alanın Alt Öğeleri (Contextual Sub-items Dock) */}
      {currentArea.subItems.length > 0 && selected.areaKey !== "general" && (
        <View style={styles.subItemDock}>
          <Text style={styles.subDockTitle}>Hangi {currentArea.shortLabel.toLowerCase()}?</Text>
          <View style={styles.subPillsWrap}>
            {currentArea.subItems.map(item => {
              const isSubSelected = selected.subItemId === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectSubItem(item.id)}
                  style={({ pressed }) => [
                    styles.subPill,
                    isSubSelected && {
                      backgroundColor: currentTokens.color,
                      borderColor: currentTokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.subPillText, isSubSelected && styles.subPillTextActive]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  {item.badge ? (
                    <View
                      style={[
                        styles.subPillBadge,
                        isSubSelected && { backgroundColor: mobileTheme.colors.onPrimaryOverlay },
                      ]}
                    >
                      <Text style={[styles.subPillBadgeText, isSubSelected && { color: mobileTheme.colors.onPrimary }]}>
                        {item.badge}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveBadgeText: {
    ...mobileTheme.type.captionStrong,
  },
  heroRow: {
    flexDirection: "row",
    gap: 10,
  },
  heroCard: {
    flex: 1,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 88,
    justifyContent: "space-between",
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  activeCheck: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  heroTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    marginTop: 6,
  },
  heroSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  grid2x2: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  miniCard: {
    width: "48.5%",
    flexDirection: "row",
    alignItems: "center",
    padding: 9,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  miniIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  miniTextWrap: {
    flex: 1,
  },
  miniTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  miniHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  generalBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  generalLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  generalText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  generalHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subItemDock: {
    marginTop: 4,
    padding: 10,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  subDockTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  subPillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  subPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 5,
  },
  subPillText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  subPillTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  subPillBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  subPillBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
