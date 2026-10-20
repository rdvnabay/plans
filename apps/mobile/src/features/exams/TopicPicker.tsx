import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { ExamSubject } from "@personalhub/api-client";
import type { StudySession } from "@personalhub/shared";
import { Chip } from "@/components/ui/Chip";
import type { TopicTarget } from "@/features/exams/TopicLogForm";
import { mobileTheme, themedStyles } from "@/theme";

/** Son çalışılan, birbirinden farklı en çok `limit` konu (yeniden eskiye). */
export function recentTopics(
  sessions: readonly StudySession[],
  subjects: readonly ExamSubject[],
  limit = 5
): TopicTarget[] {
  const lookup = new Map(
    subjects.flatMap(subject =>
      subject.topics.map(topic => [topic.id, { id: topic.id, name: topic.name, subjectName: subject.name }] as const)
    )
  );
  const seen = new Set<string>();
  const result: TopicTarget[] = [];
  for (const session of [...sessions].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))) {
    const topic = lookup.get(session.subjectId);
    if (!topic || seen.has(topic.id)) continue;
    seen.add(topic.id);
    result.push(topic);
    if (result.length === limit) break;
  }
  return result;
}

type TopicPickerProps = {
  subjects: ExamSubject[];
  sessions: readonly StudySession[];
  onPick: (topic: TopicTarget) => void;
  /** Açılışta seçili ders (ör. plandaki ders); verilmezse son çalışılan ders. */
  initialSubjectId?: string;
};

/** Kayıt için konu seçimi: son 5 konu çipi, ders → konu listesi ve tüm derslerde arama. */
export function TopicPicker({ subjects, sessions, onPick, initialSubjectId }: TopicPickerProps) {
  const recent = recentTopics(sessions, subjects);
  const [subjectId, setSubjectId] = useState<string>(() => {
    if (initialSubjectId && subjects.some(subject => subject.id === initialSubjectId)) return initialSubjectId;
    const lastSubject = recent[0] && subjects.find(subject => subject.name === recent[0]!.subjectName);
    return lastSubject?.id ?? subjects[0]?.id ?? "";
  });
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase("tr-TR");
  const subject = subjects.find(item => item.id === subjectId) ?? subjects[0];
  const matches = search
    ? subjects.flatMap(item =>
        item.topics
          .filter(topic => topic.name.toLocaleLowerCase("tr-TR").includes(search))
          .map(topic => ({ subject: item, topic }))
      )
    : (subject?.topics ?? []).map(topic => ({ subject: subject!, topic }));

  return (
    <View style={styles.container}>
      {recent.length ? (
        <View style={styles.block}>
          <Text style={styles.label}>Son çalıştıkların</Text>
          <View style={styles.wrap}>
            {recent.map(topic => (
              <Chip key={topic.id} icon="time-outline" label={topic.name} onPress={() => onPick(topic)} />
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.search}>
        <Ionicons name="search" size={20} color={mobileTheme.colors.textMuted} />
        <TextInput
          accessibilityLabel="Konu ara"
          placeholder="Konu ara"
          placeholderTextColor={mobileTheme.colors.textMuted}
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
        />
      </View>

      {!search ? (
        <View style={styles.wrap}>
          {subjects.map(item => (
            <Chip
              key={item.id}
              label={item.name}
              selected={item.id === subject?.id}
              onPress={() => setSubjectId(item.id)}
            />
          ))}
        </View>
      ) : null}

      <View>
        {matches.slice(0, 40).map(({ subject: owner, topic }) => (
          <Pressable
            key={topic.id}
            accessibilityRole="button"
            accessibilityLabel={`${topic.name}, ${owner.name}`}
            onPress={() => onPick({ id: topic.id, name: topic.name, subjectName: owner.name })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{topic.name}</Text>
              {search ? <Text style={styles.label}>{owner.name}</Text> : null}
            </View>
            <Ionicons name="chevron-forward" size={20} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
        {matches.length === 0 ? <Text style={styles.label}>Eşleşen konu yok.</Text> : null}
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 14 },
  block: { gap: 8 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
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
  row: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: mobileTheme.colors.border,
  },
  rowCopy: { flex: 1, gap: 2, paddingVertical: 8 },
  rowTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  pressed: { opacity: 0.7 },
}));
