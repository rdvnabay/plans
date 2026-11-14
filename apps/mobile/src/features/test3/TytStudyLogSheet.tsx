import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Sheet } from "@/components/ui/Sheet";
import { TextField } from "@/components/ui/TextField";
import { mobileTheme, themedStyles } from "@/theme";
import type { TytErrorCause, TytSectionKey } from "./types";
import { ERROR_CAUSE_LIST, TYT_SUBJECTS, formatTytNet, getSubjectMeta } from "./tytData";

type TytStudyLogSheetProps = {
  visible: boolean;
  initialSection?: TytSectionKey;
  initialTopic?: string;
  autoStartTimer?: boolean;
  onClose: () => void;
  onSaveLog: (payload: {
    section: TytSectionKey;
    topic: string;
    minutes: number;
    correct: number;
    incorrect: number;
    cause: TytErrorCause | null;
  }) => void;
};

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Study session logger with searchable topic picker, live stopwatch, and optional error cause. */
export function TytStudyLogSheet({
  visible,
  initialSection = "tyt_mat",
  initialTopic,
  autoStartTimer = false,
  onClose,
  onSaveLog,
}: TytStudyLogSheetProps) {
  return (
    <Sheet visible={visible} title="Çalışma Kaydet & Kronometre" onClose={onClose}>
      {visible ? (
        <StudyLogSheetBody
          initialSection={initialSection}
          initialTopic={initialTopic}
          autoStartTimer={autoStartTimer}
          onClose={onClose}
          onSaveLog={onSaveLog}
        />
      ) : null}
    </Sheet>
  );
}

function StudyLogSheetBody({
  initialSection = "tyt_mat",
  initialTopic,
  autoStartTimer = false,
  onClose,
  onSaveLog,
}: Omit<TytStudyLogSheetProps, "visible">) {
  const [section, setSection] = useState<TytSectionKey>(initialSection);
  const [topicQuery, setTopicQuery] = useState("");
  const [topic, setTopic] = useState(initialTopic ?? getSubjectMeta(initialSection).topics[0]);
  const [minutes, setMinutes] = useState(30);
  const [correct, setCorrect] = useState(18);
  const [incorrect, setIncorrect] = useState(2);
  const [cause, setCause] = useState<TytErrorCause | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [running, setRunning] = useState(autoStartTimer);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setElapsedSeconds(prev => prev + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const subjectMeta = getSubjectMeta(section);
  const trimmedQuery = topicQuery.trim().toLocaleLowerCase("tr-TR");
  const filteredTopics = trimmedQuery
    ? subjectMeta.topics.filter(t => t.toLocaleLowerCase("tr-TR").includes(trimmedQuery))
    : subjectMeta.topics;

  const handleSelectSection = (next: TytSectionKey) => {
    setSection(next);
    setTopicQuery("");
    setTopic(getSubjectMeta(next).topics[0]);
  };

  const applyStopwatchMinutes = () => {
    setRunning(false);
    setMinutes(Math.max(5, Math.round(elapsedSeconds / 60)));
  };

  const handleSave = () => {
    onSaveLog({
      section,
      topic: topic.trim() || subjectMeta.topics[0],
      minutes: Math.max(5, minutes),
      correct,
      incorrect,
      cause,
    });
    onClose();
  };

  const sessionNet = Math.max(0, Math.round((correct - incorrect / 4) * 100) / 100);

  return (
    <View style={styles.root}>
      <Card style={styles.timerCard}>
        <View style={styles.timerLeft}>
          <Text style={styles.timerLabel}>Canlı Kronometre</Text>
          <Text style={styles.timerClock}>{formatClock(elapsedSeconds)}</Text>
        </View>
        <View style={styles.timerActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setRunning(prev => !prev)}
            style={styles.timerPrimaryBtn}
          >
            <Ionicons name={running ? "pause" : "play"} size={18} color={mobileTheme.colors.onPrimary} />
            <Text style={styles.timerPrimaryText}>{running ? "Duraklat" : "Başlat"}</Text>
          </Pressable>
          {elapsedSeconds > 0 ? (
            <Pressable accessibilityRole="button" onPress={applyStopwatchMinutes} style={styles.timerApplyBtn}>
              <Text style={styles.timerApplyText}>Aktar</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>

      <View style={styles.block}>
        <Text style={styles.blockLabel}>Ders</Text>
        <View style={styles.chipsWrap}>
          {TYT_SUBJECTS.map(item => (
            <Chip
              key={item.key}
              label={item.shortLabel}
              selected={section === item.key}
              onPress={() => handleSelectSection(item.key)}
            />
          ))}
        </View>
      </View>

      <TextField label="Konu Ara" value={topicQuery} onChangeText={setTopicQuery} placeholder="Konu adı yaz..." />

      <View style={styles.chipsWrap}>
        {filteredTopics.map(item => (
          <Chip key={item} label={item} selected={topic === item} onPress={() => setTopic(item)} />
        ))}
      </View>

      <NumberStepper
        label="Süre"
        value={minutes}
        onChange={setMinutes}
        unit="dk"
        step={5}
        min={5}
        max={240}
        presets={[20, 30, 45, 60]}
      />

      <View style={styles.block}>
        <View style={styles.countHeader}>
          <Text style={styles.blockLabel}>Soru Takibi</Text>
          <Text style={styles.netHint}>Yaklaşık {formatTytNet(sessionNet)} net</Text>
        </View>
        <View style={styles.steppersRow}>
          <View style={styles.stepperCell}>
            <InlineStepper
              label="Doğru sayısı"
              display={`${correct} D`}
              canDecrease={correct > 0}
              onDecrease={() => setCorrect(c => Math.max(0, c - 1))}
              onIncrease={() => setCorrect(c => c + 1)}
            />
          </View>
          <View style={styles.stepperCell}>
            <InlineStepper
              label="Yanlış sayısı"
              display={`${incorrect} Y`}
              canDecrease={incorrect > 0}
              onDecrease={() => setIncorrect(i => Math.max(0, i - 1))}
              onIncrease={() => setIncorrect(i => i + 1)}
            />
          </View>
        </View>
      </View>

      <View style={styles.block}>
        <Text style={styles.blockLabel}>Yanlışların Nedeni (İsteğe Bağlı)</Text>
        <View style={styles.chipsWrap}>
          {ERROR_CAUSE_LIST.map(item => (
            <Chip
              key={item.key}
              label={item.label}
              icon={item.icon}
              selected={cause === item.key}
              onPress={() => setCause(prev => (prev === item.key ? null : item.key))}
            />
          ))}
        </View>
      </View>

      <Button label="Çalışmayı Kaydet" onPress={handleSave} />
    </View>
  );
}

const styles = themedStyles(() => ({
  root: { gap: mobileTheme.spacing.md },
  timerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.primarySoft,
    gap: 12,
  },
  timerLeft: { gap: 2 },
  timerLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep, fontWeight: "600" },
  timerClock: { ...mobileTheme.type.title, color: mobileTheme.colors.primaryDeep, fontVariant: ["tabular-nums"] },
  timerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  timerPrimaryBtn: {
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
  },
  timerPrimaryText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary, fontWeight: "700" },
  timerApplyBtn: {
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surface,
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  timerApplyText: { ...mobileTheme.type.label, color: mobileTheme.colors.primaryDeep, fontWeight: "600" },
  block: { gap: 8 },
  blockLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "600" },
  countHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  netHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  steppersRow: { flexDirection: "row", gap: 10 },
  stepperCell: { flex: 1 },
}));
