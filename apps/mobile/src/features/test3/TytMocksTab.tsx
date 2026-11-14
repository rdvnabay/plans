import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytMockEntry } from "./types";
import {
  computeMockDelta,
  formatShortTurkishDate,
  formatTytNet,
  getErrorCauseMeta,
  getSubjectMeta,
  resolveToneColors,
} from "./tytData";

type TytMocksTabProps = {
  mocks: readonly TytMockEntry[];
  targetNet: number;
  onOpenNewMock: () => void;
  onSelectMock: (mock: TytMockEntry) => void;
};

/** TYT mock exam cockpit: latest snapshot, fast entry trigger, and per-section comparison cards. */
export function TytMocksTab({ mocks, targetNet, onOpenNewMock, onSelectMock }: TytMocksTabProps) {
  const latest = mocks[0] ?? null;
  const bestNet = mocks.reduce((best, item) => Math.max(best, item.totalNet), 0);
  const gapToTarget = latest ? Math.round((targetNet - latest.totalNet) * 100) / 100 : targetNet;

  return (
    <View style={styles.root}>
      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryBlock}>
            <Text style={styles.summaryLabel}>Son TYT Denemesi</Text>
            <Text style={styles.summaryValue}>{latest ? `${formatTytNet(latest.totalNet)} net` : "--"}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryBlock}>
            <Text style={styles.summaryLabel}>En Yüksek</Text>
            <Text style={styles.summaryValue}>{mocks.length > 0 ? `${formatTytNet(bestNet)} net` : "--"}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryBlock}>
            <Text style={styles.summaryLabel}>Hedefe Kalan</Text>
            <Text style={[styles.summaryValue, gapToTarget <= 0 && styles.goalMet]}>
              {gapToTarget <= 0 ? "Hedef aşıldı" : `${formatTytNet(gapToTarget)} net`}
            </Text>
          </View>
        </View>

        <Button label="+ Yeni TYT Denemesi Gir" onPress={onOpenNewMock} />
      </Card>

      <SectionHeader title="Deneme Geçmişi" trailing={<Text style={styles.countText}>{mocks.length} kayıt</Text>} />

      {mocks.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Henüz TYT denemesi eklenmedi</Text>
          <Text style={styles.emptyText}>
            Kurumsal veya bireysel çözdüğün denemenin D/Y sayılarını 30 saniyede gir.
          </Text>
        </Card>
      ) : (
        <View style={styles.list}>
          {mocks.map(mock => {
            const { totalDelta } = computeMockDelta(mocks, mock.id);
            const cause = getErrorCauseMeta(mock.dominantCause);
            const causeTone = resolveToneColors(cause.tone);
            const deltaPositive = totalDelta !== null && totalDelta >= 0;

            return (
              <Pressable
                key={mock.id}
                accessibilityRole="button"
                accessibilityLabel={`${mock.title}, toplam ${formatTytNet(mock.totalNet)} net`}
                onPress={() => onSelectMock(mock)}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <Card style={styles.mockCard}>
                  <View style={styles.mockTop}>
                    <View style={styles.mockTitleWrap}>
                      <Text style={styles.mockTitle}>{mock.title}</Text>
                      <Text style={styles.mockDate}>
                        {formatShortTurkishDate(mock.dateKey)} · {mock.durationMinutes} dk
                      </Text>
                    </View>
                    <View style={styles.netBadge}>
                      <Text style={styles.netBadgeValue}>{formatTytNet(mock.totalNet)}</Text>
                      <Text style={styles.netBadgeUnit}>net</Text>
                    </View>
                  </View>

                  <View style={styles.tagsRow}>
                    {totalDelta !== null ? (
                      <View style={[styles.deltaChip, deltaPositive ? styles.deltaUp : styles.deltaDown]}>
                        <Ionicons
                          name={deltaPositive ? "trending-up-outline" : "trending-down-outline"}
                          size={14}
                          color={deltaPositive ? mobileTheme.colors.success : mobileTheme.colors.danger}
                        />
                        <Text style={[styles.deltaText, deltaPositive ? styles.deltaUpText : styles.deltaDownText]}>
                          {deltaPositive ? `+${formatTytNet(totalDelta)}` : formatTytNet(totalDelta)} net
                        </Text>
                      </View>
                    ) : null}

                    <View style={[styles.causeChip, { backgroundColor: causeTone.softBg }]}>
                      <Text style={[styles.causeText, { color: causeTone.color }]}>{cause.label}</Text>
                    </View>

                    {mock.flaggedTopics.length > 0 ? (
                      <Text style={styles.flaggedText}>{mock.flaggedTopics.length} eksik konu</Text>
                    ) : null}
                  </View>

                  <View style={styles.sectionsGrid}>
                    {mock.sections.map(sec => {
                      const meta = getSubjectMeta(sec.section);
                      return (
                        <View key={sec.section} style={styles.secBox}>
                          <Text style={styles.secLabel}>{meta.shortLabel}</Text>
                          <Text style={styles.secNet}>{formatTytNet(sec.net)}</Text>
                        </View>
                      );
                    })}
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  summaryCard: { gap: mobileTheme.spacing.md },
  summaryRow: { flexDirection: "row", alignItems: "center" },
  summaryBlock: { flex: 1, gap: 4 },
  summaryDivider: { width: 1, height: 34, backgroundColor: mobileTheme.colors.border, marginHorizontal: 10 },
  summaryLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  summaryValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  goalMet: { color: mobileTheme.colors.success },
  countText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  list: { gap: 12 },
  mockCard: { gap: mobileTheme.spacing.sm },
  mockTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  mockTitleWrap: { flex: 1, gap: 2 },
  mockTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  mockDate: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  netBadge: { alignItems: "flex-end" },
  netBadgeValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  netBadgeUnit: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  tagsRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  deltaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  deltaUp: { backgroundColor: mobileTheme.colors.primarySoft },
  deltaDown: { backgroundColor: mobileTheme.colors.dangerSoft },
  deltaText: { ...mobileTheme.type.caption, fontWeight: "700", fontVariant: ["tabular-nums"] },
  deltaUpText: { color: mobileTheme.colors.success },
  deltaDownText: { color: mobileTheme.colors.danger },
  causeChip: { borderRadius: mobileTheme.radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  causeText: { ...mobileTheme.type.caption, fontWeight: "600" },
  flaggedText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  sectionsGrid: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  secBox: {
    flex: 1,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 2,
  },
  secLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  secNet: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  emptyCard: { gap: 6 },
  emptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  emptyText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.85 },
}));
