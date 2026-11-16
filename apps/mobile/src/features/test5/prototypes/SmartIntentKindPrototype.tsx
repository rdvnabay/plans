import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS, QUICK_INTENT_PRESETS, type QuickIntentPreset } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
  onApplyIntentPreset?: (preset: QuickIntentPreset) => void;
};

export function SmartIntentKindPrototype({ selected, onSelect, onApplyIntentPreset }: Props) {
  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);

  const handleSelectArea = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
  };

  const handleApplyPreset = (preset: QuickIntentPreset) => {
    onSelect({
      areaKey: preset.areaKey,
      subItemId: preset.subItemId,
    });
    if (onApplyIntentPreset) {
      onApplyIntentPreset(preset);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.sectionTitle}>1/3 · AKILLI NİYET & ÖNERİ</Text>
        <View style={styles.aiTag}>
          <Ionicons name="sparkles" size={12} color={mobileTheme.colors.primary} />
          <Text style={styles.aiTagText}>Yapay Zeka Destekli</Text>
        </View>
      </View>

      {/* Akıllı Öneri Hero Kartı (Smart Suggestion) */}
      <View style={styles.smartCard}>
        <View style={styles.smartLeft}>
          <View style={styles.smartIconWrap}>
            <Ionicons name="bulb-outline" size={18} color={mobileTheme.colors.accentText} />
          </View>
          <View style={styles.smartTextWrap}>
            <Text style={styles.smartLabel}>Zaman Algılı Öneri</Text>
            <Text style={styles.smartDesc}>
              Akşam vakti: <Text style={styles.bold}>Kitap Okuma (Atomik Alışkanlıklar)</Text>
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => handleApplyPreset(QUICK_INTENT_PRESETS[1])}
          style={({ pressed }) => [styles.smartApplyBtn, pressed && styles.pressed]}
        >
          <Text style={styles.smartApplyBtnText}>1-Tıkla Doldur</Text>
        </Pressable>
      </View>

      {/* Hazır Hızlı Niyet Kartları (Pill Grid) */}
      <Text style={styles.intentSubTitle}>Hızlı Niyet Şablonları</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.intentsScroll}>
        {QUICK_INTENT_PRESETS.map(preset => {
          const isPresetActive = selected.areaKey === preset.areaKey && selected.subItemId === preset.subItemId;
          return (
            <Pressable
              key={preset.id}
              accessibilityRole="button"
              onPress={() => handleApplyPreset(preset)}
              style={({ pressed }) => [
                styles.intentCard,
                isPresetActive && styles.intentCardActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.intentCardTop}>
                <Ionicons
                  name={preset.icon}
                  size={16}
                  color={isPresetActive ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                />
                <Text style={styles.intentTag}>{preset.tag}</Text>
              </View>
              <Text style={[styles.intentTitle, isPresetActive && styles.intentTitleActive]}>{preset.title}</Text>
              <Text style={styles.intentMeta}>
                {preset.duration} dk · {preset.target}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Standart Alan Seçim Çubuğu (Tabs) */}
      <View style={styles.areasRowWrap}>
        <Text style={styles.intentSubTitle}>Veya Alanını Seç</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.areasScroll}>
          {PLAN_AREAS.map(area => {
            const isSelected = selected.areaKey === area.key;
            const tokens = getPlanAreaTokens(area.key);
            return (
              <Pressable
                key={area.key}
                accessibilityRole="button"
                onPress={() => handleSelectArea(area.key)}
                style={({ pressed }) => [
                  styles.areaTab,
                  isSelected && {
                    borderColor: tokens.color,
                    backgroundColor: tokens.soft,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={area.icon}
                  size={15}
                  color={isSelected ? tokens.color : mobileTheme.colors.textSecondary}
                />
                <Text
                  style={[styles.areaTabText, isSelected && { color: tokens.color, ...mobileTheme.type.captionStrong }]}
                >
                  {area.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Seçili Alan Alt Öğesi */}
      {selected.areaKey !== "general" && currentArea.subItems.length > 0 && (
        <View style={styles.subItemBar}>
          <Text style={styles.subItemBarLabel}>Seçilen Konu / Ders:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subItemScroll}>
            {currentArea.subItems.map(sub => {
              const isSubSelected = selected.subItemId === sub.id;
              return (
                <Pressable
                  key={sub.id}
                  accessibilityRole="button"
                  onPress={() => onSelect({ ...selected, subItemId: sub.id })}
                  style={({ pressed }) => [
                    styles.subChip,
                    isSubSelected && {
                      backgroundColor: currentTokens.color,
                      borderColor: currentTokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.subChipText,
                      isSubSelected && {
                        color: mobileTheme.colors.onPrimary,
                        ...mobileTheme.type.captionStrong,
                      },
                    ]}
                  >
                    {sub.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}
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
  aiTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
  },
  aiTagText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  smartCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.accent,
  },
  smartLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  smartIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: mobileTheme.colors.accentSoft,
    justifyContent: "center",
    alignItems: "center",
  },
  smartTextWrap: {
    flex: 1,
  },
  smartLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.accentText,
  },
  smartDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  bold: {
    ...mobileTheme.type.captionStrong,
  },
  smartApplyBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.accent,
  },
  smartApplyBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onAccent,
  },
  intentSubTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    marginTop: 2,
  },
  intentsScroll: {
    gap: 8,
  },
  intentCard: {
    width: 140,
    padding: 10,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
    gap: 4,
  },
  intentCardActive: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1.5,
  },
  intentCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  intentTag: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  intentTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  intentTitleActive: {
    color: mobileTheme.colors.primary,
  },
  intentMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  areasRowWrap: {
    gap: 6,
    marginTop: 2,
  },
  areasScroll: {
    gap: 6,
  },
  areaTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  areaTabText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  subItemBar: {
    marginTop: 2,
    gap: 4,
  },
  subItemBarLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  subItemScroll: {
    gap: 6,
  },
  subChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subChipText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  pressed: {
    opacity: 0.75,
  },
}));
