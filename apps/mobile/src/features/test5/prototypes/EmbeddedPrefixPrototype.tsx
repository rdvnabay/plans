import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import { getPlanAreaTokens, PLAN_AREAS } from "../mockData";
import type { PlanAreaKey, SelectedPlanAreaState } from "../types";

type Props = {
  selected: SelectedPlanAreaState;
  onSelect: (next: SelectedPlanAreaState) => void;
};

export function EmbeddedPrefixPrototype({ selected, onSelect }: Props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const currentArea = PLAN_AREAS.find(a => a.key === selected.areaKey) ?? PLAN_AREAS[0];
  const currentTokens = getPlanAreaTokens(currentArea.key);
  const currentSub = currentArea.subItems.find(s => s.id === selected.subItemId);

  const handleSelectArea = (key: PlanAreaKey) => {
    const area = PLAN_AREAS.find(a => a.key === key);
    onSelect({
      areaKey: key,
      subItemId: area?.subItems[0]?.id,
      customTitle: key === "general" ? selected.customTitle : undefined,
    });
    if (key === "general") {
      setIsMenuOpen(false);
    }
  };

  const handleSelectSub = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
    setIsMenuOpen(false);
  };

  const displayTitle =
    selected.areaKey === "general" ? (selected.customTitle ?? "") : (currentSub?.title ?? currentArea.label);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>1/3 · BAŞLIK VE GÖMÜLÜ ALAN ROZETİ</Text>

      {/* Bütünleşik Giriş Kutusu: Sol tarafta Rozet, Sağ tarafta Başlık */}
      <View
        style={[styles.embeddedInputBox, { borderColor: isMenuOpen ? currentTokens.color : mobileTheme.colors.border }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Alanı değiştir"
          onPress={() => setIsMenuOpen(prev => !prev)}
          style={({ pressed }) => [
            styles.prefixBadge,
            { backgroundColor: currentTokens.soft },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name={currentArea.icon} size={15} color={currentTokens.color} />
          <Text style={[styles.prefixText, { color: currentTokens.color }]}>{currentArea.shortLabel}</Text>
          <Ionicons name={isMenuOpen ? "chevron-up" : "chevron-down"} size={12} color={currentTokens.color} />
        </Pressable>

        <View style={styles.inputDivider} />

        <TextInput
          style={styles.textInput}
          placeholder="Plan başlığı veya konu adı…"
          placeholderTextColor={mobileTheme.colors.textSecondary}
          value={displayTitle}
          editable={selected.areaKey === "general"}
          onChangeText={txt => onSelect({ ...selected, customTitle: txt })}
        />
      </View>

      {/* Tıklandığında Input'un Altına Akan Hızlı Alan & Konu Seçicisi */}
      {isMenuOpen && (
        <View style={styles.popoverDeck}>
          <Text style={styles.popoverHint}>Çalışma alanını seç:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.areasRow}>
            {PLAN_AREAS.map(area => {
              const isSelected = selected.areaKey === area.key;
              const tokens = getPlanAreaTokens(area.key);
              return (
                <Pressable
                  key={area.key}
                  accessibilityRole="button"
                  onPress={() => handleSelectArea(area.key)}
                  style={({ pressed }) => [
                    styles.areaTag,
                    isSelected && {
                      backgroundColor: tokens.color,
                      borderColor: tokens.color,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={area.icon}
                    size={14}
                    color={isSelected ? mobileTheme.colors.onPrimary : tokens.color}
                  />
                  <Text style={[styles.areaTagText, isSelected && styles.areaTagTextActive]}>{area.shortLabel}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {selected.areaKey !== "general" && currentArea.subItems.length > 0 && (
            <>
              <Text style={styles.popoverHint}>{currentArea.shortLabel} altından seçim yap:</Text>
              <View style={styles.subItemsGrid}>
                {currentArea.subItems.map(item => {
                  const isSubActive = selected.subItemId === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      onPress={() => handleSelectSub(item.id)}
                      style={({ pressed }) => [
                        styles.subCard,
                        isSubActive && {
                          borderColor: currentTokens.color,
                          backgroundColor: currentTokens.soft,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons
                        name={isSubActive ? "checkmark-circle" : "ellipse-outline"}
                        size={14}
                        color={isSubActive ? currentTokens.color : mobileTheme.colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.subCardText,
                          isSubActive && { color: currentTokens.color, ...mobileTheme.type.captionStrong },
                        ]}
                        numberOfLines={1}
                      >
                        {item.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 6,
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
    letterSpacing: 0.5,
  },
  embeddedInputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1.5,
    borderRadius: mobileTheme.radius.sm,
    paddingLeft: 4,
    minHeight: 44,
  },
  prefixBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.xs,
  },
  prefixText: {
    ...mobileTheme.type.captionStrong,
  },
  inputDivider: {
    width: 1,
    height: 22,
    backgroundColor: mobileTheme.colors.border,
    marginHorizontal: 6,
  },
  textInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 6,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  popoverDeck: {
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
    marginTop: 2,
  },
  popoverHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  areasRow: {
    gap: 6,
  },
  areaTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  areaTagText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  areaTagTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  subItemsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  subCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.xs,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    width: "48.5%",
  },
  subCardText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  pressed: {
    opacity: 0.75,
  },
}));
