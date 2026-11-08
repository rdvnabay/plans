import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { moduleCatalog } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

export interface DashboardZenHeroHeaderProps {
  activeCount?: number;
}

export function DashboardZenHeroHeader({ activeCount = 4 }: DashboardZenHeroHeaderProps) {
  return (
    <View style={styles.container}>
      {/* Günlük Zen Selamlama & Başlık */}
      <View style={styles.headerTitleWrap}>
        <Text style={styles.dateLabel}>8 KASIM 2026 · PAZAR</Text>
        <Text style={styles.mainTitle}>Günün Dengesi</Text>
        <Text style={styles.subtitle}>
          {activeCount >= 4
            ? "Ruh, zihin ve beden dengede. Bugün harika bir ritim yakaladın."
            : "Günün sakin temposunda adımlarını at, odağını koru."}
        </Text>
      </View>

      {/* 6 Alanın Canlı Takımyıldızı (Interactive Constellation Pills) */}
      <View style={styles.constellationContainer}>
        <View style={styles.constellationHeader}>
          <Text style={styles.constellationTitle}>GELİŞİM ALANLARI</Text>
          <View style={styles.activeCounterBadge}>
            <Text style={styles.activeCounterText}>{activeCount}/6 Aktif</Text>
          </View>
        </View>

        <View style={styles.pillsGrid}>
          {moduleCatalog.map(module => {
            // İlk 4 alan aktif simülasyonu
            const isActive = ["islam", "library", "language", "sports"].includes(module.key);

            return (
              <Pressable
                key={module.key}
                accessibilityRole="button"
                accessibilityLabel={`${module.title} alanına git${isActive ? ", bugün aktif" : ""}`}
                onPress={() => router.push(module.route)}
                style={({ pressed }) => [styles.pill, isActive && styles.pillActive, pressed && styles.pillPressed]}
              >
                <View
                  style={[
                    styles.pillIconWrap,
                    isActive ? { backgroundColor: module.color } : styles.pillIconWrapInactive,
                  ]}
                >
                  <Ionicons
                    name={module.icon}
                    size={14}
                    color={isActive ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
                  />
                </View>

                <Text style={[styles.pillText, isActive && styles.pillTextActive]} numberOfLines={1}>
                  {module.title}
                </Text>

                {isActive && <View style={styles.activeDot} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
  },
  headerTitleWrap: {
    gap: 4,
  },
  dateLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    color: mobileTheme.colors.primary,
  },
  mainTitle: {
    ...mobileTheme.type.display,
    fontSize: 26,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  subtitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 18,
  },
  constellationContainer: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 12,
  },
  constellationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  constellationTitle: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  activeCounterBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
  },
  activeCounterText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  pillsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pillActive: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surface,
  },
  pillPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  pillIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  pillIconWrapInactive: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  pillText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  pillTextActive: {
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
}));
