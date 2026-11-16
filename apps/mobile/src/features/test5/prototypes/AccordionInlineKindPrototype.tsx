import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function AccordionInlineKindPrototype({ selected, onSelect }: Props) {
  const handleToggleArea = (key: PlanAreaKey) => {
    if (selected.areaKey === key) {
      return;
    }
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
  };

  const handleSelectSub = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>1/3 · SIFIR-MODAL AKORDEON AKIŞ</Text>
        <Text style={styles.infoBadge}>Kademeli Açılım (Progressive)</Text>
      </View>

      <View style={styles.accordionStack}>
        {PLAN_AREAS.map(area => {
          const isExpanded = selected.areaKey === area.key;
          const tokens = getPlanAreaTokens(area.key);

          return (
            <View
              key={area.key}
              style={[
                styles.accordionCard,
                isExpanded && {
                  borderColor: tokens.color,
                  borderWidth: 1.5,
                  backgroundColor: tokens.soft,
                },
              ]}
            >
              {/* Akordeon Başlık Satırı */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={area.label}
                onPress={() => handleToggleArea(area.key)}
                style={({ pressed }) => [styles.accordionHeader, pressed && styles.pressed]}
              >
                <View style={styles.headerLeft}>
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: isExpanded ? tokens.color : tokens.soft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={area.icon}
                      size={16}
                      color={isExpanded ? mobileTheme.colors.onPrimary : tokens.color}
                    />
                  </View>
                  <View style={styles.headerTitleWrap}>
                    <Text
                      style={[
                        styles.areaTitle,
                        isExpanded && { color: tokens.color, ...mobileTheme.type.captionStrong },
                      ]}
                    >
                      {area.label}
                    </Text>
                    {!isExpanded && (
                      <Text style={styles.collapsedHint} numberOfLines={1}>
                        {area.quickStat}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.headerRight}>
                  {isExpanded ? <View style={[styles.activeDot, { backgroundColor: tokens.color }]} /> : null}
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={isExpanded ? tokens.color : mobileTheme.colors.textSecondary}
                  />
                </View>
              </Pressable>

              {/* Akordeon Gövdesi (Expanded State) */}
              {isExpanded && (
                <View style={styles.expandedBody}>
                  <Text style={styles.subItemPrompt}>
                    {area.key === "general"
                      ? "Plan türü serbest görev olarak belirlendi."
                      : `${area.shortLabel} altında çalışılacak öğeyi seç:`}
                  </Text>

                  {area.subItems.length > 0 && area.key !== "general" ? (
                    <View style={styles.subListWrap}>
                      {area.subItems.map(item => {
                        const isSubActive = selected.subItemId === item.id;
                        return (
                          <Pressable
                            key={item.id}
                            accessibilityRole="button"
                            onPress={() => handleSelectSub(item.id)}
                            style={({ pressed }) => [
                              styles.subListItem,
                              isSubActive && {
                                borderColor: tokens.color,
                                backgroundColor: mobileTheme.colors.surface,
                                borderWidth: 1.5,
                              },
                              pressed && styles.pressed,
                            ]}
                          >
                            <View style={styles.subListLeft}>
                              <Ionicons
                                name={isSubActive ? "radio-button-on" : "radio-button-off-outline"}
                                size={16}
                                color={isSubActive ? tokens.color : mobileTheme.colors.textSecondary}
                              />
                              <View style={styles.subListTextWrap}>
                                <Text
                                  style={[
                                    styles.subItemTitle,
                                    isSubActive && { ...mobileTheme.type.captionStrong, color: tokens.color },
                                  ]}
                                >
                                  {item.title}
                                </Text>
                                {item.subtitle ? <Text style={styles.subItemSub}>{item.subtitle}</Text> : null}
                              </View>
                            </View>
                            {item.badge ? (
                              <View style={[styles.subItemBadge, isSubActive && { backgroundColor: tokens.soft }]}>
                                <Text style={[styles.subItemBadgeText, isSubActive && { color: tokens.color }]}>
                                  {item.badge}
                                </Text>
                              </View>
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              )}
            </View>
          );
        })}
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
  infoBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  accordionStack: {
    gap: 6,
  },
  accordionCard: {
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitleWrap: {
    flex: 1,
  },
  areaTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  collapsedHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  expandedBody: {
    paddingHorizontal: 12,
    paddingBottom: 10,
    gap: 6,
  },
  subItemPrompt: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subListWrap: {
    gap: 5,
  },
  subListItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subListLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  subListTextWrap: {
    flex: 1,
  },
  subItemTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  subItemSub: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subItemBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
  },
  subItemBadgeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.75,
  },
}));
