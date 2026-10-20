import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import type { ExamProgressDto, ExamSubject } from "@personalhub/api-client";
import {
  accuracyOf,
  classifyTopic,
  formatAccuracy,
  getDisplayTopicName,
  getTopicGroupName,
  TOPIC_STATUS_LABELS,
  type ExamKind,
  type TopicStatus,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QueryState } from "@/components/ui/QueryState";
import { useExamCurriculum, useExamSummary } from "@/features/exams/api";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { topicStatusColor } from "@/features/exams/topicStatus";
import { mobileTheme, themedStyles } from "@/theme";

type TopicsTabProps = {
  examType: ExamKind;
  onStudy: (topic: TopicTarget) => void;
};

/** Ders → konu haritası: her konunun durumu, sorusu ve neti tek bakışta; konuya dokununca kayıt açılır. */
export function TopicsTab({ examType, onStudy }: TopicsTabProps) {
  const curriculum = useExamCurriculum(examType);
  const summary = useExamSummary(examType);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const progress = useMemo(
    () => new Map((summary.data?.topicProgresses ?? []).map(item => [item.topicId, item])),
    [summary.data]
  );

  return (
    <QueryState query={curriculum} loadingText="Dersler yükleniyor…">
      {subjects => {
        if (subjects.length === 0) return <Text style={styles.muted}>Bu sınav için ders bulunamadı.</Text>;
        const subject = subjects.find(item => item.id === subjectId) ?? subjects[0]!;
        const search = query.trim().toLocaleLowerCase("tr-TR");
        return (
          <>
            <View style={styles.search}>
              <Ionicons name="search" size={20} color={mobileTheme.colors.textMuted} />
              <TextInput
                accessibilityLabel="Konu ara"
                placeholder="Tüm derslerde konu ara"
                placeholderTextColor={mobileTheme.colors.textMuted}
                value={query}
                onChangeText={setQuery}
                style={styles.searchInput}
                returnKeyType="search"
              />
              {query ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Aramayı temizle"
                  hitSlop={12}
                  onPress={() => setQuery("")}
                >
                  <Ionicons name="close-circle" size={20} color={mobileTheme.colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            {search ? (
              <SearchResults subjects={subjects} search={search} progress={progress} onStudy={onStudy} />
            ) : (
              <>
                <View style={styles.subjectGrid}>
                  {subjects.map(item => (
                    <SubjectCard
                      key={item.id}
                      subject={item}
                      progress={progress}
                      selected={item.id === subject.id}
                      onPress={() => setSubjectId(item.id)}
                    />
                  ))}
                </View>
                <SubjectTopics subject={subject} progress={progress} onStudy={onStudy} />
              </>
            )}
          </>
        );
      }}
    </QueryState>
  );
}

type ProgressMap = ReadonlyMap<string, ExamProgressDto>;

function subjectStats(subject: ExamSubject, progress: ProgressMap) {
  let studied = 0;
  let questions = 0;
  let correct = 0;
  let incorrect = 0;
  let net = 0;
  for (const topic of subject.topics) {
    const item = progress.get(topic.id);
    if (!item || (item.sessionCount === 0 && item.totalCount === 0)) continue;
    studied += 1;
    questions += item.totalCount;
    correct += item.correctCount;
    incorrect += item.incorrectCount;
    net += item.netScore;
  }
  return { studied, total: subject.topics.length, questions, net, accuracy: accuracyOf(correct, incorrect) };
}

function SubjectCard({
  subject,
  progress,
  selected,
  onPress,
}: {
  subject: ExamSubject;
  progress: ProgressMap;
  selected: boolean;
  onPress: () => void;
}) {
  const stats = subjectStats(subject, progress);
  const coverage = stats.total > 0 ? stats.studied / stats.total : 0;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={`${subject.name}: ${stats.total} konudan ${stats.studied} tanesi çalışıldı`}
      onPress={onPress}
      style={({ pressed }) => [styles.subjectCard, selected && styles.subjectCardSelected, pressed && styles.pressed]}
    >
      <Text style={styles.subjectName} textBreakStrategy="simple">
        {subject.name}
      </Text>
      <Text style={styles.muted}>
        {stats.studied}/{stats.total} konu{stats.questions > 0 ? ` · ${stats.net.toFixed(1)} net` : ""}
      </Text>
      <ProgressBar value={coverage} label={`${subject.name} konu kapsamı`} />
    </Pressable>
  );
}

type SubjectTopicsProps = {
  subject: ExamSubject;
  progress: ProgressMap;
  onStudy: (topic: TopicTarget) => void;
};

function SubjectTopics({ subject, progress, onStudy }: SubjectTopicsProps) {
  const stats = subjectStats(subject, progress);
  const topics = subject.topics.map(topic => ({ topic, status: classifyTopic(progress.get(topic.id)) }));
  const groups = new Map<string, typeof topics>();
  for (const item of topics) {
    const group = getTopicGroupName(subject.name, item.topic.name) ?? "";
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }

  return (
    <Card>
      <View style={styles.subjectHeader}>
        <Text accessibilityRole="header" style={styles.heading}>
          {subject.name}
        </Text>
        <Text style={styles.muted}>
          {stats.studied}/{stats.total} konu çalışıldı
          {stats.accuracy !== null ? ` · %${Math.round(stats.accuracy * 100)} doğruluk` : ""}
        </Text>
      </View>
      {topics.length === 0 ? (
        <Text style={styles.muted}>Bu derste konu yok.</Text>
      ) : (
        [...groups.entries()].map(([group, items]) => (
          <View key={group || "default"} style={styles.group}>
            {group ? <Text style={styles.groupTitle}>{group}</Text> : null}
            {items.map(({ topic, status }) => (
              <TopicRow
                key={topic.id}
                name={group ? getDisplayTopicName(topic.name) : topic.name}
                status={status}
                progress={progress.get(topic.id)}
                onPress={() => onStudy({ id: topic.id, name: topic.name, subjectName: subject.name })}
              />
            ))}
          </View>
        ))
      )}
    </Card>
  );
}

function SearchResults({
  subjects,
  search,
  progress,
  onStudy,
}: {
  subjects: ExamSubject[];
  search: string;
  progress: ProgressMap;
  onStudy: (topic: TopicTarget) => void;
}) {
  const matches = subjects.flatMap(subject =>
    subject.topics
      .filter(topic => topic.name.toLocaleLowerCase("tr-TR").includes(search))
      .map(topic => ({ subject, topic }))
  );
  return (
    <Card>
      <Text style={styles.muted}>{matches.length} konu bulundu</Text>
      {matches.slice(0, 40).map(({ subject, topic }) => (
        <TopicRow
          key={topic.id}
          name={topic.name}
          caption={subject.name}
          status={classifyTopic(progress.get(topic.id))}
          progress={progress.get(topic.id)}
          onPress={() => onStudy({ id: topic.id, name: topic.name, subjectName: subject.name })}
        />
      ))}
    </Card>
  );
}

type TopicRowProps = {
  name: string;
  caption?: string;
  status: TopicStatus;
  progress?: ExamProgressDto;
  onPress: () => void;
};

function TopicRow({ name, caption, status, progress, onPress }: TopicRowProps) {
  const detail =
    progress && progress.totalCount > 0
      ? `${progress.totalCount} soru · ${formatAccuracy(progress.correctCount, progress.incorrectCount)} · ${progress.netScore.toFixed(1)} net`
      : progress && progress.sessionCount > 0
        ? `${progress.sessionCount} çalışma · ${progress.totalMinutes} dk`
        : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${TOPIC_STATUS_LABELS[status]}${detail ? `, ${detail}` : ""}`}
      accessibilityHint="Bu konu için çalışma kaydı aç"
      onPress={onPress}
      style={({ pressed }) => [styles.topicRow, pressed && styles.pressed]}
    >
      <View style={[styles.statusDot, { backgroundColor: topicStatusColor[status] }]} />
      <View style={styles.topicCopy}>
        <Text style={styles.topicName}>{name}</Text>
        <Text style={styles.muted}>{[caption, TOPIC_STATUS_LABELS[status], detail].filter(Boolean).join(" · ")}</Text>
      </View>
      <Ionicons name="add-circle" size={28} color={mobileTheme.colors.primary} />
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  search: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: { flex: 1, minHeight: 48, ...mobileTheme.type.body, color: mobileTheme.colors.text },
  subjectGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  subjectCard: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 96,
    gap: 6,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  subjectCardSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  subjectName: { flexGrow: 1, ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subjectHeader: { gap: 2 },
  heading: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  group: { gap: 2 },
  groupTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    paddingTop: 8,
  },
  topicRow: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  topicCopy: { flex: 1, gap: 2 },
  topicName: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  pressed: { opacity: 0.7 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
