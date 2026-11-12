import { useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import {
  addDaysToKey,
  addMonthsToKey,
  countOccurrences,
  findOverlappingBlock,
  formatClock,
  formatDateLabel,
  formatDuration,
  formatRecurrence,
  formatTarget,
  getWeekday,
  isTimed,
  nthOccurrence,
  parseClock,
  recurrenceEndPresets,
  ALL_WEEKDAYS,
  WEEKDAYS_WEEKEND,
  WEEKDAYS_WORKDAYS,
  weekdayLongLabels,
  weekdayShortLabels,
  type PlanBlock,
  type PlanLink,
  type Weekday,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { PropertyPill } from "@/components/ui/PropertyPill";
import { useExamPreferences } from "@/features/exams";
import { useLibrarySummary } from "@/features/library";
import { moduleCatalog } from "@/features/modules";
import { getKindMeta, kindOf, planKinds, type PlanKind } from "@/features/plan/planKinds";
import { PlanSubjectPicker } from "@/features/plan/PlanSubjectPicker";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const MINUTES_PER_DAY = 24 * 60;
const TIME_STEP = 5;
const DURATION_LIMITS = { min: 15, max: 240 };
/** Önerilecek saat yoksa ya da saatsiz bir plan düzenlenirken saat açılırsa başlanan saat. */
export const FALLBACK_START = 9 * 60;

export type PlanDraft = Omit<PlanBlock, "id">;

type PlanFormProps = {
  /** Düzenlenen plan (yoksa yeni plan). */
  initial?: PlanBlock;
  /**
   * Yeni plan için önerilen başlangıç (gün içindeki dakika). `null`: günde önerilecek saat kalmadı (ör. gece
   * yarısından sonra biten gün); plan "Gün içinde" açılır, geçmiş bir saat önerilmez.
   */
  defaultStart: number | null;
  defaultDuration?: number;
  existingBlocks: readonly PlanBlock[];
  submitLabel: string;
  autoFocus?: boolean;
  /** Verilirse "Tekrar" seçimi gösterilir; değer planın eklendiği gündür ("YYYY-AA-GG"). */
  repeatDateKey?: string;
  /** Düzenlenen planın tekrar günleri. */
  initialWeekdays?: readonly Weekday[];
  /** Düzenlenen tekrarın son günü (yoksa süresiz). */
  initialEndDate?: string;
  /** `weekdays` boşsa plan yalnızca o güne eklenir; `endDate` yoksa tekrar süresizdir. */
  onSubmit: (draft: PlanDraft, weekdays: Weekday[], endDate?: string) => void;
  onDelete?: () => void;
  deleteLabel?: string;
};

const repeatPresets: readonly { label: string; days: readonly Weekday[] }[] = [
  { label: "Her gün", days: ALL_WEEKDAYS },
  { label: "Hafta içi", days: WEEKDAYS_WORKDAYS },
  { label: "Hafta sonu", days: WEEKDAYS_WEEKEND },
];

/**
 * Tekrarın bitişi. Hazır seçenek etiketiyle tutulur ki günler değişince tarihi yeniden hesaplansın; etiket yoksa
 * (ya da artık sunulmuyorsa) ilk hazır seçenek kullanılır.
 */
type EndChoice =
  | { mode: "preset"; label?: string }
  | { mode: "never" }
  | { mode: "date"; date: string }
  | { mode: "count"; count: number };

const countPresets = [4, 8, 12, 24] as const;
const COUNT_LIMITS = { min: 1, max: 365 };

function sameDays(first: readonly Weekday[], second: readonly Weekday[]): boolean {
  return first.length === second.length && first.every(day => second.includes(day));
}

export function getInitialDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(DURATION_LIMITS.min, end - start);
}

function dateFromMinutes(minutes: number): Date {
  const value = new Date();
  value.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return value;
}

/** Yeni planda türe göre akıllı varsayılan: miktarı olan türlerde hedef, diğerlerinde saat. */
function defaultsFor(kind: PlanKind): { timed: boolean; hasTarget: boolean } {
  return getKindMeta(kind).amountUnit ? { timed: false, hasTarget: true } : { timed: true, hasTarget: false };
}

/**
 * Plan formu: ne planlıyorsun → hangi kitap/ders/branş → saat ve hedef hapları.
 * Haplar değeri özetler; dokununca tek satırlık düzenleyici açılır.
 */
export function PlanForm({
  initial,
  defaultStart,
  defaultDuration = 30,
  existingBlocks,
  submitLabel,
  autoFocus = false,
  repeatDateKey,
  initialWeekdays = [],
  initialEndDate,
  onSubmit,
  onDelete,
  deleteLabel = "Planı sil",
}: PlanFormProps) {
  const { enabledModules } = useMobilePreferences();
  const examPreferences = useExamPreferences();
  const userExams = examPreferences.data?.exams ?? [];
  const initialKind = initial ? kindOf(initial) : "general";
  const [kind, setKind] = useState<PlanKind>(initialKind);
  const [title, setTitle] = useState(initial && !initial.link ? initial.title : "");
  const [link, setLink] = useState<PlanLink | null>(initial?.link ?? null);
  const canSuggestTime = defaultStart !== null;
  const [timed, setTimed] = useState(initial ? isTimed(initial) : canSuggestTime && defaultsFor(initialKind).timed);
  const [start, setStart] = useState(parseClock(initial?.start) ?? defaultStart ?? FALLBACK_START);
  const [duration, setDuration] = useState(initial && isTimed(initial) ? getInitialDuration(initial) : defaultDuration);
  const [hasTarget, setHasTarget] = useState(initial ? Boolean(initial.target) : defaultsFor(initialKind).hasTarget);
  const [amount, setAmount] = useState(initial?.target?.value ?? getKindMeta(initialKind).amountPresets?.[1] ?? 20);
  const [weekdays, setWeekdays] = useState<Weekday[]>(() => ALL_WEEKDAYS.filter(day => initialWeekdays.includes(day)));
  // Yeni tekrar ilk hazır bitişle başlar (sonraki haftalara sızmasın); süresiz kayıtlı bir tekrar süresiz kalır.
  const [endChoice, setEndChoice] = useState<EndChoice>(() =>
    initialEndDate
      ? { mode: "date", date: initialEndDate }
      : initialWeekdays.length
        ? { mode: "never" }
        : { mode: "preset" }
  );
  const [expanded, setExpanded] = useState<"time" | "target" | "repeat" | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const meta = getKindMeta(kind);
  const library = useLibrarySummary(kind === "library");
  const availableKinds = planKinds.filter(item => {
    if (item.module && !enabledModules.has(item.module)) return false;
    // Sınav modülü: Kullanıcı bir sınava hazırlanmıyorsa (ve mevcut bir sınav planı düzenlenmiyorsa) gizle
    if (item.kind === "exams" && initialKind !== "exams") {
      return examPreferences.isPending || userExams.length > 0;
    }
    return true;
  });
  const end = Math.min(start + duration, MINUTES_PER_DAY - 1);
  const overlap = timed ? findOverlappingBlock(existingBlocks, start, end, initial?.id) : undefined;

  const selectedBook = kind === "library" ? library.data?.books.find(book => book.id === link?.refId) : undefined;
  const amountMax = selectedBook ? Math.max(1, selectedBook.totalPages - selectedBook.currentPage) : 500;
  const targetValue = Math.min(amount, amountMax);
  const target = meta.amountUnit && hasTarget ? { unit: meta.amountUnit, value: targetValue } : undefined;
  const finalTitle = kind === "general" ? title.trim() : link?.refId ? planTitle(kind, link) : "";
  const missing =
    kind === "general" ? (title.trim() ? null : "Kısa bir başlık yaz.") : link?.refId ? null : selectionHint(kind);

  const defaultExam =
    examPreferences.data?.active && userExams.includes(examPreferences.data.active)
      ? examPreferences.data.active
      : (userExams[0] ?? "tyt");

  const changeKind = (next: PlanKind) => {
    setKind(next);
    setLink(next === "exams" ? { module: "exams", refId: "", label: "", examType: defaultExam } : null);
    setAmount(getKindMeta(next).amountPresets?.[1] ?? 20);
    if (!initial) {
      const defaults = defaultsFor(next);
      setTimed(canSuggestTime && defaults.timed);
      setHasTarget(defaults.hasTarget);
    }
    setExpanded(null);
    setShowTimePicker(false);
    setSubmitted(false);
  };

  const toggle = (section: "time" | "target" | "repeat") => {
    if (section !== "time" || expanded === "time") setShowTimePicker(false);
    if (section === "time" && !timed) setTimed(true);
    if (section === "target" && !hasTarget) setHasTarget(true);
    setExpanded(current => (current === section ? null : section));
  };

  const openTimePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromMinutes(start),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, selectedDate) =>
          setStart(
            Math.min(selectedDate.getHours() * 60 + selectedDate.getMinutes(), MINUTES_PER_DAY - DURATION_LIMITS.min)
          ),
      });
      return;
    }
    if (Platform.OS === "ios") setShowTimePicker(true);
  };

  const toggleWeekday = (day: Weekday) =>
    setWeekdays(current =>
      ALL_WEEKDAYS.filter(item => (item === day ? !current.includes(day) : current.includes(item)))
    );
  const skipsSelectedDay =
    Boolean(repeatDateKey) && weekdays.length > 0 && !weekdays.includes(getWeekday(repeatDateKey!));

  const endPresets = repeatDateKey ? recurrenceEndPresets(repeatDateKey, weekdays) : [];
  const activePreset =
    endChoice.mode === "preset"
      ? (endPresets.find(preset => preset.label === endChoice.label) ?? endPresets[0])
      : undefined;
  // Bitiş her zaman son gün olarak saklanır; hazır seçenek ve "Sayıyla" seçimi güne çevrilir.
  const finalEndDate =
    !repeatDateKey || weekdays.length === 0
      ? undefined
      : endChoice.mode === "preset"
        ? activePreset?.endDate
        : endChoice.mode === "date"
          ? endChoice.date
          : endChoice.mode === "count"
            ? nthOccurrence(weekdays, repeatDateKey, endChoice.count)
            : undefined;
  const occurrences = repeatDateKey && finalEndDate ? countOccurrences(weekdays, repeatDateKey, finalEndDate) : 0;
  const endInvalid = Boolean(finalEndDate) && occurrences === 0;
  const shiftEndDate = (days: number) =>
    setEndChoice(current =>
      current.mode === "date" ? { mode: "date", date: addDaysToKey(current.date, days) } : current
    );
  // Elle tarih seçimi o anki bitişten (yoksa bir aylık süreden) başlar.
  const pickEndDate = () =>
    setEndChoice({ mode: "date", date: finalEndDate ?? addDaysToKey(addMonthsToKey(repeatDateKey!, 1), -1) });

  const submit = () => {
    setSubmitted(true);
    if (missing || overlap || endInvalid) return;
    const category =
      kind === "general" ? "Genel" : (moduleCatalog.find(entry => entry.key === meta.module)?.title ?? meta.label);
    onSubmit(
      {
        title: finalTitle,
        category,
        ...(timed ? { start: formatClock(start), end: formatClock(end) } : {}),
        ...(link?.refId ? { link } : {}),
        ...(target ? { target } : {}),
        ...(initial?.done ? { done: true } : {}),
      },
      repeatDateKey ? weekdays : [],
      finalEndDate
    );
  };

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <Text style={styles.label}>Ne planlıyorsun?</Text>
        <View style={styles.chips}>
          {availableKinds.map(item => (
            <Chip
              key={item.kind}
              icon={item.icon}
              label={item.label}
              selected={item.kind === kind}
              onPress={() => changeKind(item.kind)}
            />
          ))}
        </View>
      </View>

      {kind === "general" ? (
        <View style={styles.field}>
          <Text style={styles.label}>Başlık</Text>
          <TextInput
            accessibilityLabel="Plan başlığı"
            value={title}
            onChangeText={setTitle}
            autoFocus={autoFocus}
            placeholder="Örn. Proje sunumunu hazırla"
            placeholderTextColor={mobileTheme.colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={submit}
            style={[styles.input, submitted && missing ? styles.inputError : null]}
          />
        </View>
      ) : (
        <PlanSubjectPicker kind={kind} value={link} onChange={setLink} />
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Ne zaman, ne kadar?</Text>
        <View style={styles.pills}>
          <PropertyPill
            icon={timed ? "time-outline" : "sunny-outline"}
            label="Saat"
            value={timed ? `${formatClock(start)}–${formatClock(end)}` : "Gün içinde"}
            expanded={expanded === "time"}
            empty={!timed}
            onPress={() => toggle("time")}
          />
          {meta.amountUnit ? (
            <PropertyPill
              icon="flag-outline"
              label="Hedef"
              value={target ? formatTarget(target) : "Hedef ekle"}
              expanded={expanded === "target"}
              empty={!target}
              onPress={() => toggle("target")}
            />
          ) : null}
          {repeatDateKey ? (
            <PropertyPill
              icon="repeat-outline"
              label="Tekrar"
              value={formatRecurrence(weekdays, endInvalid ? undefined : finalEndDate, repeatDateKey)}
              expanded={expanded === "repeat"}
              empty={weekdays.length === 0}
              onPress={() => toggle("repeat")}
            />
          ) : null}
        </View>

        {expanded === "repeat" && repeatDateKey ? (
          <View style={styles.editor}>
            <Text style={styles.editorHint}>Seçtiğin günlerde bu plan kendiliğinden eklenir.</Text>
            <View style={styles.chips}>
              {repeatPresets.map(preset => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  selected={sameDays(weekdays, preset.days)}
                  onPress={() => setWeekdays([...preset.days])}
                />
              ))}
            </View>
            <View style={styles.weekdays}>
              {ALL_WEEKDAYS.map(day => {
                const selected = weekdays.includes(day);
                return (
                  <Pressable
                    key={day}
                    accessibilityRole="checkbox"
                    accessibilityLabel={weekdayLongLabels[day]}
                    accessibilityState={{ checked: selected }}
                    onPress={() => toggleWeekday(day)}
                    style={({ pressed }) => [
                      styles.weekday,
                      selected && styles.weekdaySelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.weekdayText, selected && styles.weekdayTextSelected]}>
                      {weekdayShortLabels[day]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {skipsSelectedDay ? (
              <Text style={styles.editorHint}>Seçili gün tekrara dahil değil; plan ilk seçili günden başlar.</Text>
            ) : null}
            {weekdays.length ? (
              <>
                <Text style={styles.editorHint}>Ne zamana kadar?</Text>
                <View style={styles.chips}>
                  {endPresets.map(preset => (
                    <Chip
                      key={preset.label}
                      label={preset.label}
                      selected={preset === activePreset}
                      onPress={() => setEndChoice({ mode: "preset", label: preset.label })}
                    />
                  ))}
                  <Chip
                    label="Süresiz"
                    selected={endChoice.mode === "never"}
                    onPress={() => setEndChoice({ mode: "never" })}
                  />
                  <Chip label="Tarih seç" selected={endChoice.mode === "date"} onPress={pickEndDate} />
                  <Chip
                    label="Sayıyla"
                    selected={endChoice.mode === "count"}
                    onPress={() =>
                      setEndChoice(current => (current.mode === "count" ? current : { mode: "count", count: 12 }))
                    }
                  />
                </View>
                {endChoice.mode === "date" ? (
                  <View style={styles.editorRow}>
                    <InlineStepper
                      label="Son gün"
                      display={formatDateLabel(endChoice.date, repeatDateKey)}
                      canDecrease={countOccurrences(weekdays, repeatDateKey, addDaysToKey(endChoice.date, -7)) > 0}
                      onDecrease={() => shiftEndDate(-7)}
                      onIncrease={() => shiftEndDate(7)}
                    />
                  </View>
                ) : null}
                {endChoice.mode === "count" ? (
                  <>
                    <View style={styles.chips}>
                      {countPresets.map(preset => (
                        <Chip
                          key={preset}
                          label={`${preset} kez`}
                          selected={preset === endChoice.count}
                          onPress={() => setEndChoice({ mode: "count", count: preset })}
                        />
                      ))}
                    </View>
                    <View style={styles.editorRow}>
                      <InlineStepper
                        label="Tekrar sayısı"
                        display={`${endChoice.count} kez`}
                        canDecrease={endChoice.count > COUNT_LIMITS.min}
                        canIncrease={endChoice.count < COUNT_LIMITS.max}
                        onDecrease={() =>
                          setEndChoice({ mode: "count", count: Math.max(COUNT_LIMITS.min, endChoice.count - 1) })
                        }
                        onIncrease={() =>
                          setEndChoice({ mode: "count", count: Math.min(COUNT_LIMITS.max, endChoice.count + 1) })
                        }
                      />
                    </View>
                  </>
                ) : null}
                {endChoice.mode === "never" ? (
                  <Text style={styles.editorHint}>
                    Sonraki tüm haftalarda da görünür. Bitirmek için planı düzenleyip bitiş seçebilirsin.
                  </Text>
                ) : null}
                {finalEndDate && !endInvalid ? (
                  <Text style={styles.editorHint}>
                    Bu günden itibaren {occurrences} kez · son gün {formatDateLabel(finalEndDate, repeatDateKey)}. Sonra
                    tekrar kendiliğinden biter; geçmiş kayıtlar kalır.
                  </Text>
                ) : null}
                {endInvalid ? (
                  <Text style={styles.error} accessibilityLiveRegion="polite">
                    Bu tarihe kadar seçili günlerden hiçbiri yok. Son günü ileri al.
                  </Text>
                ) : null}
              </>
            ) : null}
            {weekdays.length ? (
              <TextAction
                label="Tekrarı kaldır"
                onPress={() => {
                  setWeekdays([]);
                  setExpanded(null);
                }}
              />
            ) : null}
          </View>
        ) : null}

        {expanded === "time" && timed ? (
          <View style={styles.editor}>
            {Platform.OS === "ios" && showTimePicker ? (
              <DateTimePicker
                value={dateFromMinutes(start)}
                mode="time"
                display="spinner"
                is24Hour
                onValueChange={(_event, selectedDate) =>
                  setStart(
                    Math.min(
                      selectedDate.getHours() * 60 + selectedDate.getMinutes(),
                      MINUTES_PER_DAY - DURATION_LIMITS.min
                    )
                  )
                }
              />
            ) : null}
            <View style={styles.editorRow}>
              <InlineStepper
                label="Başlangıç"
                display={formatClock(start)}
                canDecrease={start - TIME_STEP >= 0}
                canIncrease={start + TIME_STEP <= MINUTES_PER_DAY - DURATION_LIMITS.min}
                onDecrease={() => setStart(value => Math.max(0, value - TIME_STEP))}
                onIncrease={() => setStart(value => Math.min(MINUTES_PER_DAY - DURATION_LIMITS.min, value + TIME_STEP))}
              />
              <InlineStepper
                label="Süre"
                display={formatDuration(duration)}
                canDecrease={duration > DURATION_LIMITS.min}
                canIncrease={duration < DURATION_LIMITS.max}
                onDecrease={() => setDuration(value => Math.max(DURATION_LIMITS.min, value - TIME_STEP))}
                onIncrease={() => setDuration(value => Math.min(DURATION_LIMITS.max, value + TIME_STEP))}
              />
            </View>
            {Platform.OS !== "web" ? (
              <TextAction
                label={Platform.OS === "ios" && showTimePicker ? "Saat seçiciyi kapat" : "Kesin saat seç"}
                onPress={() => (Platform.OS === "ios" ? setShowTimePicker(value => !value) : openTimePicker())}
              />
            ) : null}
            <TextAction
              label="Saati kaldır (gün içinde)"
              onPress={() => {
                setTimed(false);
                setExpanded(null);
                setShowTimePicker(false);
              }}
            />
          </View>
        ) : null}

        {expanded === "target" && target ? (
          <View style={styles.editor}>
            <View style={styles.editorRow}>
              <InlineStepper
                label={meta.amountLabel ?? "Hedef"}
                display={formatTarget(target)}
                canDecrease={targetValue > 1}
                canIncrease={targetValue < amountMax}
                onDecrease={() => setAmount(Math.max(1, targetValue - 5))}
                onIncrease={() => setAmount(Math.min(amountMax, targetValue + 5))}
              />
            </View>
            <View style={styles.chips}>
              {(meta.amountPresets ?? [])
                .filter(preset => preset <= amountMax)
                .map(preset => (
                  <Chip
                    key={preset}
                    label={formatTarget({ unit: target.unit, value: preset })}
                    selected={preset === targetValue}
                    onPress={() => setAmount(preset)}
                  />
                ))}
            </View>
            <TextAction
              label="Hedefi kaldır"
              onPress={() => {
                setHasTarget(false);
                setExpanded(null);
              }}
            />
          </View>
        ) : null}

        {submitted && missing ? <Text style={styles.error}>{missing}</Text> : null}
        {overlap ? (
          <Text style={styles.error} accessibilityLiveRegion="polite">
            “{overlap.title}” ({overlap.start}–{overlap.end}) ile çakışıyor. Saati değiştir.
          </Text>
        ) : null}
      </View>

      <Button label={submitLabel} onPress={submit} />
      {onDelete ? <Button label={deleteLabel} variant="danger" onPress={onDelete} /> : null}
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

function planTitle(kind: PlanKind, link: PlanLink): string {
  if (kind === "library") return `Kitap: ${link.label}`;
  if (kind === "exams") return `${link.label} çalışması`;
  if (kind === "language") return `${link.label} pratiği`;
  return link.label;
}

function selectionHint(kind: PlanKind): string {
  if (kind === "library") return "Okuyacağın kitabı seç.";
  if (kind === "exams") return "Çalışacağın dersi seç.";
  if (kind === "language") return "Dili seç.";
  return "Sporu seç.";
}

const styles = themedStyles(() => ({
  form: { gap: 18 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  editor: {
    gap: 8,
    padding: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  editorRow: { flexDirection: "row", gap: 8 },
  editorHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, paddingHorizontal: 4 },
  weekdays: { flexDirection: "row", gap: 4 },
  weekday: {
    flex: 1,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  weekdaySelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  weekdayText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  weekdayTextSelected: { color: mobileTheme.colors.primaryDeep },
  pressed: { opacity: 0.7 },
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
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  inputError: { borderColor: mobileTheme.colors.danger },
  error: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
}));
