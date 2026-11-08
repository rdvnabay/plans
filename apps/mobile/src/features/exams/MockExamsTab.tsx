import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { MockExamDto } from "@personalhub/api-client";
import { findExamSection, mockInsights, summarizeMockTrend, type ExamKind, type MockScope } from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { Sheet } from "@/components/ui/Sheet";
import { formatNet, useMockExams } from "@/features/exams/api";
import { NetTrendChart } from "@/features/exams/NetTrendChart";
import { formatShortDate } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

export const scopeLabels: Record<MockScope, string> = {
  fullExam: "Tam deneme",
  subject: "Branş",
  topic: "Konu testi",
};

type MockExamsTabProps = {
  examType: ExamKind;
  targetNet: number | null;
  onAddMock: () => void;
};

export function MockExamsTab({ examType, targetNet, onAddMock }: MockExamsTabProps) {
  const mocks = useMockExams(examType);
  const [selectedScope, setSelectedScope] = useState<MockScope | "all">("all");
  const [detail, setDetail] = useState<MockExamDto | null>(null);

  return (
    <QueryState query={mocks} loadingText="Denemeler yükleniyor…">
      {data => {
        if (data.length === 0) {
          return (
            <EmptyState
              icon="document-text-outline"
              title="Henüz deneme yok"
              message="Deneme sonuçlarını girdikçe net gelişimin, ders ortalamaların ve tekrar listen burada oluşur."
              actionLabel="İlk denemeni ekle"
              onAction={onAddMock}
            />
          );
        }

        const fullExams = data.filter(mock => mock.scope === "fullExam");
        const trend = summarizeMockTrend(fullExams, "fullExam");
        const sortedAll = [...data].sort((a, b) => b.takenAt.localeCompare(a.takenAt));
        const latestNet = trend.latestNet ?? sortedAll[0]?.totalNet ?? 0;

        const netGap = targetNet !== null ? Number((targetNet - latestNet).toFixed(1)) : null;
        const isTargetAchieved = netGap !== null && netGap <= 0;
        const progressRatio = targetNet ? Math.min(1, Math.max(0, latestNet / targetNet)) : 0;

        const filteredMocks =
          selectedScope === "all" ? sortedAll : sortedAll.filter(mock => mock.scope === selectedScope);

        return (
          <View style={styles.container}>
            {/* 1. Hero Hedef & İvme Kokpiti */}
            <Card style={styles.cockpitHeroCard}>
              <View style={styles.heroHeader}>
                <View>
                  <Text style={styles.heroOverline}>HEDEF DURUMU</Text>
                  <View style={styles.heroTitleRow}>
                    <Text style={styles.heroBigNet}>{formatNet(latestNet)}</Text>
                    {targetNet !== null ? (
                      <Text style={styles.heroTargetNet}>/ {formatNet(targetNet)} Hedef</Text>
                    ) : null}
                  </View>
                </View>
                {netGap !== null ? (
                  <View style={[styles.gapBadge, isTargetAchieved ? styles.gapBadgeSuccess : styles.gapBadgePrimary]}>
                    <Ionicons
                      name={isTargetAchieved ? "checkmark-circle" : "flag-outline"}
                      size={14}
                      color={isTargetAchieved ? mobileTheme.colors.success : mobileTheme.colors.primary}
                    />
                    <Text style={[styles.gapBadgeText, isTargetAchieved && { color: mobileTheme.colors.success }]}>
                      {isTargetAchieved ? "Hedefe Ulaşıldı!" : `${netGap} Net Kaldı`}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Hedef İlerleme Çubuğu */}
              {targetNet !== null ? (
                <View style={styles.heroProgressWrap}>
                  <ProgressBar value={progressRatio} label="Hedef net ilerleme durumu" />
                </View>
              ) : null}

              {/* 3'lü KPI Şeridi */}
              <View style={styles.kpiRow}>
                <View style={styles.kpiItem}>
                  <Text style={styles.kpiLabel}>Son Deneme</Text>
                  <View style={styles.kpiValueRow}>
                    <Text style={styles.kpiValue}>{formatNet(latestNet)}</Text>
                    {trend.delta !== null ? (
                      <View style={[styles.deltaPill, trend.delta >= 0 ? styles.deltaPillUp : styles.deltaPillDown]}>
                        <Ionicons
                          name={trend.delta >= 0 ? "arrow-up" : "arrow-down"}
                          size={10}
                          color={trend.delta >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger}
                        />
                        <Text
                          style={[
                            styles.deltaText,
                            { color: trend.delta >= 0 ? mobileTheme.colors.success : mobileTheme.colors.danger },
                          ]}
                        >
                          {trend.delta >= 0 ? `+${trend.delta}` : trend.delta}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>

                <View style={styles.kpiDivider} />

                <View style={styles.kpiItem}>
                  <Text style={styles.kpiLabel}>Zirve (En İyi)</Text>
                  <Text style={styles.kpiValue}>{formatNet(trend.bestNet ?? latestNet)}</Text>
                </View>

                <View style={styles.kpiDivider} />

                <View style={styles.kpiItem}>
                  <Text style={styles.kpiLabel}>Ortalama</Text>
                  <Text style={styles.kpiValue}>{formatNet(trend.averageNet ?? latestNet)}</Text>
                </View>
              </View>
            </Card>

            {/* 2. Hızlı Eylem & Kapsam Barı */}
            <View style={styles.quickActionBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yeni deneme sonucu ekle"
                onPress={onAddMock}
                style={({ pressed }) => [styles.primaryAddBtn, pressed && styles.pressed]}
              >
                <Ionicons name="add" size={18} color={mobileTheme.colors.surface} />
                <Text style={styles.primaryAddBtnText}>Deneme Ekle</Text>
              </Pressable>

              <View style={styles.scopePillsContainer}>
                {(["all", "fullExam", "subject", "topic"] as const).map(sc => {
                  const isSelected = selectedScope === sc;
                  const label =
                    sc === "all" ? "Tümü" : sc === "fullExam" ? "Genel" : sc === "subject" ? "Branş" : "Konu";
                  return (
                    <Pressable
                      key={sc}
                      accessibilityRole="button"
                      accessibilityLabel={`${label} denemelerini filtrele`}
                      onPress={() => setSelectedScope(sc)}
                      style={[styles.scopePill, isSelected && styles.scopePillActive]}
                    >
                      <Text style={[styles.scopePillText, isSelected && styles.scopePillTextActive]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* 3. İnteraktif Net Gelişim Trendi */}
            {trend.count >= 2 ? (
              <Card style={styles.trendCard}>
                <View style={styles.cardHeaderWithAction}>
                  <View>
                    <Text style={styles.cardSectionTitle}>Net Gelişim Grafiği</Text>
                    <Text style={styles.cardSectionSubtitle}>Tam denemelerdeki puan seyrin</Text>
                  </View>
                  {targetNet !== null ? (
                    <View style={styles.targetRefBadge}>
                      <View style={styles.targetRefDot} />
                      <Text style={styles.targetRefText}>Hedef: {formatNet(targetNet)}</Text>
                    </View>
                  ) : null}
                </View>
                <NetTrendChart
                  points={trend.points.map(p => ({ label: formatShortDate(p.takenAt), net: p.net }))}
                  target={targetNet}
                />
              </Card>
            ) : null}

            {/* 4. Kronolojik Deneme Tüneli (Zaman Çizelgesi) */}
            <View style={styles.sectionTitleBlock}>
              <Text style={styles.listSectionHeading}>Kayıtlı Denemeler ({filteredMocks.length})</Text>
            </View>

            <View style={styles.timelineList}>
              {filteredMocks.map((mock, index) => {
                const isLatest = index === 0;
                return (
                  <View key={mock.id} style={styles.timelineItem}>
                    {/* Sol Çizgi ve Düğüm */}
                    <View style={styles.timelineLeftCol}>
                      <View style={[styles.timelineNode, isLatest && styles.timelineNodeActive]}>
                        {isLatest ? <View style={styles.timelineInnerDot} /> : null}
                      </View>
                      {index < filteredMocks.length - 1 ? <View style={styles.timelineLine} /> : null}
                    </View>

                    {/* Sağ Kart */}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${mock.title}, ${formatNet(mock.totalNet)} net`}
                      accessibilityHint="Ayrıntıları görmek için dokun"
                      onPress={() => setDetail(mock)}
                      style={({ pressed }) => [styles.timelineCard, pressed && styles.pressed]}
                    >
                      <View style={styles.timelineCardHeader}>
                        <View style={styles.flex1}>
                          <Text style={styles.timelineTitle} numberOfLines={1}>
                            {mock.title}
                          </Text>
                          <Text style={styles.timelineDateText}>
                            {formatShortDate(mock.takenAt)}
                            {mock.durationMinutes ? ` · ${mock.durationMinutes} dk` : ""}
                          </Text>
                        </View>
                        <View style={styles.timelineNetBadge}>
                          <Text style={styles.timelineNetValue}>{formatNet(mock.totalNet)}</Text>
                          <Text style={styles.timelineNetSub}>NET</Text>
                        </View>
                      </View>

                      {/* Soru Dağılımı ve Rozetler */}
                      <View style={styles.timelineStatsRow}>
                        <Text style={styles.dybCorrect}>{mock.correctCount} D</Text>
                        <Text style={styles.statDot}>·</Text>
                        <Text style={styles.dybIncorrect}>{mock.incorrectCount} Y</Text>
                        <Text style={styles.statDot}>·</Text>
                        <Text style={styles.dybEmpty}>{mock.emptyCount} B</Text>
                        {mock.reviewTopics ? (
                          <View style={styles.reviewTopicBadge}>
                            <Ionicons name="repeat-outline" size={12} color={mobileTheme.colors.primary} />
                            <Text style={styles.reviewTopicText} numberOfLines={1}>
                              Tekrar listesi var
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            {/* Ayrıntı Sheet'i */}
            <Sheet
              visible={detail !== null}
              title={detail?.title ?? "Deneme Ayrıntısı"}
              onClose={() => setDetail(null)}
            >
              {detail ? <MockDetailSheetContent mock={detail} examType={examType} /> : null}
            </Sheet>
          </View>
        );
      }}
    </QueryState>
  );
}

function MockDetailSheetContent({ mock, examType }: { mock: MockExamDto; examType: ExamKind }) {
  const insights = useMemo(() => mockInsights(examType, mock.results), [examType, mock.results]);

  return (
    <View style={styles.detailContainer}>
      <View style={styles.detailMetaBar}>
        <Text style={styles.detailDateText}>
          {new Date(mock.takenAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
          {mock.durationMinutes ? ` · ${mock.durationMinutes} dakika` : ""}
        </Text>
        <Text style={styles.detailBigNet}>{formatNet(mock.totalNet)} Net</Text>
      </View>

      {/* Önemli Çıkarımlar */}
      {insights.length ? (
        <Card style={styles.insightCard}>
          <Text style={styles.insightTitle}>Önemli Çıkarımlar</Text>
          {insights.map(text => (
            <Text key={text} style={styles.insightText}>
              • {text}
            </Text>
          ))}
        </Card>
      ) : null}

      {/* Ders Dağılımı */}
      <Text style={styles.detailSubheading}>Ders Dağılımı</Text>
      {mock.results.map(r => {
        const questions =
          r.totalCount ||
          (findExamSection(examType, r.subjectName) ?? findExamSection(examType, r.subjectId))?.questions ||
          0;
        return (
          <View key={r.id} style={styles.detailSubjectRow}>
            <View style={styles.flex1}>
              <Text style={styles.detailSubjectName}>{r.topicName ?? r.subjectName}</Text>
              <Text style={styles.detailSubjectStats}>
                {r.correctCount} D · {r.incorrectCount} Y · {r.emptyCount} B
              </Text>
              {questions > 0 ? (
                <View style={styles.subjectProgressWrap}>
                  <ProgressBar value={r.netScore / questions} label={`${r.subjectName} net oranı`} />
                </View>
              ) : null}
            </View>
            <Text style={styles.detailSubjectNet}>{formatNet(r.netScore)} Net</Text>
          </View>
        );
      })}

      {/* Tekrar Edilecek Konular */}
      {mock.reviewTopics ? (
        <Card style={styles.reviewTopicsCard}>
          <Text style={styles.reviewTopicsTitle}>Tekrar Edilecek Konular</Text>
          <Text style={styles.reviewTopicsContent}>{mock.reviewTopics}</Text>
        </Card>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    paddingBottom: 32,
    gap: 16,
  },
  flex1: { flex: 1 },
  pressed: { opacity: 0.75 },

  // Kokpit Kartı
  cockpitHeroCard: {
    padding: 16,
    gap: 14,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  heroOverline: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    letterSpacing: 0.8,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  heroTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
    marginTop: 2,
  },
  heroBigNet: {
    ...mobileTheme.type.display,
    fontSize: 32,
    lineHeight: 38,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  heroTargetNet: {
    ...mobileTheme.type.body,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },
  gapBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
  },
  gapBadgePrimary: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  gapBadgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  gapBadgeText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  heroProgressWrap: {
    marginTop: -4,
  },
  kpiRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  kpiItem: {
    alignItems: "center",
    gap: 2,
  },
  kpiLabel: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  kpiValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  kpiValue: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  kpiDivider: {
    width: 1,
    height: 24,
    backgroundColor: mobileTheme.colors.border,
  },
  deltaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.sm,
  },
  deltaPillUp: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  deltaPillDown: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  deltaText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },

  // Hızlı Aksiyon & Kapsam
  quickActionBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  primaryAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: mobileTheme.radius.md,
  },
  primaryAddBtnText: {
    ...mobileTheme.type.label,
    fontSize: 13,
    color: mobileTheme.colors.surface,
  },
  scopePillsContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
  },
  scopePill: {
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  scopePillActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  scopePillText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  scopePillTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },

  // Trend Kartı
  trendCard: {
    padding: 14,
    gap: 12,
  },
  cardHeaderWithAction: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  cardSectionTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  cardSectionSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  targetRefBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  targetRefDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  targetRefText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },

  // Kronolojik Deneme Tüneli (Timeline)
  timelineList: {
    gap: 0,
    paddingLeft: 6,
  },
  timelineItem: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },
  timelineLeftCol: {
    alignItems: "center",
    width: 20,
  },
  timelineNode: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  timelineNodeActive: {
    borderColor: mobileTheme.colors.primary,
  },
  timelineInnerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.primary,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: mobileTheme.colors.border,
    marginTop: 4,
    marginBottom: -4,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  timelineCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  timelineTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  timelineDateText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    marginTop: 1,
  },
  timelineNetBadge: {
    alignItems: "flex-end",
  },
  timelineNetValue: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  timelineNetSub: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    letterSpacing: 0.6,
    color: mobileTheme.colors.textMuted,
  },
  timelineStatsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  statDot: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  reviewTopicBadge: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  reviewTopicText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.primary,
  },
  dybCorrect: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.success,
    fontVariant: ["tabular-nums"],
  },
  dybIncorrect: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.danger,
    fontVariant: ["tabular-nums"],
  },
  dybEmpty: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontVariant: ["tabular-nums"],
  },

  // Ortak Başlıklar
  sectionTitleBlock: {
    marginTop: 4,
    marginBottom: -4,
  },
  listSectionHeading: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: mobileTheme.colors.textSecondary,
  },

  // Ayrıntı Sheet Stilleri
  detailContainer: {
    gap: 14,
    paddingBottom: 24,
  },
  detailMetaBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  detailDateText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  detailBigNet: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  insightCard: {
    padding: 12,
    gap: 6,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  insightTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  insightText: {
    ...mobileTheme.type.body,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  detailSubheading: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    marginTop: 4,
  },
  detailSubjectRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    gap: 8,
  },
  detailSubjectName: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  detailSubjectStats: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  subjectProgressWrap: {
    marginTop: 4,
  },
  detailSubjectNet: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  reviewTopicsCard: {
    padding: 12,
    gap: 4,
  },
  reviewTopicsTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.danger,
  },
  reviewTopicsContent: {
    ...mobileTheme.type.body,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
}));
