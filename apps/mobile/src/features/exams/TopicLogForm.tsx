import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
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
import { InlineStepper } from "@/components/ui/InlineStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { calculateNet, formatNet, useCreateExamSession } from "@/features/exams/api";
import { formatLogDate } from "@/features/modules";
import type { PlanPrefill } from "@/features/plan";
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
      <View style={styles.topicHeaderWrap}>
        <View style={styles.subjectBadge}>
          <Ionicons name="book-outline" size={13} color={mobileTheme.colors.primary} />
          <Text style={styles.subjectBadgeText}>{topic.subjectName}</Text>
        </View>
        {plan?.target ? <Text style={styles.planTargetText}>Plan hedefi: {formatTarget(plan.target)}</Text> : null}
      </View>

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
          <View style={styles.zenCard}>
            <View style={styles.zenGrid}>
              {/* Doğru Kolonu */}
              <View style={styles.zenCol}>
                <Text style={[styles.zenColTitle, { color: mobileTheme.colors.success }]}>DOĞRU</Text>
                <TextInput
                  accessibilityLabel="Doğru sayısı"
                  value={String(correct)}
                  onChangeText={text => {
                    const digits = text.replace(/[^0-9]/g, "");
                    setCorrect(Math.min(QUESTION_MAX, digits ? Number(digits) : 0));
                  }}
                  keyboardType="number-pad"
                  selectTextOnFocus
                  maxLength={String(QUESTION_MAX).length}
                  style={[styles.zenInput, { color: mobileTheme.colors.success }]}
                />
                <View style={styles.zenStepper}>
                  <Pressable
                    accessibilityLabel="Doğruyu azalt"
                    disabled={correct <= 0}
                    onPress={() => setCorrect(c => Math.max(0, c - 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons
                      name="remove"
                      size={14}
                      color={correct <= 0 ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Doğruyu artır"
                    disabled={correct >= QUESTION_MAX}
                    onPress={() => setCorrect(c => Math.min(QUESTION_MAX, c + 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.zenDivider} />

              {/* Yanlış Kolonu */}
              <View style={styles.zenCol}>
                <Text style={[styles.zenColTitle, { color: mobileTheme.colors.danger }]}>YANLIŞ</Text>
                <TextInput
                  accessibilityLabel="Yanlış sayısı"
                  value={String(incorrect)}
                  onChangeText={text => {
                    const digits = text.replace(/[^0-9]/g, "");
                    setIncorrect(Math.min(QUESTION_MAX, digits ? Number(digits) : 0));
                  }}
                  keyboardType="number-pad"
                  selectTextOnFocus
                  maxLength={String(QUESTION_MAX).length}
                  style={[styles.zenInput, { color: mobileTheme.colors.danger }]}
                />
                <View style={styles.zenStepper}>
                  <Pressable
                    accessibilityLabel="Yanlışı azalt"
                    disabled={incorrect <= 0}
                    onPress={() => setIncorrect(c => Math.max(0, c - 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons
                      name="remove"
                      size={14}
                      color={incorrect <= 0 ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Yanlışı artır"
                    disabled={incorrect >= QUESTION_MAX}
                    onPress={() => setIncorrect(c => Math.min(QUESTION_MAX, c + 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.zenDivider} />

              {/* Boş Kolonu */}
              <View style={styles.zenCol}>
                <Text style={styles.zenColTitle}>BOŞ</Text>
                <TextInput
                  accessibilityLabel="Boş sayısı"
                  value={String(empty)}
                  onChangeText={text => {
                    const digits = text.replace(/[^0-9]/g, "");
                    setEmpty(Math.min(QUESTION_MAX, digits ? Number(digits) : 0));
                  }}
                  keyboardType="number-pad"
                  selectTextOnFocus
                  maxLength={String(QUESTION_MAX).length}
                  style={styles.zenInput}
                />
                <View style={styles.zenStepper}>
                  <Pressable
                    accessibilityLabel="Boşu azalt"
                    disabled={empty <= 0}
                    onPress={() => setEmpty(c => Math.max(0, c - 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons
                      name="remove"
                      size={14}
                      color={empty <= 0 ? mobileTheme.colors.textMuted : mobileTheme.colors.text}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Boşu artır"
                    disabled={empty >= QUESTION_MAX}
                    onPress={() => setEmpty(c => Math.min(QUESTION_MAX, c + 1))}
                    style={styles.zenBtn}
                  >
                    <Ionicons name="add" size={14} color={mobileTheme.colors.text} />
                  </Pressable>
                </View>
              </View>
            </View>

            {/* Alt Entegre Net & Özet Şeridi */}
            <View style={styles.zenFooter}>
              <View style={styles.zenFooterLeft}>
                {total > 0 ? (
                  <>
                    <Text style={styles.zenFooterMeta}>
                      {total} Soru · %{formatAccuracy(correct, incorrect)} Doğruluk
                    </Text>
                    {incorrect > 0 ? (
                      <Text style={styles.zenFooterFormula}>
                        {correct} D - ({incorrect} Y / 4)
                      </Text>
                    ) : null}
                  </>
                ) : null}
              </View>
              <View style={styles.zenFooterRight}>
                <Text style={styles.zenFooterNetLabel}>NET</Text>
                <Text style={styles.zenFooterNetValue}>{formatNet(calculateNet(examType, correct, incorrect))}</Text>
              </View>
            </View>

            {total ? (
              <View style={styles.zenResetWrap}>
                <TextAction
                  label="Soruları sıfırla (yalnız konu çalıştım)"
                  onPress={() => {
                    setCorrect(0);
                    setIncorrect(0);
                    setEmpty(0);
                  }}
                />
              </View>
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
      </View>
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
  topicHeaderWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 2,
    marginBottom: 4,
  },
  subjectBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  subjectBadgeText: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  planTargetText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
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
  zenCard: {
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  zenGrid: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  zenCol: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  zenColTitle: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    letterSpacing: 0.6,
    fontWeight: "700",
    color: mobileTheme.colors.textMuted,
  },
  zenInput: {
    ...mobileTheme.type.display,
    fontSize: 20,
    lineHeight: 24,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
    minWidth: 44,
    paddingVertical: 0,
  },
  zenStepper: {
    flexDirection: "row",
    gap: 4,
  },
  zenBtn: {
    width: 28,
    height: 26,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  zenDivider: {
    width: 1,
    height: "75%",
    backgroundColor: mobileTheme.colors.border,
    alignSelf: "center",
  },
  zenFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  zenFooterLeft: {
    gap: 1,
  },
  zenFooterMeta: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  zenFooterFormula: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  zenFooterRight: {
    alignItems: "flex-end",
  },
  zenFooterNetLabel: {
    ...mobileTheme.type.caption,
    fontSize: 9,
    letterSpacing: 0.8,
    color: mobileTheme.colors.textMuted,
  },
  zenFooterNetValue: {
    ...mobileTheme.type.heading,
    fontSize: 17,
    color: mobileTheme.colors.primary,
    fontVariant: ["tabular-nums"],
  },
  zenResetWrap: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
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
