import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { Sheet } from "@/components/ui/Sheet";
import { TextField } from "@/components/ui/TextField";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytErrorCause, TytFlaggedTopic, TytSectionInput, TytSectionKey } from "./types";
import { ERROR_CAUSE_LIST, TYT_SUBJECTS, buildSectionResults, formatTytNet, getSubjectMeta } from "./tytData";

type TytMockEntrySheetProps = {
  visible: boolean;
  onClose: () => void;
  onSaveMock: (payload: {
    title: string;
    durationMinutes: number;
    counts: Record<TytSectionKey, TytSectionInput>;
    dominantCause: TytErrorCause;
    flaggedTopics: TytFlaggedTopic[];
  }) => void;
};

const DEFAULT_COUNTS: Record<TytSectionKey, TytSectionInput> = {
  tyt_turkce: { correct: 32, incorrect: 5 },
  tyt_sosyal: { correct: 15, incorrect: 3 },
  tyt_mat: { correct: 22, incorrect: 5 },
  tyt_fen: { correct: 11, incorrect: 4 },
};

const DURATION_PRESETS = [135, 165, 180] as const;

/** Fast manual TYT mock exam entry with live D/Y/B -> Net calculation and weak topic tagging. */
export function TytMockEntrySheet({ visible, onClose, onSaveMock }: TytMockEntrySheetProps) {
  return (
    <Sheet visible={visible} title="Yeni TYT Denemesi" onClose={onClose}>
      {visible ? <MockEntryBody onClose={onClose} onSaveMock={onSaveMock} /> : null}
    </Sheet>
  );
}

function MockEntryBody({ onClose, onSaveMock }: Omit<TytMockEntrySheetProps, "visible">) {
  const [title, setTitle] = useState("Yeni TYT Denemesi");
  const [durationMinutes, setDurationMinutes] = useState(165);
  const [counts, setCounts] = useState<Record<TytSectionKey, TytSectionInput>>(DEFAULT_COUNTS);
  const [dominantCause, setDominantCause] = useState<TytErrorCause>("carelessness");
  const [flagSubject, setFlagSubject] = useState<TytSectionKey>("tyt_mat");
  const [flaggedTopics, setFlaggedTopics] = useState<TytFlaggedTopic[]>([]);

  const { sections, totalNet } = buildSectionResults(counts);
  const totalEmpty = sections.reduce((sum, s) => sum + s.empty, 0);
  const activeFlagSubjectMeta = getSubjectMeta(flagSubject);

  const updateCount = (section: TytSectionKey, field: "correct" | "incorrect", nextVal: number) => {
    const maxQ = getSubjectMeta(section).questionCount;
    setCounts(prev => {
      const current = prev[section];
      const clamped = Math.max(0, Math.min(maxQ, nextVal));
      if (field === "correct") {
        const cappedIncorrect = Math.min(current.incorrect, maxQ - clamped);
        return { ...prev, [section]: { correct: clamped, incorrect: cappedIncorrect } };
      }
      const cappedCorrect = Math.min(current.correct, maxQ - clamped);
      return { ...prev, [section]: { correct: cappedCorrect, incorrect: clamped } };
    });
  };

  const toggleFlagTopic = (topic: string) => {
    setFlaggedTopics(prev => {
      const exists = prev.some(item => item.section === flagSubject && item.topic === topic);
      if (exists) {
        return prev.filter(item => !(item.section === flagSubject && item.topic === topic));
      }
      return [...prev, { section: flagSubject, topic, cause: dominantCause }];
    });
  };

  const handleSave = () => {
    onSaveMock({
      title: title.trim() || "TYT Denemesi",
      durationMinutes,
      counts,
      dominantCause,
      flaggedTopics,
    });
    onClose();
  };

  return (
    <View style={styles.root}>
      <Card style={styles.liveCard}>
        <Text style={styles.liveLabel}>Canlı Hesaplanan Net (D - Y/4)</Text>
        <View style={styles.liveRow}>
          <Text style={styles.liveNet}>{formatTytNet(totalNet)}</Text>
          <Text style={styles.liveMeta}>/ 120 net · {totalEmpty} boş</Text>
        </View>
      </Card>

      <TextField label="Deneme Adı" value={title} onChangeText={setTitle} placeholder="Örn. 3D TYT #5" />

      <View style={styles.block}>
        <Text style={styles.blockLabel}>Süre</Text>
        <View style={styles.chipsWrap}>
          {DURATION_PRESETS.map(mins => (
            <Chip
              key={mins}
              label={`${mins} dk`}
              selected={durationMinutes === mins}
              onPress={() => setDurationMinutes(mins)}
            />
          ))}
        </View>
      </View>

      <View style={styles.subjectsList}>
        {TYT_SUBJECTS.map(subject => {
          const val = counts[subject.key];
          const res = sections.find(s => s.section === subject.key);
          return (
            <Card key={subject.key} style={styles.subjectCard}>
              <View style={styles.subjectTop}>
                <Text style={styles.subjectTitle}>
                  {subject.label} ({subject.questionCount})
                </Text>
                <Text style={styles.subjectNet}>
                  {formatTytNet(res?.net ?? 0)} net · {res?.empty ?? 0} boş
                </Text>
              </View>
              <View style={styles.steppersRow}>
                <View style={styles.stepperCell}>
                  <InlineStepper
                    label={`${subject.label} doğru`}
                    display={`${val.correct} D`}
                    canDecrease={val.correct > 0}
                    canIncrease={val.correct < subject.questionCount}
                    onDecrease={() => updateCount(subject.key, "correct", val.correct - 1)}
                    onIncrease={() => updateCount(subject.key, "correct", val.correct + 1)}
                  />
                </View>
                <View style={styles.stepperCell}>
                  <InlineStepper
                    label={`${subject.label} yanlış`}
                    display={`${val.incorrect} Y`}
                    canDecrease={val.incorrect > 0}
                    canIncrease={val.incorrect < subject.questionCount}
                    onDecrease={() => updateCount(subject.key, "incorrect", val.incorrect - 1)}
                    onIncrease={() => updateCount(subject.key, "incorrect", val.incorrect + 1)}
                  />
                </View>
              </View>
            </Card>
          );
        })}
      </View>

      <View style={styles.block}>
        <Text style={styles.blockLabel}>Hata Nedeni (Milet İçgörüsü)</Text>
        <View style={styles.chipsWrap}>
          {ERROR_CAUSE_LIST.map(cause => (
            <Chip
              key={cause.key}
              label={cause.label}
              icon={cause.icon}
              selected={dominantCause === cause.key}
              onPress={() => setDominantCause(cause.key)}
            />
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockLabel}>Eksik Konu İşaretle (Tekrar & Plan Önerisi)</Text>
        <View style={styles.chipsWrap}>
          {TYT_SUBJECTS.map(sec => (
            <Chip
              key={sec.key}
              label={sec.shortLabel}
              selected={flagSubject === sec.key}
              onPress={() => setFlagSubject(sec.key)}
            />
          ))}
        </View>
        <View style={styles.chipsWrap}>
          {activeFlagSubjectMeta.topics.map(topic => {
            const selected = flaggedTopics.some(item => item.section === flagSubject && item.topic === topic);
            return (
              <Chip
                key={topic}
                label={topic}
                selected={selected}
                icon={selected ? "checkmark" : "add"}
                onPress={() => toggleFlagTopic(topic)}
              />
            );
          })}
        </View>
        {flaggedTopics.length > 0 ? (
          <View style={styles.flaggedSummary}>
            <Ionicons name="link-outline" size={16} color={mobileTheme.colors.primaryDeep} />
            <Text style={styles.flaggedText}>{flaggedTopics.length} eksik konu tekrar kuyruğuna eklenecek</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="İşaretlenen eksik konuları temizle"
              onPress={() => setFlaggedTopics([])}
              style={styles.clearBtn}
            >
              <Text style={styles.clearText}>Temizle</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <Button label="Denemeyi Kaydet" onPress={handleSave} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  liveCard: { gap: 4, backgroundColor: mobileTheme.colors.primarySoft },
  liveLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, fontWeight: "600" },
  liveRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  liveNet: { ...mobileTheme.type.title, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  liveMeta: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  block: { gap: 8 },
  blockLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "600" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  subjectsList: { gap: 10 },
  subjectCard: { gap: 10, padding: 12 },
  subjectTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  subjectTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  subjectNet: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  steppersRow: { flexDirection: "row", gap: 10 },
  stepperCell: { flex: 1 },
  flaggedSummary: { flexDirection: "row", alignItems: "center", gap: 8, paddingTop: 4 },
  flaggedText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
  clearBtn: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 8 },
  clearText: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger, fontWeight: "600" },
}));
