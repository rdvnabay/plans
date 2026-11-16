import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function RadialDialKindPrototype({ selected, onSelect }: Props) {
  const currentIndex = PLAN_AREAS.findIndex(a => a.key === selected.areaKey);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const currentArea = PLAN_AREAS[safeIndex] ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);

  const handleSelectKey = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
  };

  const handlePrev = () => {
    const prevIndex = (safeIndex - 1 + PLAN_AREAS.length) % PLAN_AREAS.length;
    handleSelectKey(PLAN_AREAS[prevIndex].key);
  };

  const handleNext = () => {
    const nextIndex = (safeIndex + 1) % PLAN_AREAS.length;
    handleSelectKey(PLAN_AREAS[nextIndex].key);
  };

  const handleSelectSub = (id: string) => {
    onSelect({
      ...selected,
      subItemId: id,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>1/3 · RADYAL ODAK ÇARKI</Text>
        <Text style={styles.badgeIndex}>
          {safeIndex + 1} / {PLAN_AREAS.length}
        </Text>
      </View>

      {/* Yatay Dönen / Kaydırılan Radyal Çark Bandı */}
      <View style={styles.wheelWrapper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Önceki Alan"
          onPress={handlePrev}
          style={styles.navArrow}
        >
          <Ionicons name="chevron-back" size={20} color={mobileTheme.colors.textSecondary} />
        </Pressable>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.wheelScrollContent}>
          {PLAN_AREAS.map((area, idx) => {
            const isCenter = area.key === selected.areaKey;
            const distance = Math.abs(idx - safeIndex);
            const tokens = getPlanAreaTokens(area.key);

            return (
              <Pressable
                key={area.key}
                accessibilityRole="button"
                accessibilityLabel={area.label}
                onPress={() => handleSelectKey(area.key)}
                style={({ pressed }) => [
                  styles.wheelNode,
                  isCenter && [
                    styles.wheelNodeCenter,
                    {
                      borderColor: tokens.color,
                      backgroundColor: tokens.soft,
                    },
                  ],
                  !isCenter && distance > 1 && styles.wheelNodeFar,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.nodeIconWrap,
                    isCenter && {
                      backgroundColor: tokens.color,
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                    },
                  ]}
                >
                  <Ionicons
                    name={area.icon}
                    size={isCenter ? 24 : 18}
                    color={isCenter ? mobileTheme.colors.onPrimary : tokens.color}
                  />
                </View>
                <Text
                  style={[styles.nodeLabel, isCenter && { color: tokens.color, ...mobileTheme.type.captionStrong }]}
                  numberOfLines={1}
                >
                  {area.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sonraki Alan"
          onPress={handleNext}
          style={styles.navArrow}
        >
          <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textSecondary} />
        </Pressable>
      </View>

      {/* Merkezdeki Seçili Alanın Detay Kartı */}
      <View
        style={[
          styles.lensHero,
          {
            borderColor: currentTokens.color,
            backgroundColor: currentTokens.soft,
          },
        ]}
      >
        <View style={styles.lensTitleRow}>
          <View style={[styles.lensColorDot, { backgroundColor: currentTokens.color }]} />
          <Text style={styles.lensTitle}>{currentArea.label}</Text>
          <Text style={styles.lensStat}>{currentArea.quickStat}</Text>
        </View>
        <Text style={styles.lensDesc}>{currentArea.description}</Text>

        {/* Alt Başlıklar / Damlalar */}
        {currentArea.subItems.length > 0 && selected.areaKey !== "general" && (
          <View style={styles.subDropWrap}>
            {currentArea.subItems.map(item => {
              const isSubSelected = selected.subItemId === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectSub(item.id)}
                  style={({ pressed }) => [
                    styles.dropPill,
                    isSubSelected && {
                      backgroundColor: currentTokens.color,
                      borderColor: currentTokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.dropPillText,
                      isSubSelected && {
                        color: mobileTheme.colors.onPrimary,
                        ...mobileTheme.type.captionStrong,
                      },
                    ]}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  badgeIndex: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  wheelWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  navArrow: {
    paddingHorizontal: 8,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  wheelScrollContent: {
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 6,
  },
  wheelNode: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    minWidth: 54,
  },
  wheelNodeCenter: {
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
  },
  wheelNodeFar: {
    opacity: 0.45,
  },
  nodeIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  nodeLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginTop: 4,
  },
  lensHero: {
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    gap: 6,
  },
  lensTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  lensColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  lensTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  lensStat: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    marginLeft: "auto",
  },
  lensDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subDropWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  dropPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  dropPillText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.7,
  },
}));
