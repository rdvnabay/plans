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

export function BreadcrumbPillPrototype({ selected, onSelect }: Props) {
  const [isPickerExpanded, setIsPickerExpanded] = useState(false);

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
      setIsPickerExpanded(false);
    }
  };

  const handleSelectSub = (subId: string) => {
    onSelect({
      ...selected,
      subItemId: subId,
    });
    setIsPickerExpanded(false);
  };

  return (
    <View style={styles.container}>
      {/* 1. Tek Satır Hiyerarşik Breadcrumb Kapsülü */}
      <View style={styles.breadcrumbBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Alanı değiştir"
          onPress={() => setIsPickerExpanded(prev => !prev)}
          style={({ pressed }) => [
            styles.capsule,
            { borderColor: currentTokens.color, backgroundColor: currentTokens.soft },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name={currentArea.icon} size={15} color={currentTokens.color} />
          <Text style={[styles.capsuleArea, { color: currentTokens.color }]}>{currentArea.label}</Text>

          {currentSub && selected.areaKey !== "general" ? (
            <>
              <Ionicons name="chevron-forward" size={12} color={currentTokens.color} />
              <Text style={[styles.capsuleSub, { color: currentTokens.color }]} numberOfLines={1}>
                {currentSub.title}
              </Text>
            </>
          ) : null}

          <View style={styles.capsuleArrow}>
            <Ionicons name={isPickerExpanded ? "chevron-up" : "chevron-down"} size={13} color={currentTokens.color} />
          </View>
        </Pressable>

        <Text style={styles.hintBadge}>{isPickerExpanded ? "Alanı seç" : "Değiştirmek için dokun"}</Text>
      </View>

      {/* 2. Genişleyen Akıllı Seçim Çekmecesi (Yalnızca tıklandığında açılır) */}
      {isPickerExpanded && (
        <View style={styles.expandedDrawer}>
          <Text style={styles.drawerSectionLabel}>1. Çalışma Alanı</Text>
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
                    styles.areaChip,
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
                  <Text style={[styles.areaChipText, isSelected && styles.areaChipTextActive]}>{area.shortLabel}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {selected.areaKey !== "general" && currentArea.subItems.length > 0 ? (
            <>
              <Text style={styles.drawerSectionLabel}>2. {currentArea.shortLabel} Alt Konusu / Kaydı</Text>
              <View style={styles.subsWrap}>
                {currentArea.subItems.map(item => {
                  const isSubActive = selected.subItemId === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      onPress={() => handleSelectSub(item.id)}
                      style={({ pressed }) => [
                        styles.subItemRow,
                        isSubActive && {
                          borderColor: currentTokens.color,
                          backgroundColor: currentTokens.soft,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons
                        name={isSubActive ? "checkmark-circle" : "ellipse-outline"}
                        size={15}
                        color={isSubActive ? currentTokens.color : mobileTheme.colors.textSecondary}
                      />
                      <View style={styles.subTextWrap}>
                        <Text
                          style={[
                            styles.subTitle,
                            isSubActive && { color: currentTokens.color, ...mobileTheme.type.captionStrong },
                          ]}
                          numberOfLines={1}
                        >
                          {item.title}
                        </Text>
                        {item.subtitle ? (
                          <Text style={styles.subDesc} numberOfLines={1}>
                            {item.subtitle}
                          </Text>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : null}
        </View>
      )}

      {/* 3. Genel Alan Seçildiyse Başlık Input'u */}
      {selected.areaKey === "general" && (
        <View style={styles.generalInputBox}>
          <TextInput
            style={styles.textInput}
            placeholder="Planına kısa bir başlık yaz… (Örn: E-posta temizliği)"
            placeholderTextColor={mobileTheme.colors.textSecondary}
            value={selected.customTitle ?? ""}
            onChangeText={txt => onSelect({ ...selected, customTitle: txt })}
          />
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 8,
  },
  breadcrumbBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  capsule: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1.5,
    maxWidth: "80%",
  },
  capsuleArea: {
    ...mobileTheme.type.captionStrong,
  },
  capsuleSub: {
    ...mobileTheme.type.captionStrong,
    maxWidth: 130,
  },
  capsuleArrow: {
    marginLeft: 2,
  },
  hintBadge: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  expandedDrawer: {
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  drawerSectionLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  areasRow: {
    gap: 6,
  },
  areaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  areaChipText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  areaChipTextActive: {
    color: mobileTheme.colors.onPrimary,
    ...mobileTheme.type.captionStrong,
  },
  subsWrap: {
    gap: 5,
  },
  subItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subTextWrap: {
    flex: 1,
  },
  subTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },
  subDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  generalInputBox: {
    marginTop: 2,
  },
  textInput: {
    height: 38,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.sm,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  pressed: {
    opacity: 0.75,
  },
}));
