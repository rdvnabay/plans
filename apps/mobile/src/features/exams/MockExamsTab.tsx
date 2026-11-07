import { useState } from "react";
import { Text, View } from "react-native";
import type { MockExamDto } from "@personalhub/api-client";
import {
  findExamSection,
  mockInsights,
  mockSubjectAverages,
  summarizeMockTrend,
  type ExamKind,
  type MockScope,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ListRow } from "@/components/ui/ListRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { formatNet, useMockExams } from "@/features/exams/api";
import { NetTrendChart } from "@/features/exams/NetTrendChart";
import { formatShortDate } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

const scopeOptions = [
  { value: "fullExam", label: "Tam" },
  { value: "subject", label: "Branş" },
  { value: "topic", label: "Konu" },
] as const satisfies readonly { value: MockScope; label: string }[];

export const scopeLabels: Record<MockScope, string> = { fullExam: "Tam deneme", subject: "Branş", topic: "Konu testi" };

type MockExamsTabProps = {
  examType: ExamKind;
  targetNet: number | null;
  onAddMock: () => void;
};

export function MockExamsTab({ examType, targetNet, onAddMock }: MockExamsTabProps) {
  const mocks = useMockExams(examType);
  const [scope, setScope] = useState<MockScope>("fullExam");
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
        const trend = summarizeMockTrend(data, scope);
        const scoped = data.filter(mock => mock.scope === scope).sort((a, b) => b.takenAt.localeCompare(a.takenAt));
        const averages = scope === "fullExam" ? mockSubjectAverages(data) : [];
        return (
          <>
            <Button label="Deneme sonucu ekle" onPress={onAddMock} />
            <SegmentedControl options={scopeOptions} value={scope} onChange={setScope} />
            {trend.count === 0 ? (
              <Text style={styles.muted}>Bu türde deneme kaydın yok.</Text>
            ) : (
              <>
                <StatRow>
                  <StatTile
                    label={
                      trend.delta === null
                        ? "Son net"
                        : `Son net (${trend.delta >= 0 ? "+" : ""}${formatNet(trend.delta)})`
                    }
                    value={formatNet(trend.latestNet ?? 0)}
                  />
                  <StatTile label="En iyi" value={formatNet(trend.bestNet ?? 0)} />
                  <StatTile label="Ortalama" value={formatNet(trend.averageNet ?? 0)} />
                </StatRow>
                <Card>
                  <SectionHeader title="Net gelişimi" />
                  {trend.count < 2 ? (
                    <Text style={styles.muted}>Gelişim grafiği ikinci denemeden sonra oluşur.</Text>
                  ) : (
                    <NetTrendChart
                      points={trend.points.map(point => ({ label: formatShortDate(point.takenAt), net: point.net }))}
                      target={scope === "fullExam" ? targetNet : null}
                    />
                  )}
                </Card>
                {averages.length ? (
                  <Card>
                    <SectionHeader title="Ders ortalamaları" />
                    {averages.map(item => {
                      const questions =
                        (findExamSection(examType, item.subjectName) ?? findExamSection(examType, item.subjectId))
                          ?.questions ?? null;
                      return (
                        <View key={item.subjectId} style={styles.average}>
                          <View style={styles.averageHeader}>
                            <Text style={styles.averageName}>{item.subjectName}</Text>
                            <Text style={styles.averageValue}>
                              {formatNet(item.averageNet)}
                              {questions ? <Text style={styles.muted}> / {questions}</Text> : null}
                            </Text>
                          </View>
                          {questions ? (
                            <ProgressBar
                              value={item.averageNet / questions}
                              label={`${item.subjectName} ortalama net oranı`}
                            />
                          ) : null}
                          <Text style={styles.muted}>
                            Son: {formatNet(item.latestNet)} net · {item.attempts} deneme
                          </Text>
                        </View>
                      );
                    })}
                  </Card>
                ) : null}
                <Card>
                  <SectionHeader title="Kayıtlar" />
                  {scoped.map(mock => (
                    <ListRow
                      key={mock.id}
                      title={mock.title}
                      subtitle={`${formatShortDate(mock.takenAt)} · ${mock.correctCount} D · ${mock.incorrectCount} Y · ${mock.emptyCount} B`}
                      trailing={<Text style={styles.net}>{formatNet(mock.totalNet)}</Text>}
                      onPress={() => setDetail(mock)}
                      accessibilityHint="Deneme ayrıntılarını aç"
                    />
                  ))}
                </Card>
              </>
            )}
            <Sheet visible={detail !== null} title={detail?.title ?? ""} onClose={() => setDetail(null)}>
              {detail ? <MockExamDetail mock={detail} examType={examType} /> : null}
            </Sheet>
          </>
        );
      }}
    </QueryState>
  );
}

function MockExamDetail({ mock, examType }: { mock: MockExamDto; examType: ExamKind }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.muted}>
        {new Date(mock.takenAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })} ·{" "}
        {scopeLabels[mock.scope]}
        {mock.durationMinutes ? ` · ${mock.durationMinutes} dk` : ""}
      </Text>
      <Card>
        {mockInsights(examType, mock.results).map(text => (
          <Text key={text} style={styles.body}>
            • {text}
          </Text>
        ))}
      </Card>
      <StatRow>
        <StatTile label="Net" value={formatNet(mock.totalNet)} />
        <StatTile label="Doğru" value={String(mock.correctCount)} />
        <StatTile label="Yanlış" value={String(mock.incorrectCount)} />
        <StatTile label="Boş" value={String(mock.emptyCount)} />
      </StatRow>
      {mock.results.map(result => {
        const questions =
          result.totalCount ||
          (findExamSection(examType, result.subjectName) ?? findExamSection(examType, result.subjectId))?.questions ||
          0;
        return (
          <View key={result.id} style={styles.average}>
            <View style={styles.averageHeader}>
              <Text style={styles.averageName}>{result.topicName ?? result.subjectName}</Text>
              <Text style={styles.averageValue}>{formatNet(result.netScore)} net</Text>
            </View>
            {questions ? (
              <ProgressBar value={result.netScore / questions} label={`${result.subjectName} net oranı`} />
            ) : null}
            <Text style={styles.muted}>
              {result.correctCount} D · {result.incorrectCount} Y · {result.emptyCount} B
            </Text>
          </View>
        );
      })}
      {mock.reviewTopics ? (
        <Card>
          <Text style={styles.averageName}>Tekrar edilecek konular</Text>
          <Text style={styles.body}>{mock.reviewTopics}</Text>
        </Card>
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  detail: { gap: 14 },
  average: { gap: 6, paddingVertical: 4 },
  averageHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  averageName: { flex: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  averageValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  net: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
