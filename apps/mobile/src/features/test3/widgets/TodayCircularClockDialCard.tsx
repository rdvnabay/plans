import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type DayPhase = {
  id: string;
  name: string;
  timeRange: string;
  icon: keyof typeof Ionicons.glyphMap;
  completion: number;
  highlight: string;
  status: "active" | "done" | "upcoming";
};

const PHASES: DayPhase[] = [
  {
    id: "morning",
    name: "Sabah Fazı",
    timeRange: "06:00 - 12:00",
    icon: "sunny-outline",
    completion: 100,
    highlight: "Esneme + TYT Matematik (Bitti ✅)",
    status: "done",
  },
  {
    id: "afternoon",
    name: "Öğle & İkindi",
    timeRange: "12:00 - 18:00",
    icon: "partly-sunny-outline",
    completion: 65,
    highlight: "İngilizce B2 + Yürüyüş (Devam Ediyor ⏳)",
    status: "active",
  },
  {
    id: "evening",
    name: "Akşam Fazı",
    timeRange: "18:00 - 23:00",
    icon: "moon-outline",
    completion: 20,
    highlight: "Kitap Okuma & Gün Sonu Değerlendirmesi",
    status: "upcoming",
  },
  {
    id: "night",
    name: "Gece Dinlenmesi",
    timeRange: "23:00 - 06:00",
    icon: "bed-outline",
    completion: 0,
    highlight: "7.5 Saat Kaliteli Uyku & Zihinsel Yenilenme",
    status: "upcoming",
  },
];

/**
 * 24 Saatlik Gün Kadranı & Fazları:
 * Günün 4 ana zaman dilimi, ilerleme halkaları ve aktif faz odağı.
 */
export function TodayCircularClockDialCard() {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>("afternoon");

  const selectedPhase = PHASES.find(p => p.id === selectedPhaseId) ?? PHASES[1];

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Aktif Faz */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="compass-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>24 Saatlik Gün Kadranı</Text>
            <Text style={styles.cardSubtitle}>Günün döngüsü ve faz dengesi</Text>
          </View>
        </View>

        <View style={styles.currentBadge}>
          <Text style={styles.currentBadgeText}>Şu An: {selectedPhase.name}</Text>
        </View>
      </View>

      {/* 4 Faz Butonları / Kadran Şeritleri */}
      <View style={styles.phasesGrid}>
        {PHASES.map(phase => {
          const isSelected = phase.id === selectedPhaseId;
          const isDone = phase.status === "done";
          const isActive = phase.status === "active";

          return (
            <Pressable
              key={phase.id}
              accessibilityRole="button"
              accessibilityLabel={`${phase.name}, ${phase.timeRange}`}
              onPress={() => setSelectedPhaseId(phase.id)}
              style={[styles.phaseTile, isSelected && styles.phaseTileSelected]}
            >
              <View style={styles.phaseTileHeader}>
                <Ionicons
                  name={phase.icon}
                  size={16}
                  color={isActive ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                />
                <Text style={styles.completionText}>%{phase.completion}</Text>
              </View>

              <Text style={styles.phaseTileName} numberOfLines={1}>
                {phase.name}
              </Text>
              <Text style={styles.phaseTileTime}>{phase.timeRange}</Text>

              <View style={styles.miniTrack}>
                <View
                  style={[
                    styles.miniFill,
                    {
                      width: `${phase.completion}%`,
                      backgroundColor: isDone
                        ? mobileTheme.colors.success
                        : isActive
                          ? mobileTheme.colors.primary
                          : mobileTheme.colors.textMuted,
                    },
                  ]}
                />
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Seçili Faz Detayı */}
      <View style={styles.detailBox}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailTitle}>
            {selectedPhase.name} ({selectedPhase.timeRange})
          </Text>
          <Text style={styles.detailPercent}>%{selectedPhase.completion} Tamamlandı</Text>
        </View>

        <Text style={styles.detailHighlight}>{selectedPhase.highlight}</Text>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  currentBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  currentBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  phasesGrid: {
    flexDirection: "row",
    gap: 8,
  },
  phaseTile: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 48,
  },
  phaseTileSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  phaseTileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  completionText: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  phaseTileName: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  phaseTileTime: {
    ...mobileTheme.type.caption,
    fontSize: 8,
    color: mobileTheme.colors.textMuted,
  },
  miniTrack: {
    height: 3,
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 2,
  },
  miniFill: {
    height: "100%",
  },
  detailBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  detailTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.text,
  },
  detailPercent: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  detailHighlight: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    lineHeight: 16,
  },
}));
