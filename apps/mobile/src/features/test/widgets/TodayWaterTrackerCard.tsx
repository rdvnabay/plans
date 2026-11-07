import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type WaterTrackerProps = {
  initialGlasses?: number;
  targetGlasses?: number;
  glassMl?: number;
};

/**
 * Günlük Su & Hidrasyon Takibi:
 * 8 bardaklık görsel hidrasyon hedefi, tek tıkla bardak ekleme ve son içme saati.
 */
export function TodayWaterTrackerCard({ initialGlasses = 6, targetGlasses = 8, glassMl = 250 }: WaterTrackerProps) {
  const [glasses, setGlasses] = useState(initialGlasses);

  const totalMl = glasses * glassMl;
  const targetMl = targetGlasses * glassMl;
  const percent = Math.min(Math.round((totalMl / targetMl) * 100), 100);
  const remainingGlasses = Math.max(0, targetGlasses - glasses);

  const addGlass = (qty: number) => {
    setGlasses(prev => Math.min(prev + qty, 12));
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Durum */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="water" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Su Tüketimi</Text>
            <Text style={styles.cardSubtitle}>Zihinsel odak için hidrasyon</Text>
          </View>
        </View>

        <View style={styles.percentBadge}>
          <Text style={styles.percentText}>%{percent}</Text>
        </View>
      </View>

      {/* Büyük Miktar Banner */}
      <View style={styles.amountBanner}>
        <View style={styles.amountCol}>
          <Text style={styles.amountValue}>
            {totalMl} <Text style={styles.unitText}>ml</Text>
          </Text>
          <Text style={styles.targetText}>
            Hedef: {targetMl} ml ({targetGlasses} bardak)
          </Text>
        </View>

        <View style={styles.remainingCol}>
          <Text style={styles.remainingVal}>
            {remainingGlasses === 0 ? "Tamamlandı! 🎉" : `${remainingGlasses} bardak kaldı`}
          </Text>
          <Text style={styles.lastTimeText}>Son içme: 35 dk önce</Text>
        </View>
      </View>

      {/* 8 Bardak İkon Göstergesi */}
      <View style={styles.glassesRow}>
        {Array.from({ length: targetGlasses }).map((_, index) => {
          const isFilled = index < glasses;

          return (
            <View key={index} style={[styles.glassIconBox, isFilled && styles.glassIconBoxFilled]}>
              <Ionicons
                name="water"
                size={16}
                color={isFilled ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
              />
            </View>
          );
        })}
      </View>

      {/* Hızlı Ekleme Butonları */}
      <View style={styles.btnRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="1 bardak su ekle (250 ml)"
          onPress={() => addGlass(1)}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={16} color={mobileTheme.colors.onPrimary} />
          <Text style={styles.addBtnText}>+1 Bardak (250 ml)</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="2 bardak su ekle (500 ml)"
          onPress={() => addGlass(2)}
          style={styles.addBtnSecondary}
        >
          <Text style={styles.addBtnSecondaryText}>+500 ml Şişe</Text>
        </Pressable>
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
  percentBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  percentText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.primary,
  },
  amountBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  amountCol: {
    gap: 2,
  },
  amountValue: {
    ...mobileTheme.type.heading,
    fontSize: 20,
    color: mobileTheme.colors.text,
  },
  unitText: {
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    fontWeight: "normal",
  },
  targetText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  remainingCol: {
    alignItems: "flex-end",
    gap: 2,
  },
  remainingVal: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  lastTimeText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  glassesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  glassIconBox: {
    flex: 1,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  glassIconBoxFilled: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  btnRow: {
    flexDirection: "row",
    gap: 8,
  },
  addBtn: {
    flex: 1.5,
    minHeight: 48,
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: mobileTheme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  addBtnText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.onPrimary,
  },
  addBtnSecondary: {
    flex: 1,
    minHeight: 48,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  addBtnSecondaryText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
}));
