import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import {
  findOverlappingBlock,
  formatClock,
  formatTarget,
  isTimed,
  parseClock,
  type PlanBlock,
  type PlanLink,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { useExamPreferences } from "@/features/exams";
import { useLibrarySummary } from "@/features/library";
import { moduleCatalog } from "@/features/modules";
import { getKindMeta, kindOf, planKinds, type PlanKind } from "@/features/plan/planKinds";
import { PlanSubjectPicker } from "@/features/plan/PlanSubjectPicker";
import { planActions } from "@/features/plan/planStore";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

const MINUTES_PER_DAY = 24 * 60;
const DURATION_LIMITS = { min: 15, max: 240 };
const FALLBACK_START = 9 * 60;
const DURATION_OPTIONS = [15, 30, 45, 60, 90] as const;

export type PlanEditFormProps = {
  dateKey: string;
  initial?: PlanBlock;
  defaultStart: number | null;
  defaultDuration?: number;
  existingBlocks: readonly PlanBlock[];
  onBack?: () => void;
  onSaved: () => void;
};

function dateFromMinutes(minutes: number): Date {
  const value = new Date();
  value.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return value;
}

function getBlockDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(DURATION_LIMITS.min, end - start);
}

function clampStart(minutes: number, duration: number): number {
  return Math.max(0, Math.min(MINUTES_PER_DAY - Math.min(duration, DURATION_LIMITS.min) - 1, minutes));
}

function buildModuleTitle(kind: PlanKind, link: PlanLink): string {
  if (kind === "library") return link.label;
  if (kind === "exams") return `${link.label} çalışması`;
  if (kind === "language") return `${link.label} pratiği`;
  if (kind === "courses") return `${link.label} dersi`;
  if (kind === "islam") return link.label;
  return link.label;
}

function selectionHint(kind: PlanKind): string {
  if (kind === "library") return "Okuyacağın kitabı seç.";
  if (kind === "exams") return "Çalışacağın dersi seç.";
  if (kind === "courses") return "Dersini seç.";
  if (kind === "language") return "Pratik yapacağın dili seç.";
  if (kind === "islam") return "İbadet veya çalışmanı seç.";
  return "Spor branşını seç.";
}

/**
 * Kompakt plan oluşturma ve düzenleme formu.
 * Mükerrer önizleme kartları ve ikinci başlık kutuları olmadan sade bir akış sunar.
 */
export function PlanEditForm({
  dateKey,
  initial,
  defaultStart,
  defaultDuration = 30,
  existingBlocks,
  onBack,
  onSaved,
}: PlanEditFormProps) {
  const isEdit = Boolean(initial);
  const { enabledModules } = useMobilePreferences();
  const examPreferences = useExamPreferences();
  const userExams = examPreferences.data?.exams ?? [];
  const defaultExam =
    examPreferences.data?.active && userExams.includes(examPreferences.data.active)
      ? examPreferences.data.active
      : (userExams[0] ?? "tyt");

  const initialKind = initial ? kindOf(initial) : "general";
  const [kind, setKind] = useState<PlanKind>(initialKind);
  const [title, setTitle] = useState(() => initial?.title ?? "");
  const [link, setLink] = useState<PlanLink | null>(initial?.link ?? null);
  const [pickerOpen, setPickerOpen] = useState(!isEdit || (!initial?.link?.refId && initialKind !== "general"));

  const [timed, setTimed] = useState(() => (initial ? isTimed(initial) : defaultStart !== null));
  const [start, setStart] = useState(() => parseClock(initial?.start) ?? defaultStart ?? FALLBACK_START);
  const [duration, setDuration] = useState(() =>
    initial && isTimed(initial) ? getBlockDuration(initial) : defaultDuration
  );
  const [showIosTimePicker, setShowIosTimePicker] = useState(false);

  const [hasTarget, setHasTarget] = useState(() => Boolean(initial?.target));
  const [amount, setAmount] = useState(
    () => initial?.target?.value ?? getKindMeta(initialKind).amountPresets?.[1] ?? 20
  );
  const [submitted, setSubmitted] = useState(false);

  const meta = getKindMeta(kind);
  const library = useLibrarySummary(kind === "library");
  const availableKinds = planKinds.filter(item => {
    if (item.module && !enabledModules.has(item.module)) return false;
    if (item.kind === "exams" && initialKind !== "exams") {
      return examPreferences.isPending || userExams.length > 0;
    }
    return true;
  });

  const selectedBook = kind === "library" ? library.data?.books.find(book => book.id === link?.refId) : undefined;
  const amountMax = selectedBook ? Math.max(1, selectedBook.totalPages - selectedBook.currentPage) : 500;
  const targetValue = Math.max(1, Math.min(amount, amountMax));
  const targetObj = meta.amountUnit && hasTarget ? { unit: meta.amountUnit, value: targetValue } : undefined;

  const end = Math.min(start + duration, MINUTES_PER_DAY - 1);
  const overlap = timed ? findOverlappingBlock(existingBlocks, start, end, initial?.id) : undefined;

  const computedTitle =
    kind === "general" ? title.trim() : link?.refId ? title.trim() || buildModuleTitle(kind, link) : "";

  const missingError =
    kind === "general"
      ? title.trim()
        ? null
        : "Planına kısa bir başlık yaz."
      : link?.refId
        ? null
        : selectionHint(kind);

  const handleChangeKind = (next: PlanKind) => {
    setKind(next);
    setSubmitted(false);
    if (next === "general") {
      setLink(null);
      setPickerOpen(false);
    } else {
      setLink(next === "exams" ? { module: "exams", refId: "", label: "", examType: defaultExam } : null);
      setTitle("");
      setPickerOpen(true);
      setAmount(getKindMeta(next).amountPresets?.[1] ?? 20);
    }
  };

  const handleSelectLink = (nextLink: PlanLink | null) => {
    setLink(nextLink);
    if (nextLink?.refId) {
      setTitle(buildModuleTitle(kind, nextLink));
      setPickerOpen(false);
      setSubmitted(false);
    }
  };

  const openTimePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: dateFromMinutes(start),
        mode: "time",
        is24Hour: true,
        onValueChange: (_event, selectedDate) => {
          if (!selectedDate) return;
          const next = selectedDate.getHours() * 60 + selectedDate.getMinutes();
          setTimed(true);
          setStart(clampStart(next, duration));
        },
      });
      return;
    }
    if (Platform.OS === "ios") {
      setTimed(true);
      setShowIosTimePicker(current => !current);
    }
  };

  const handleSave = () => {
    setSubmitted(true);
    if (missingError || overlap) return;

    const category =
      kind === "general" ? "Genel" : (moduleCatalog.find(entry => entry.key === meta.module)?.title ?? meta.label);

    const draft = {
      title: computedTitle,
      category,
      ...(timed ? { start: formatClock(start), end: formatClock(end) } : {}),
      ...(link?.refId ? { link } : {}),
      ...(targetObj ? { target: targetObj } : {}),
      ...(initial?.done ? { done: true } : {}),
    };

    if (isEdit && initial) {
      void planActions.replaceBlock(dateKey, initial.id, draft);
    } else {
      void planActions.addBlock(dateKey, draft);
    }
    onSaved();
  };

  return (
    <View style={styles.container}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Plan detayına dön"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.backText}>Plan detayına dön</Text>
        </Pressable>
      ) : null}

      {/* 1. ALAN & BAŞLIK / BAĞLI ÖĞE */}
      <View style={styles.section}>
        {!isEdit || pickerOpen ? (
          <View style={styles.chipRow}>
            {availableKinds.map(item => (
              <Chip
                key={item.kind}
                icon={item.icon}
                label={item.label}
                selected={item.kind === kind}
                onPress={() => handleChangeKind(item.kind)}
              />
            ))}
          </View>
        ) : null}

        {kind === "general" ? (
          <TextInput
            accessibilityLabel="Plan başlığı"
            value={title}
            onChangeText={setTitle}
            autoFocus={!isEdit}
            placeholder="Planına kısa bir ad ver…"
            placeholderTextColor={mobileTheme.colors.textMuted}
            returnKeyType="done"
            maxLength={100}
            style={[styles.textInput, submitted && missingError ? styles.inputError : null]}
          />
        ) : link?.refId && !pickerOpen ? (
          <View style={styles.linkedRow}>
            <View style={styles.linkedIconBox}>
              <Ionicons name={meta.icon} size={16} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.linkedCopy}>
              <Text numberOfLines={1} style={styles.linkedLabel}>
                {title || link.label}
              </Text>
              <Text style={styles.linkedHint}>{meta.label}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setPickerOpen(true)}
              style={({ pressed }) => [styles.changeBtn, pressed && styles.pressed]}
            >
              <Text style={styles.changeBtnText}>Değiştir</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.pickerWrap}>
            <PlanSubjectPicker kind={kind} value={link} onChange={handleSelectLink} />
          </View>
        )}

        {/* HEDEF (Yalnızca miktar birimi olan alanlarda) */}
        {meta.amountUnit ? (
          hasTarget && targetObj ? (
            <View style={styles.targetRow}>
              <Text style={styles.targetLabel}>Hedef ({meta.amountLabel})</Text>
              <View style={styles.stepperGroup}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Hedefi azalt"
                  hitSlop={6}
                  onPress={() => setAmount(Math.max(1, targetValue - 5))}
                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="remove" size={16} color={mobileTheme.colors.text} />
                </Pressable>
                <Text style={styles.stepValue}>{formatTarget(targetObj)}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Hedefi artır"
                  hitSlop={6}
                  onPress={() => setAmount(Math.min(amountMax, targetValue + 5))}
                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="add" size={16} color={mobileTheme.colors.text} />
                </Pressable>
              </View>
              <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setHasTarget(false)}>
                <Ionicons name="close-circle-outline" size={18} color={mobileTheme.colors.textMuted} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => setHasTarget(true)}
              style={({ pressed }) => [styles.addTargetBtn, pressed && styles.pressed]}
            >
              <Ionicons name="flag-outline" size={15} color={mobileTheme.colors.primary} />
              <Text style={styles.addTargetText}>{meta.amountLabel ?? "Miktar"} hedefi ekle</Text>
            </Pressable>
          )
        ) : null}
      </View>

      {/* 2. ZAMAN VE SÜRE */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Zamanlama</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              setTimed(current => !current);
              setShowIosTimePicker(false);
            }}
          >
            <Text style={styles.toggleTimeText}>{timed ? "Gün içine al (Saatsiz)" : "Saat belirle"}</Text>
          </Pressable>
        </View>

        {timed ? (
          <>
            <View style={styles.timeControlCard}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Başlangıç saatini seç"
                onPress={openTimePicker}
                style={({ pressed }) => [styles.timeMainInfo, pressed && styles.pressed]}
              >
                <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
                <Text style={styles.timeClockText}>
                  {formatClock(start)} – {formatClock(end)}
                </Text>
              </Pressable>

              <View style={styles.stepperGroup}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="15 dakika geri al"
                  hitSlop={6}
                  onPress={() => setStart(current => clampStart(current - 15, duration))}
                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.stepDeltaText}>−15</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="15 dakika ileri al"
                  hitSlop={6}
                  onPress={() => setStart(current => clampStart(current + 15, duration))}
                  style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.stepDeltaText}>+15</Text>
                </Pressable>
              </View>
            </View>

            {Platform.OS === "ios" && showIosTimePicker ? (
              <DateTimePicker
                value={dateFromMinutes(start)}
                mode="time"
                display="spinner"
                is24Hour
                onValueChange={(_event, selectedDate) => {
                  if (!selectedDate) return;
                  const next = selectedDate.getHours() * 60 + selectedDate.getMinutes();
                  setStart(clampStart(next, duration));
                }}
              />
            ) : null}

            <View style={styles.chipRow}>
              {DURATION_OPTIONS.map(val => (
                <Chip key={val} label={`${val} dk`} selected={duration === val} onPress={() => setDuration(val)} />
              ))}
            </View>
          </>
        ) : null}
      </View>

      {submitted && missingError ? <Text style={styles.errorText}>{missingError}</Text> : null}
      {overlap ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          “{overlap.title}” ({overlap.start}–{overlap.end}) ile çakışıyor.
        </Text>
      ) : null}

      <Button label={isEdit ? "Kaydet" : "Plana ekle"} onPress={handleSave} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 14,
  },
  backBtn: {
    alignSelf: "flex-start",
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backText: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  textInput: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  inputError: {
    borderColor: mobileTheme.colors.danger,
  },
  linkedRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  linkedIconBox: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  linkedCopy: {
    flex: 1,
    gap: 1,
  },
  linkedLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  linkedHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  changeBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  changeBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  pickerWrap: {
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  targetRow: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  targetLabel: {
    flex: 1,
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  stepperGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepBtn: {
    minWidth: 34,
    minHeight: 34,
    paddingHorizontal: 8,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: {
    minWidth: 64,
    textAlign: "center",
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  stepDeltaText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  addTargetBtn: {
    alignSelf: "flex-start",
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  addTargetText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  toggleTimeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  timeControlCard: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  timeMainInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    minHeight: 36,
  },
  timeClockText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  errorText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
}));
