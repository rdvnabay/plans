import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { mobileTheme, themedStyles } from "@/theme";
import {
  calculatePortfolioTotals,
  describeWeekdaysShort,
  getBranchSpec,
  resolveBranchToneColor,
  SYSTEM_SPORT_BRANCHES,
  WEEKDAY_SHORT_LABELS,
  type SharedSportsPrototypeProps,
} from "./types";

export function BentoArenaPrototype({
  activeBranches,
  selectedDayIndex,
  onOpenBranchSelector,
  onOpenPlanGoalModal,
  onToggleTodaySession,
}: SharedSportsPrototypeProps) {
  const totals = calculatePortfolioTotals(activeBranches);
  const dayLabel = WEEKDAY_SHORT_LABELS[selectedDayIndex] ?? "Bugün";

  return (
    <View style={styles.stack}>
      {/* 1. Üst 2×2 Bento Kuşbakışı Özeti */}
      <View style={styles.bentoGrid}>
        <Card style={styles.bentoBox}>
          <View style={styles.bentoIconRow}>
            <Ionicons name="flame-outline" size={18} color={mobileTheme.colors.primary} />
            <Text style={styles.bentoLabel}>HAFTALIK SÜRE</Text>
          </View>
          <Text style={styles.bentoBigValue}>
            {totals.totalCompletedMinutes} <Text style={styles.bentoUnit}>/ {totals.totalGoalMinutes} dk</Text>
          </Text>
          <ProgressBar
            value={totals.overallProgressRatio}
            label={`Toplam süre hedefi yüzde ${Math.round(totals.overallProgressRatio * 100)}`}
          />
        </Card>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="İlgilendiğim spor dallarını seç veya değiştir"
          onPress={onOpenBranchSelector}
          style={({ pressed }) => [styles.bentoPressable, pressed && styles.pressed]}
        >
          <Card style={styles.bentoBoxFill}>
            <View style={styles.bentoIconRow}>
              <Ionicons name="grid-outline" size={18} color={mobileTheme.colors.accent} />
              <Text style={styles.bentoLabel}>SEÇİLİ DALLAR</Text>
            </View>
            <Text style={styles.bentoBigValue}>
              {activeBranches.length} <Text style={styles.bentoUnit}>/ {SYSTEM_SPORT_BRANCHES.length} dal</Text>
            </Text>
            <Text style={styles.bentoActionHint}>Değiştirmek için dokun →</Text>
          </Card>
        </Pressable>

        <Card style={styles.bentoBox}>
          <View style={styles.bentoIconRow}>
            <Ionicons name="calendar-outline" size={18} color={mobileTheme.colors.success} />
            <Text style={styles.bentoLabel}>PROGRAM UYUMU</Text>
          </View>
          <Text style={styles.bentoBigValue}>
            {totals.totalCompletedSessions} <Text style={styles.bentoUnit}>/ {totals.totalPlannedSessions} gün</Text>
          </Text>
          <Text style={styles.bentoSubText}>Haftalık planlanan seanslar</Text>
        </Card>

        <Card style={styles.bentoBox}>
          <View style={styles.bentoIconRow}>
            <Ionicons name="navigate-outline" size={18} color={mobileTheme.colors.warning} />
            <Text style={styles.bentoLabel}>MESAFE HEDEFİ</Text>
          </View>
          <Text style={styles.bentoBigValue}>
            {totals.totalDistanceGoalKm > 0 ? (
              <>
                {totals.totalCompletedDistanceKm}{" "}
                <Text style={styles.bentoUnit}>/ {totals.totalDistanceGoalKm} km</Text>
              </>
            ) : (
              "Kapalı"
            )}
          </Text>
          <Text style={styles.bentoSubText}>Koşu, yürüyüş, bisiklet, yüzme</Text>
        </Card>
      </View>

      {/* 2. İlgilenilen Spor Dalları Bento Kartları */}
      <View style={styles.bentoGrid}>
        {activeBranches.map(item => {
          const spec = getBranchSpec(item.branch);
          const toneColor = resolveBranchToneColor(spec.tone);
          const ratio = item.weeklyGoalMinutes > 0 ? Math.min(1, item.completedMinutes / item.weeklyGoalMinutes) : 0;
          const isDoneToday = item.completedWeekdays.includes(selectedDayIndex);

          return (
            <Card key={item.branch} style={styles.branchTile}>
              <View style={styles.tileHeader}>
                <View style={styles.tileIcon}>
                  <Ionicons name={spec.icon} size={20} color={toneColor} />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.branch} program ve hedef ayarlarını aç`}
                  onPress={() => onOpenPlanGoalModal(item.branch)}
                  style={({ pressed }) => [styles.tileEditBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="options-outline" size={16} color={mobileTheme.colors.primary} />
                </Pressable>
              </View>

              <Text numberOfLines={1} style={styles.tileBranchName}>
                {item.branch}
              </Text>
              <Text numberOfLines={1} style={styles.tileDaysText}>
                {describeWeekdaysShort(item.weekdays)} · {item.sessionMinutes} dk
              </Text>

              <View style={styles.tileProgressWrap}>
                <Text style={styles.tileGoalText}>
                  Hedef: {item.completedMinutes}/{item.weeklyGoalMinutes} dk
                </Text>
                <ProgressBar value={ratio} color={toneColor} label={`${item.branch} hedef ilerlemesi`} />
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isDoneToday }}
                accessibilityLabel={`${item.branch} ${dayLabel} antrenmanını ${isDoneToday ? "geri al" : "tamamla"}`}
                onPress={() => onToggleTodaySession(item.branch, selectedDayIndex)}
                style={({ pressed }) => [
                  styles.tileQuickBtn,
                  isDoneToday && styles.tileQuickBtnDone,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={isDoneToday ? "checkmark-circle" : "add-circle-outline"}
                  size={16}
                  color={isDoneToday ? mobileTheme.colors.success : mobileTheme.colors.primary}
                />
                <Text style={[styles.tileQuickBtnText, isDoneToday && styles.tileQuickBtnTextDone]}>
                  {isDoneToday ? `${dayLabel} Yapıldı` : `${dayLabel} +${item.sessionMinutes}dk`}
                </Text>
              </Pressable>
            </Card>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Programa yeni spor dalı dahil et veya çıkar"
          onPress={onOpenBranchSelector}
          style={({ pressed }) => [styles.addTilePressable, pressed && styles.pressed]}
        >
          <Ionicons name="add-circle-outline" size={28} color={mobileTheme.colors.primary} />
          <Text style={styles.addTileTitle}>Spor Dalı Seç / Değiştir</Text>
          <Text style={styles.addTileSub}>10 branştan dilediğini ekle</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: mobileTheme.spacing.md },
  bentoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  bentoBox: { flexBasis: "47%", flexGrow: 1, gap: 8, padding: 14 },
  bentoPressable: { flexBasis: "47%", flexGrow: 1 },
  bentoBoxFill: { flex: 1, gap: 8, padding: 14 },
  bentoIconRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  bentoLabel: { ...mobileTheme.type.caption, fontWeight: "800", color: mobileTheme.colors.textSecondary },
  bentoBigValue: {
    ...mobileTheme.type.heading,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  bentoUnit: { ...mobileTheme.type.caption, fontWeight: "600", color: mobileTheme.colors.textSecondary },
  bentoSubText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  bentoActionHint: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  branchTile: { flexBasis: "47%", flexGrow: 1, gap: 8, padding: 14 },
  tileHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  tileEditBtn: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -8,
    marginTop: -8,
  },
  tileBranchName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  tileDaysText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  tileProgressWrap: { gap: 4 },
  tileGoalText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  tileQuickBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
  },
  tileQuickBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  tileQuickBtnText: { ...mobileTheme.type.caption, fontWeight: "700", color: mobileTheme.colors.primary },
  tileQuickBtnTextDone: { color: mobileTheme.colors.success },
  addTilePressable: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 170,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    gap: 6,
  },
  addTileTitle: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    textAlign: "center",
  },
  addTileSub: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, textAlign: "center" },
  pressed: { opacity: 0.8 },
}));
