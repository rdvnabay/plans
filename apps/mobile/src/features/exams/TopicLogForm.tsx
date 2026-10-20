import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
  addDaysToKey,
  formatAccuracy,
  formatDuration,
  formatTarget,
  isCalendarToday,
  logicalDayKey,
  type ExamKind,
  type StudySession,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { CountRow } from "@/components/ui/CountRow";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { calculateNet, formatNet, useCreateExamSession } from "@/features/exams/api";
import { formatLogDate } from "@/features/modules/shared";
import type { PlanPrefill } from "@/features/plan/planKinds";
import { mobileTheme, themedStyles } from "@/theme";

const DURATION_STEP = 5;
const DURATION_MAX = 720;
const DURATION_PRESETS = [20, 30, 45, 60, 90] as const;
const QUESTION_MAX = 500;
const NOTE_MAX = 140;

/** Kayıt panelinin açıldığı konu. */
export type TopicTarget = { id: string; name: string; subjectName: string };

/** "Kaydet ve yeni ekle" sonrası yeni kayda taşınan değerler. */
export type LogCarryOver = { dateKey: string; minutes: number };

type Section = "date" | "duration" | "questions" | "note";

type TopicLogFormProps = {
  examType: ExamKind;
  topic: TopicTarget;
  carryOver?: LogCarryOver;
  /** Plandan açıldıysa süre plandan gelir, hedef gösterilir ve kayıt plana bağlanır. */
  plan?: PlanPrefill;
  /** `again`: kullanıcı "Kaydet ve yeni ekle" dedi. */
  onSaved: (session: StudySession, again: boolean, carryOver: LogCarryOver) => void;
};

/**
 * Günlük konu kaydı — plan formundaki gibi haplar: Tarih, Süre, Sorular, Not.
 * Haplar değeri özetler; dokununca düzenleyici açılır. Hepsi 0 olabilir ("sadece konu çalıştım").
 */
export function TopicLogForm({ examType, topic, carryOver, plan, onSaved }: TopicLogFormProps) {
  const create = useCreateExamSession();
  const todayKey = logicalDayKey(new Date());
  const [dateKey, setDateKey] = useState(carryOver?.dateKey ?? todayKey);
  const [minutes, setMinutes] = useState(carryOver?.minutes ?? plan?.minutes ?? 30);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [empty, setEmpty] = useState(0);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState<Section | null>("questions");
  const [status, setStatus] = useState<Status>(null);
  const [savingAgain, setSavingAgain] = useState(false);
  const total = correct + incorrect + empty;
  const unusuallyFast = total > 300 && minutes > 0 && minutes <= 180;

  const toggle = (section: Section) => setExpanded(current => (current === section ? null : section));

  const save = (again: boolean) => {
    setStatus(null);
    if (minutes === 0 && total === 0) {
      setStatus({ tone: "error", text: "Süre veya soru sayısı gir." });
      return;
    }
    if (total > QUESTION_MAX) {
      setStatus({ tone: "error", text: `Tek kayıtta en fazla ${QUESTION_MAX} soru girilebilir.` });
      return;
    }
    setSavingAgain(again);
    create.mutate(
      {
        topicId: topic.id,
        topicName: topic.name,
        durationMinutes: minutes,
        correctCount: correct,
        incorrectCount: incorrect,
        emptyCount: empty,
        ...(note.trim() ? { notes: note.trim() } : {}),
        ...(isCalendarToday(dateKey) ? {} : { dateKey }),
        ...(plan ? { planBlockId: plan.blockId } : {}),
      },
      {
        onSuccess: session => onSaved(session, again, { dateKey, minutes }),
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Çalışma kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <Text style={styles.subject}>
        {topic.subjectName}
        {plan?.target ? ` · Plan hedefi ${formatTarget(plan.target)}` : ""}
      </Text>

      <View style={styles.field}>
        <View style={styles.pills}>
          <PropertyPill
            icon="calendar-outline"
            label="Tarih"
            value={formatLogDate(dateKey, todayKey)}
            expanded={expanded === "date"}
            onPress={() => toggle("date")}
          />
          <PropertyPill
            icon="time-outline"
            label="Süre"
            value={minutes ? formatDuration(minutes) : "Süre yok"}
            expanded={expanded === "duration"}
            empty={minutes === 0}
            onPress={() => toggle("duration")}
          />
          <PropertyPill
            icon="checkmark-done-outline"
            label="Sorular"
            value={total ? `${correct} D · ${incorrect} Y · ${empty} B` : "Soru ekle"}
            expanded={expanded === "questions"}
            empty={total === 0}
            onPress={() => toggle("questions")}
          />
          <PropertyPill
            icon="create-outline"
            label="Not"
            value={note.trim() ? note.trim() : "Not ekle"}
            expanded={expanded === "note"}
            empty={!note.trim()}
            onPress={() => toggle("note")}
          />
        </View>

        {expanded === "date" ? (
          <View style={styles.editor}>
            <View style={styles.editorRow}>
              <InlineStepper
                label="Tarih"
                display={formatLogDate(dateKey, todayKey)}
                canIncrease={dateKey < todayKey}
                onDecrease={() => setDateKey(value => addDaysToKey(value, -1))}
                onIncrease={() => setDateKey(value => (value < todayKey ? addDaysToKey(value, 1) : value))}
              />
            </View>
            <View style={styles.chips}>
              <Chip label="Bugün" selected={dateKey === todayKey} onPress={() => setDateKey(todayKey)} />
              <Chip
                label="Dün"
                selected={dateKey === addDaysToKey(todayKey, -1)}
                onPress={() => setDateKey(addDaysToKey(todayKey, -1))}
              />
            </View>
          </View>
        ) : null}

        {expanded === "duration" ? (
          <View style={styles.editor}>
            <View style={styles.editorRow}>
              <InlineStepper
                label="Süre"
                display={minutes ? formatDuration(minutes) : "0 dk"}
                canDecrease={minutes > 0}
                canIncrease={minutes < DURATION_MAX}
                onDecrease={() => setMinutes(value => Math.max(0, value - DURATION_STEP))}
                onIncrease={() => setMinutes(value => Math.min(DURATION_MAX, value + DURATION_STEP))}
              />
            </View>
            <View style={styles.chips}>
              {DURATION_PRESETS.map(preset => (
                <Chip
                  key={preset}
                  label={formatDuration(preset)}
                  selected={preset === minutes}
                  onPress={() => setMinutes(preset)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {expanded === "questions" ? (
          <View style={styles.editor}>
            <Text style={styles.hint}>Sayıya dokunup doğrudan yazabilirsin.</Text>
            <CountRow
              label="Doğru"
              value={correct}
              onChange={setCorrect}
              accent={mobileTheme.colors.success}
              max={QUESTION_MAX}
            />
            <CountRow
              label="Yanlış"
              value={incorrect}
              onChange={setIncorrect}
              accent={mobileTheme.colors.danger}
              max={QUESTION_MAX}
            />
            <CountRow label="Boş" value={empty} onChange={setEmpty} max={QUESTION_MAX} />
            {total ? (
              <View style={styles.summary} accessible accessibilityLiveRegion="polite">
                <Summary label="Soru" value={String(total)} />
                <Summary label="Net" value={formatNet(calculateNet(examType, correct, incorrect))} />
                <Summary label="Doğruluk" value={formatAccuracy(correct, incorrect)} />
              </View>
            ) : null}
            {total ? (
              <TextAction
                label="Soruları sıfırla (yalnız konu çalıştım)"
                onPress={() => {
                  setCorrect(0);
                  setIncorrect(0);
                  setEmpty(0);
                }}
              />
            ) : null}
          </View>
        ) : null}

        {expanded === "note" ? (
          <View style={styles.editor}>
            <TextInput
              accessibilityLabel="Not"
              value={note}
              onChangeText={setNote}
              maxLength={NOTE_MAX}
              multiline
              placeholder="ör. Çarpanlara ayırmada işaret hatası yapıyorum"
              placeholderTextColor={mobileTheme.colors.textMuted}
              style={styles.noteInput}
            />
            <Text style={[styles.hint, styles.counter]}>
              {note.length}/{NOTE_MAX}
            </Text>
          </View>
        ) : null}

        {unusuallyFast ? (
          <Text style={styles.hint} accessibilityLiveRegion="polite">
            {formatDuration(minutes)} içinde {total} soru alışılmadık derecede yüksek; doğruysa kaydedebilirsin.
          </Text>
        ) : null}
      </View>

      <StatusMessage status={status} />
      <View style={styles.actions}>
        <Button
          label="Kaydet"
          loading={create.isPending && !savingAgain}
          disabled={create.isPending}
          onPress={() => save(false)}
        />
        <Button
          label="Kaydet ve yeni ekle"
          variant="secondary"
          loading={create.isPending && savingAgain}
          disabled={create.isPending}
          onPress={() => save(true)}
        />
      </View>
    </View>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.hint}>{label}</Text>
    </View>
  );
}

function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.textAction}>
      <Text style={styles.textActionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 18 },
  subject: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, marginTop: -8 },
  field: { gap: 8 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  counter: { alignSelf: "flex-end" },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  editor: {
    gap: 8,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  editorRow: { flexDirection: "row", gap: 8 },
  summary: {
    flexDirection: "row",
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
  },
  summaryItem: { flex: 1, alignItems: "center", gap: 2 },
  summaryValue: { ...mobileTheme.type.heading, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  noteInput: {
    minHeight: 72,
    padding: 12,
    textAlignVertical: "top",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  actions: { gap: 10 },
  textAction: {
    minHeight: mobileTheme.touchTarget.min,
    justifyContent: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
  },
  textActionLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primaryDeep,
    textDecorationLine: "underline",
  },
}));
