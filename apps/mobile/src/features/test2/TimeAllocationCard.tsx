import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { formatDuration } from "@personalhub/shared";
import { metaFor } from "@/features/activity";
import { mobileTheme, themedStyles } from "@/theme";
import type { MacroBucketKey, MacroTimeBucket, ModuleTimeAllocation } from "./types";

type TimeAllocationCardProps = {
  macroBuckets: MacroTimeBucket[];
  byModule: ModuleTimeAllocation[];
  totalFocusMinutes: number;
  plannedTotalMinutes: number;
  calibrationNote: string;
};

function bucketColor(key: MacroBucketKey): string {
  switch (key) {
    case "sleep":
      return mobileTheme.colors.primaryDeep;
    case "focus":
      return mobileTheme.colors.success;
    case "routine":
      return mobileTheme.colors.accent;
    case "free":
      return mobileTheme.colors.textMuted;
  }
}

export function TimeAllocationCard({
  macroBuckets,
  byModule,
  totalFocusMinutes,
  plannedTotalMinutes,
  calibrationNote,
}: TimeAllocationCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.headerTextCol}>
          <Text style={styles.cardTitle}>Günü Neye Ayırdın?</Text>
          <Text style={styles.cardSubtitle}>24 saatlik yaşam dengesi ve odak alanları kırılımı</Text>
        </View>
      </View>

      <View style={styles.macroSection}>
        <View style={styles.stackedBar}>
          {macroBuckets.map(bucket => (
            <View
              key={bucket.key}
              style={[
                styles.stackedSegment,
                {
                  flex: Math.max(8, bucket.percent),
                  backgroundColor: bucketColor(bucket.key),
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.macroGrid}>
          {macroBuckets.map(bucket => (
            <View key={bucket.key} style={styles.macroTile}>
              <View style={styles.macroTileHeader}>
                <View style={[styles.macroDot, { backgroundColor: bucketColor(bucket.key) }]} />
                <Text style={styles.macroLabel} numberOfLines={1}>
                  {bucket.label}
                </Text>
              </View>
              <View style={styles.macroValueRow}>
                <Text style={styles.macroDuration}>{formatDuration(bucket.minutes)}</Text>
                <Text style={styles.macroPercent}>%{bucket.percent}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.moduleSection}>
        <View style={styles.moduleSectionHeader}>
          <Text style={styles.sectionTitle}>Gelişim Alanları & Kazanımlar</Text>
          <Text style={styles.sectionMeta}>
            {formatDuration(totalFocusMinutes)} gerçekleşen / {formatDuration(plannedTotalMinutes)} plan
          </Text>
        </View>

        {byModule.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Bu gün için henüz alan kaydı bulunmuyor. Üstteki senaryolardan örnek dağılımları inceleyebilirsin.
            </Text>
          </View>
        ) : (
          <View style={styles.moduleList}>
            {byModule.map(item => {
              const meta = metaFor(item.module);
              const fillWidth = `${Math.max(8, Math.min(100, item.sharePercent))}%` as const;
              return (
                <View key={item.module} style={styles.moduleRow}>
                  <View style={styles.moduleTopRow}>
                    <View style={styles.moduleTitleGroup}>
                      <View style={[styles.moduleIconWrap, { backgroundColor: meta.tint }]}>
                        <Ionicons name={meta.icon} size={16} color={meta.color} />
                      </View>
                      <View style={styles.moduleTextCol}>
                        <Text style={styles.moduleName}>{meta.name}</Text>
                        <Text style={styles.moduleSubMetric}>{item.highlightMetric}</Text>
                      </View>
                    </View>

                    <View style={styles.moduleRightCol}>
                      <Text style={styles.moduleActual}>
                        {formatDuration(item.actualMinutes)}
                        <Text style={styles.moduleShare}> · %{item.sharePercent}</Text>
                      </Text>
                      {item.plannedMinutes > 0 && (
                        <Text style={styles.modulePlanned}>Plan: {formatDuration(item.plannedMinutes)}</Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.moduleBarTrack}>
                    <View style={[styles.moduleBarFill, { width: fillWidth, backgroundColor: meta.color }]} />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.calibrationBox}>
        <Ionicons name="analytics-outline" size={16} color={mobileTheme.colors.primaryDeep} />
        <Text style={styles.calibrationText}>{calibrationNote}</Text>
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    backgroundColor: mobileTheme.colors.surface,
    borderRadius: mobileTheme.radius.lg,
    padding: mobileTheme.spacing.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  macroSection: {
    gap: mobileTheme.spacing.sm,
  },
  stackedBar: {
    flexDirection: "row",
    height: 14,
    borderRadius: mobileTheme.radius.full,
    overflow: "hidden",
    gap: 3,
  },
  stackedSegment: {
    borderRadius: mobileTheme.radius.full,
  },
  macroGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.xs,
  },
  macroTile: {
    flexGrow: 1,
    flexBasis: "47%",
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    gap: 4,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  macroTileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  macroDot: {
    width: 8,
    height: 8,
    borderRadius: mobileTheme.radius.full,
  },
  macroLabel: {
    flex: 1,
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  macroValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  macroDuration: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  macroPercent: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  divider: {
    height: 1,
    backgroundColor: mobileTheme.colors.border,
  },
  moduleSection: {
    gap: mobileTheme.spacing.sm,
  },
  moduleSectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.xs,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.text,
  },
  sectionMeta: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  emptyBox: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.md,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  moduleList: {
    gap: mobileTheme.spacing.md,
  },
  moduleRow: {
    gap: 6,
  },
  moduleTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  moduleTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    flex: 1,
  },
  moduleTextCol: {
    flex: 1,
  },
  moduleIconWrap: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleName: {
    ...mobileTheme.type.label,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  moduleSubMetric: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  moduleRightCol: {
    alignItems: "flex-end",
  },
  moduleActual: {
    ...mobileTheme.type.label,
    fontWeight: "800",
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  moduleShare: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  modulePlanned: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  moduleBarTrack: {
    height: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  moduleBarFill: {
    height: "100%",
    borderRadius: mobileTheme.radius.full,
  },
  calibrationBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderRadius: mobileTheme.radius.md,
    padding: mobileTheme.spacing.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  calibrationText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
