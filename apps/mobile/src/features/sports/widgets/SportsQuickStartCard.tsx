import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QuickTemplate = {
  id: string;
  title: string;
  branch: string;
  durationMinutes: number;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
};

type SportsQuickStartCardProps = {
  onSelectTemplate?: (branch: string, durationMinutes: number) => void;
};

export function SportsQuickStartCard({ onSelectTemplate }: SportsQuickStartCardProps) {
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);

  const templates: QuickTemplate[] = [
    {
      id: "1",
      title: "30 dk Tempolu Yürüyüş",
      branch: "Yürüyüş",
      durationMinutes: 30,
      category: "Düşük Yoğunluk • Park",
      icon: "walk",
      color: mobileTheme.colors.success,
    },
    {
      id: "2",
      title: "45 dk Üst Vücut Güç",
      branch: "Fitness / Ağırlık",
      durationMinutes: 45,
      category: "Ağırlık • Spor Salonu",
      icon: "barbell",
      color: mobileTheme.colors.primary,
    },
    {
      id: "3",
      title: "15 dk Sabah Esneme",
      branch: "Yoga / Esneme",
      durationMinutes: 15,
      category: "Mobilite • Ev / Mat",
      icon: "body",
      color: mobileTheme.colors.accent,
    },
  ];

  const handlePress = (tmpl: QuickTemplate) => {
    setActiveTemplate(tmpl.id);
    if (onSelectTemplate) {
      onSelectTemplate(tmpl.branch, tmpl.durationMinutes);
    }
  };

  return (
    <Card style={styles.card}>
      {/* Başlık */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="flash-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Başlatıcı</Text>
            <Text style={styles.cardSubtitle}>Favori veya planlı şablonlar</Text>
          </View>
        </View>

        <Ionicons name="ellipsis-horizontal" size={18} color={mobileTheme.colors.textMuted} />
      </View>

      {/* Şablon Kartları */}
      <View style={styles.templateList}>
        {templates.map(tmpl => {
          const isSelected = activeTemplate === tmpl.id;
          return (
            <Pressable
              key={tmpl.id}
              style={[styles.templateItem, isSelected && styles.templateItemSelected]}
              onPress={() => handlePress(tmpl)}
              accessibilityRole="button"
              accessibilityLabel={`${tmpl.title} başlat`}
            >
              <View style={[styles.templateIconWrap, { backgroundColor: `${tmpl.color}18` }]}>
                <Ionicons name={tmpl.icon} size={18} color={tmpl.color} />
              </View>

              <View style={styles.templateInfo}>
                <Text style={styles.templateTitle}>{tmpl.title}</Text>
                <Text style={styles.templateCategory}>{tmpl.category}</Text>
              </View>

              <View style={[styles.startBtn, isSelected && styles.startBtnActive]}>
                <Ionicons
                  name={isSelected ? "checkmark" : "play"}
                  size={14}
                  color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
                <Text style={[styles.startBtnText, isSelected && styles.startBtnTextActive]}>
                  {isSelected ? "Seçildi" : "Başlat"}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 16,
    padding: 18,
    borderRadius: mobileTheme.radius.xl,
    backgroundColor: mobileTheme.colors.surface,
    borderColor: mobileTheme.colors.border,
    borderWidth: 1,
    ...mobileTheme.shadow.card,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.title,
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  templateList: {
    gap: 10,
  },
  templateItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  templateItemSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: `${mobileTheme.colors.primary}0D`,
  },
  templateIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  templateInfo: {
    flex: 1,
    gap: 2,
  },
  templateTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  templateCategory: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: `${mobileTheme.colors.primary}18`,
  },
  startBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  startBtnText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  startBtnTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
}));
