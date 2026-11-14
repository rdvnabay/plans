import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Sheet } from "@/components/ui/Sheet";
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

type TytMockDetailSheetProps = {
  mock: TytMockEntry | null;
  allMocks: readonly TytMockEntry[];
  onClose: () => void;
  onAddFlaggedToPlan: (mock: TytMockEntry) => void;
};

/** Mock exam detail view: subject-level D/Y/B bars, delta vs previous mock, and loop-to-plan CTA. */
export function TytMockDetailSheet({ mock, allMocks, onClose, onAddFlaggedToPlan }: TytMockDetailSheetProps) {
  if (!mock) return null;

  const { totalDelta, sectionDeltas } = computeMockDelta(allMocks, mock.id);
  const dominantMeta = getErrorCauseMeta(mock.dominantCause);
  const causeTone = resolveToneColors(dominantMeta.tone);

  return (
    <Sheet visible={Boolean(mock)} title={mock.title} onClose={onClose}>
      <View style={styles.root}>
        <Card style={styles.topCard}>
          <View style={styles.topRow}>
            <View style={styles.netCol}>
              <Text style={styles.netLabel}>Toplam TYT Neti</Text>
              <Text style={styles.netBig}>{formatTytNet(mock.totalNet)} / 120</Text>
            </View>
            {totalDelta !== null ? (
              <View style={[styles.deltaBadge, totalDelta >= 0 ? styles.deltaUp : styles.deltaDown]}>
                <Text style={[styles.deltaText, totalDelta >= 0 ? styles.deltaUpText : styles.deltaDownText]}>
                  {totalDelta >= 0 ? `+${formatTytNet(totalDelta)}` : formatTytNet(totalDelta)} öncekiyle fark
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.dateMeta}>
            {formatShortTurkishDate(mock.dateKey)} · {mock.durationMinutes} dk
          </Text>
        </Card>

        <View style={styles.sections}>
          {mock.sections.map(sec => {
            const meta = getSubjectMeta(sec.section);
            const tone = resolveToneColors(meta.tone);
            const secDelta = sectionDeltas[sec.section];
            return (
              <Card key={sec.section} style={styles.secCard}>
                <View style={styles.secHeader}>
                  <Text style={styles.secTitle}>{meta.label}</Text>
                  <View style={styles.secRight}>
                    {secDelta !== undefined ? (
                      <Text style={[styles.secDelta, secDelta >= 0 ? styles.deltaUpText : styles.deltaDownText]}>
                        {secDelta >= 0 ? `+${formatTytNet(secDelta)}` : formatTytNet(secDelta)}
                      </Text>
                    ) : null}
                    <Text style={styles.secNet}>{formatTytNet(sec.net)} net</Text>
                  </View>
                </View>
                <ProgressBar
                  value={meta.questionCount > 0 ? sec.net / meta.questionCount : 0}
                  color={tone.color}
                  label={`${meta.label} net`}
                />
                <Text style={styles.secBreakdown}>
                  {sec.correct} Doğru · {sec.incorrect} Yanlış · {sec.empty} Boş ({meta.questionCount} soru)
                </Text>
              </Card>
            );
          })}
        </View>

        <Card style={styles.causeCard}>
          <View style={styles.causeHeader}>
            <View style={[styles.causeIconWrap, { backgroundColor: causeTone.softBg }]}>
              <Ionicons name={dominantMeta.icon} size={18} color={causeTone.color} />
            </View>
            <View style={styles.causeBody}>
              <Text style={styles.causeLabel}>Baskın Hata Nedeni: {dominantMeta.label}</Text>
              <Text style={styles.causeHint}>{dominantMeta.hint}</Text>
            </View>
          </View>
        </Card>

        {mock.flaggedTopics.length > 0 ? (
          <Card style={styles.flaggedCard}>
            <Text style={styles.flaggedTitle}>İşaretlenen Eksik Konular</Text>
            {mock.flaggedTopics.map((item, idx) => {
              const secMeta = getSubjectMeta(item.section);
              const itemCause = getErrorCauseMeta(item.cause);
              return (
                <Text key={`${item.section}-${item.topic}-${idx}`} style={styles.flaggedRow}>
                  • {secMeta.shortLabel} · {item.topic} ({itemCause.shortLabel})
                </Text>
              );
            })}
            <Button
              label="Eksik Konuları Bugünün Planına Ekle"
              onPress={() => {
                onAddFlaggedToPlan(mock);
                onClose();
              }}
            />
          </Card>
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  topCard: { gap: 6 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 10 },
  netCol: { gap: 2 },
  netLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  netBig: { ...mobileTheme.type.title, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  deltaBadge: { borderRadius: mobileTheme.radius.full, paddingHorizontal: 10, paddingVertical: 5 },
  deltaUp: { backgroundColor: mobileTheme.colors.primarySoft },
  deltaDown: { backgroundColor: mobileTheme.colors.dangerSoft },
  deltaText: { ...mobileTheme.type.caption, fontWeight: "700", fontVariant: ["tabular-nums"] },
  deltaUpText: { color: mobileTheme.colors.success },
  deltaDownText: { color: mobileTheme.colors.danger },
  dateMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  sections: { gap: 10 },
  secCard: { gap: 8, padding: 12 },
  secHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  secTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  secRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  secDelta: { ...mobileTheme.type.caption, fontWeight: "700", fontVariant: ["tabular-nums"] },
  secNet: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  secBreakdown: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  causeCard: { gap: 6 },
  causeHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  causeIconWrap: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  causeBody: { flex: 1, gap: 2 },
  causeLabel: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  causeHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  flaggedCard: { gap: 10 },
  flaggedTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  flaggedRow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
