import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import type { SportSessionDto } from "@personalhub/api-client";
import {
  addDaysToKey,
  calculateEstimationVariance,
  formatDuration,
  fromDateKey,
  isTimed,
  moduleOfSessionType,
  toDateKey,
  type DayActivity,
  type StudySession,
} from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import { Card } from "@/components/ui/Card";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ensureDayPlanLoaded, useDayPlans } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type Props = { todayKey: string };

export function EstimationCard({ todayKey }: Props) {
  const dateKeys = useMemo(
    () => Array.from({ length: 30 }, (_, index) => addDaysToKey(todayKey, index - 29)),
    [todayKey]
  );
  const startKey = dateKeys[0]!;
  const plans = useDayPlans(dateKeys);
  const [loadedRange, setLoadedRange] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    void Promise.all(dateKeys.map(ensureDayPlanLoaded)).then(() => {
      if (active) setLoadedRange(`${startKey}:${todayKey}`);
    });
    return () => {
      active = false;
    };
  }, [dateKeys, startKey, todayKey]);
  const plansLoaded = loadedRange === `${startKey}:${todayKey}`;
  const plannedDateKeys = dateKeys.filter(key => plans[key]?.activities.some(isTimed));

  const activities = useQuery({
    queryKey: ["activity", "estimation", startKey, todayKey, plannedDateKeys],
    enabled: plansLoaded && plannedDateKeys.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const months = [
        ...new Set(
          plannedDateKeys.map(key => {
            const date = fromDateKey(key);
            return `${date.getFullYear()}-${date.getMonth() + 1}`;
          })
        ),
      ];
      const [sessionResponses, sportResponses] = await Promise.all([
        Promise.all(plannedDateKeys.map(key => mobileApi.getStudySessions(key))),
        Promise.all(
          months.map(month => {
            const [year, number] = month.split("-").map(Number);
            return mobileApi.getSportsCalendar(year!, number!);
          })
        ),
      ]);
      const byDay: Record<string, DayActivity[]> = Object.fromEntries(dateKeys.map(key => [key, []]));
      for (const response of sessionResponses) {
        for (const session of response.data) {
          const activity = activityFromStudySession(session);
          if (!activity) continue;
          const key = toDateKey(new Date(activity.occurredAt));
          byDay[key]?.push(activity);
        }
      }
      for (const response of sportResponses) {
        for (const day of response.data.days) {
          for (const session of day.sessions) {
            const activity = activityFromSportSession(session);
            byDay[day.date]?.push(activity);
          }
        }
      }
      return byDay;
    },
  });

  const result = useMemo(() => {
    if (!activities.data) return null;
    return calculateEstimationVariance(
      dateKeys.map(dateKey => ({
        plan: plans[dateKey]!,
        activities: activities.data instanceof Map ? activities.data.get(dateKey) ?? [] : activities.data[dateKey] ?? [],
      }))
    );
  }, [activities.data, dateKeys, plans]);

  return (
    <Card>
      <SectionHeader title="Tahminlerin" />
      {!plansLoaded ? (
        <TextLine text="Planlar yükleniyor…" />
      ) : plannedDateKeys.length === 0 ? (
        <TextLine text="Süreli planlarını alan kayıtlarıyla tamamladıkça karşılaştırman burada görünür." />
      ) : (
        <QueryState query={activities} loadingText="Son 30 günün karşılaştırması hazırlanıyor…">
          {() => {
            if (!result) return <TextLine text="Karşılaştırma hesaplanıyor…" />;
            if (result.matchedPlans < 3) {
              return (
                <TextLine
                  text={`Kişisel çarpanı görmek için 3 eşleşme gerekiyor. Şu an ${result.matchedPlans} eşleşmen var.`}
                />
              );
            }
            const factor = result.factor!;
            const percent = Math.round(Math.abs(factor - 1) * 100);
            const insight =
              factor > 1.05
                ? `Planların ortalama ${factor.toFixed(1).replace(".", ",")}× sürüyor · %${percent} daha uzun.`
                : factor < 0.95
                  ? `Planların tahmininden ortalama %${percent} kısa sürüyor.`
                  : "Planların tahmin ettiğin süreye yakın sürüyor.";
            return (
              <View style={styles.content}>
                <Text accessibilityRole="text" style={styles.factor}>
                  Kişisel çarpanın · {factor.toFixed(1).replace(".", ",")}×
                </Text>
                <Text style={styles.insight}>{insight}</Text>
                <View style={styles.totals}>
                  <Text
                    style={styles.total}
                    accessibilityLabel={`Tahmin edilen toplam ${formatDuration(result.plannedMinutes)}`}
                  >
                    Tahmin · {formatDuration(result.plannedMinutes)}
                  </Text>
                  <Text
                    style={styles.total}
                    accessibilityLabel={`Gerçekleşen toplam ${formatDuration(result.actualMinutes)}`}
                  >
                    Gerçek · {formatDuration(result.actualMinutes)}
                  </Text>
                </View>
                <Text style={styles.caption}>Son 30 gün · {result.matchedPlans} eşleşen plan</Text>
              </View>
            );
          }}
        </QueryState>
      )}
    </Card>
  );
}

function activityFromStudySession(session: StudySession): DayActivity | null {
  const module = moduleOfSessionType(session.moduleType);
  if (module === "sports" || !["exams", "library", "language"].includes(module)) return null;
  const occurredAt = new Date(session.createdAt).toISOString();
  const amount =
    module === "exams"
      ? (session.totalCount ??
          (session.correctCount ?? 0) + (session.incorrectCount ?? 0) + (session.emptyCount ?? 0)) > 0
        ? {
            unit: "questions" as const,
            value:
              session.totalCount ??
              (session.correctCount ?? 0) + (session.incorrectCount ?? 0) + (session.emptyCount ?? 0),
          }
        : undefined
      : module === "library" &&
          session.startPage !== null &&
          session.startPage !== undefined &&
          session.endPage !== null &&
          session.endPage !== undefined &&
          session.endPage > session.startPage
        ? { unit: "pages" as const, value: session.endPage - session.startPage }
        : undefined;
  return {
    id: session.id,
    module,
    title: session.subjectName,
    occurredAt,
    durationMinutes: session.durationMinutes,
    ...(module === "library" || module === "language" ? { refId: session.subjectId } : {}),
    ...(amount ? { amount } : {}),
    ...(session.planBlockId ? { planBlockId: session.planBlockId } : {}),
  };
}

function activityFromSportSession(session: SportSessionDto): DayActivity {
  return {
    id: session.id,
    module: "sports",
    title: session.branch,
    occurredAt: session.sessionDate,
    durationMinutes: session.durationMinutes,
    refId: session.branch,
    ...(session.planBlockId ? { planBlockId: session.planBlockId } : {}),
  };
}

function TextLine({ text }: { text: string }) {
  return <Text style={styles.insight}>{text}</Text>;
}

const styles = themedStyles(() => ({
  content: { gap: 8 },
  factor: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  insight: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  totals: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  total: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
