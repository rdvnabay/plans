import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
  findOverlappingBlock,
  formatClock,
  formatDuration,
  formatTarget,
  formatWeekdays,
  getWeekday,
  isTimed,
  parseClock,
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
import { useLibrarySummary } from "@/features/library/api";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { getKindMeta, kindOf, planKinds, type PlanKind } from "@/features/plan/planKinds";
import { PlanSubjectPicker } from "@/features/plan/PlanSubjectPicker";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const MINUTES_PER_DAY = 24 * 60;
const TIME_STEP = 15;
const DURATION_LIMITS = { min: 15, max: 240 };

export type PlanDraft = Omit<PlanBlock, "id">;

type PlanFormProps = {
  /** Düzenlenen plan (yoksa yeni plan). */
  initial?: PlanBlock;
  /** Yeni plan için önerilen başlangıç (gün içindeki dakika). */
  defaultStart: number;
  defaultDuration?: number;
  existingBlocks: readonly PlanBlock[];
  submitLabel: string;
  autoFocus?: boolean;
  /** Verilirse "Tekrar" seçimi gösterilir; değer planın eklendiği gündür ("YYYY-AA-GG"). */
  repeatDateKey?: string;
  /** Düzenlenen planın tekrar günleri. */
  initialWeekdays?: readonly Weekday[];
  /** `weekdays` boşsa plan yalnızca o güne eklenir. */
  onSubmit: (draft: PlanDraft, weekdays: Weekday[]) => void;
  onDelete?: () => void;
  deleteLabel?: string;
};

const repeatPresets: readonly { label: string; days: readonly Weekday[] }[] = [
  { label: "Her gün", days: ALL_WEEKDAYS },
  { label: "Hafta içi", days: WEEKDAYS_WORKDAYS },
  { label: "Hafta sonu", days: WEEKDAYS_WEEKEND },
];

function sameDays(first: readonly Weekday[], second: readonly Weekday[]): boolean {
  return first.length === second.length && first.every(day => second.includes(day));
}

export function getInitialDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(DURATION_LIMITS.min, end - start);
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
  onSubmit,
  onDelete,
  deleteLabel = "Planı sil",
}: PlanFormProps) {
  const { enabledModules } = useMobilePreferences();
  const initialKind = initial ? kindOf(initial) : "general";
  const [kind, setKind] = useState<PlanKind>(initialKind);
  const [title, setTitle] = useState(initial && !initial.link ? initial.title : "");
  const [link, setLink] = useState<PlanLink | null>(initial?.link ?? null);
  const [timed, setTimed] = useState(initial ? isTimed(initial) : defaultsFor(initialKind).timed);
  const [start, setStart] = useState(parseClock(initial?.start) ?? defaultStart);
  const [duration, setDuration] = useState(initial && isTimed(initial) ? getInitialDuration(initial) : defaultDuration);
  const [hasTarget, setHasTarget] = useState(initial ? Boolean(initial.target) : defaultsFor(initialKind).hasTarget);
  const [amount, setAmount] = useState(initial?.target?.value ?? getKindMeta(initialKind).amountPresets?.[1] ?? 20);
  const [weekdays, setWeekdays] = useState<Weekday[]>(() => ALL_WEEKDAYS.filter(day => initialWeekdays.includes(day)));
  const [expanded, setExpanded] = useState<"time" | "target" | "repeat" | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const meta = getKindMeta(kind);
  const library = useLibrarySummary(kind === "library");
  const availableKinds = planKinds.filter(item => !item.module || enabledModules.has(item.module));
  const end = Math.min(start + duration, MINUTES_PER_DAY - 1);
  const overlap = timed ? findOverlappingBlock(existingBlocks, start, end, initial?.id) : undefined;

  const selectedBook = kind === "library" ? library.data?.books.find(book => book.id === link?.refId) : undefined;
  const amountMax = selectedBook ? Math.max(1, selectedBook.totalPages - selectedBook.currentPage) : 500;
  const targetValue = Math.min(amount, amountMax);
  const target = meta.amountUnit && hasTarget ? { unit: meta.amountUnit, value: targetValue } : undefined;
  const finalTitle = kind === "general" ? title.trim() : link?.refId ? planTitle(kind, link) : "";
  const missing =
    kind === "general" ? (title.trim() ? null : "Kısa bir başlık yaz.") : link?.refId ? null : selectionHint(kind);

  const changeKind = (next: PlanKind) => {
    setKind(next);
    setLink(next === "exams" ? { module: "exams", refId: "", label: "", examType: "tyt" } : null);
    setAmount(getKindMeta(next).amountPresets?.[1] ?? 20);
    if (!initial) {
      const defaults = defaultsFor(next);
      setTimed(defaults.timed);
      setHasTarget(defaults.hasTarget);
    }
    setExpanded(null);
    setSubmitted(false);
  };

  const toggle = (section: "time" | "target" | "repeat") => {
    if (section === "time" && !timed) setTimed(true);
    if (section === "target" && !hasTarget) setHasTarget(true);
    setExpanded(current => (current === section ? null : section));
  };

  const toggleWeekday = (day: Weekday) =>
    setWeekdays(current => ALL_WEEKDAYS.filter(item => (item === day ? !current.includes(day) : current.includes(item))));
  const skipsSelectedDay = Boolean(repeatDateKey) && weekdays.length > 0 && !weekdays.includes(getWeekday(repeatDateKey!));

  const submit = () => {
    setSubmitted(true);
    if (missing || overlap) return;
    const category =
      kind === "general" ? "Genel" : (moduleCatalog.find(entry => entry.key === meta.module)?.title ?? meta.label);
    onSubmit({
      title: finalTitle,
      category,
      ...(timed ? { start: formatClock(start), end: formatClock(end) } : {}),
      ...(link?.refId ? { link } : {}),
      ...(target ? { target } : {}),
      ...(initial?.done ? { done: true } : {}),
    }, repeatDateKey ? weekdays : []);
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
              value={formatWeekdays(weekdays)}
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
                    style={({ pressed }) => [styles.weekday, selected && styles.weekdaySelected, pressed && styles.pressed]}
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
            <TextAction
              label="Saati kaldır (gün içinde)"
              onPress={() => {
                setTimed(false);
                setExpanded(null);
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
