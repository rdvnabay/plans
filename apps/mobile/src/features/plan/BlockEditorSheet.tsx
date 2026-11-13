import { useState } from "react";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import {
  addDaysToKey,
  createEmptyDayPlan,
  findOverlappingBlock,
  formatClock,
  formatDuration,
  formatTarget,
  isTimed,
  parseClock,
  type ExamKind,
  type PlanBlock,
  type PlanLink,
} from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import {
  TopicLogForm,
  TopicPicker,
  useExamCurriculum,
  useExamPreferences,
  useExamSessions,
  type LogCarryOver,
  type TopicTarget,
} from "@/features/exams";
import { PracticeLogForm } from "@/features/language";
import { ProgressForm, useLibrarySummary } from "@/features/library";
import { moduleCatalog } from "@/features/modules";
import { getKindMeta, kindOf, planKinds, prefillFor, type PlanKind, type PlanPrefill } from "@/features/plan/planKinds";
import { PlanSubjectPicker } from "@/features/plan/PlanSubjectPicker";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { SportLogForm } from "@/features/sports";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";

export type BlockEditorTarget =
  | { mode: "create"; dateKey: string; start: number | null; duration?: number }
  | {
      mode: "edit";
      dateKey: string;
      block: PlanBlock;
      /** Kayıtla karşılanmış planlarda başlangıçta tamamlandı görünmesi için. */
      isCompleted?: boolean;
      /** Açılışta doğrudan ilerleme kaydı sekmesini göstermek için (`"log"`). */
      initialTab?: "edit" | "log";
      /** Odak sayacından gelindiyse odakta geçen dakika. */
      focusMinutes?: number;
    };

type BlockEditorSheetProps = {
  target: BlockEditorTarget | null;
  onClose: () => void;
  /** Yarına taşıma işlemi (geri al bildirimi destekli özel işleyici verilebilir). */
  onMoveToTomorrow?: (block: PlanBlock) => void;
  /** Tamamlama geri bildirimi (ses/titreşim). */
  onCompletionFeedback?: () => void;
  /** İlerleme kaydı girildiğinde bildirim göstermek için geri çağırım. */
  onLogged?: (message: string) => void;
};

const MINUTES_PER_DAY = 24 * 60;
const DURATION_LIMITS = { min: 15, max: 240 };
const FALLBACK_START = 9 * 60;
const DURATION_OPTIONS = [15, 30, 45, 60, 90] as const;
const SHIFT_OPTIONS = [
  { label: "−15 dk", minutes: -15 },
  { label: "+15 dk", minutes: 15 },
  { label: "+30 dk", minutes: 30 },
  { label: "+1 sa", minutes: 60 },
] as const;

function dateFromMinutes(minutes: number): Date {
  const value = new Date();
  value.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return value;
}

function getInitialDuration(block: Pick<PlanBlock, "start" | "end">): number {
  const start = parseClock(block.start);
  const end = parseClock(block.end);
  if (start === null || end === null) return 30;
  return Math.max(DURATION_LIMITS.min, end - start);
}

function clampStart(minutes: number, duration: number): number {
  return Math.max(0, Math.min(MINUTES_PER_DAY - Math.min(duration, DURATION_LIMITS.min) - 1, minutes));
}

function buildModuleTitle(kind: PlanKind, link: PlanLink): string {
  if (kind === "library") return `Kitap: ${link.label}`;
  if (kind === "exams") return `${link.label} çalışması`;
  if (kind === "language") return `${link.label} pratiği`;
  return link.label;
}

function selectionHint(kind: PlanKind): string {
  if (kind === "library") return "Okuyacağın kitabı seç.";
  if (kind === "exams") return "Çalışacağın dersi seç.";
  if (kind === "language") return "Pratik yapacağın dili seç.";
  return "Spor branşını seç.";
}

/**
 * Tek merkezli plan ekleme, düzenleme, tamamlama ve ilerleme kaydı çekmecesi.
 * Karta tıklandığında açılan bu tek popup üzerinden hem plan düzenlenir hem de
 * alana bağlı planlar için ikinci bir popup açılmadan aynı yerde ilerleme kaydı girilir.
 */
export function BlockEditorSheet({
  target,
  onClose,
  onMoveToTomorrow,
  onCompletionFeedback,
  onLogged,
}: BlockEditorSheetProps) {
  const plan = useDayPlan(target?.dateKey ?? null) ?? createEmptyDayPlan();
  if (!target) return <Sheet visible={false} title="" onClose={onClose} />;

  const isEdit = target.mode === "edit";
  const formKey = isEdit
    ? `edit-${target.block.id}-${target.initialTab ?? "edit"}`
    : `create-${target.dateKey}-${target.start}`;

  return (
    <Sheet visible title={isEdit ? "Plan detayı" : "Plan ekle"} onClose={onClose}>
      <UnifiedPlanEditorBody
        key={formKey}
        target={target}
        existingBlocks={plan.activities}
        onClose={onClose}
        onMoveToTomorrow={onMoveToTomorrow}
        onCompletionFeedback={onCompletionFeedback}
        onLogged={onLogged}
      />
    </Sheet>
  );
}

type EditorBodyProps = {
  target: BlockEditorTarget;
  existingBlocks: readonly PlanBlock[];
  onClose: () => void;
  onMoveToTomorrow?: (block: PlanBlock) => void;
  onCompletionFeedback?: () => void;
  onLogged?: (message: string) => void;
};

function UnifiedPlanEditorBody({
  target,
  existingBlocks,
  onClose,
  onMoveToTomorrow,
  onCompletionFeedback,
  onLogged,
}: EditorBodyProps) {
  const isEdit = target.mode === "edit";
  const initial = isEdit ? target.block : undefined;

  const [activeTab, setActiveTab] = useState<"edit" | "log">(
    target.mode === "edit" && target.initialTab === "log" && target.block.link ? "log" : "edit"
  );
  const [isDone, setIsDone] = useState<boolean>(
    target.mode === "edit" ? Boolean(target.block.done || target.isCompleted) : false
  );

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
  const [pickerOpen, setPickerOpen] = useState(!initial?.link?.refId && initialKind !== "general");

  const initialTimed = target.mode === "edit" ? isTimed(target.block) : target.start !== null;
  const [timed, setTimed] = useState(initialTimed);
  const [start, setStart] = useState(() => {
    const parsed = target.mode === "edit" ? parseClock(target.block.start) : null;
    if (parsed !== null) return parsed;
    return target.mode === "create" && target.start !== null ? target.start : FALLBACK_START;
  });
  const [duration, setDuration] = useState(() =>
    target.mode === "edit" && isTimed(target.block)
      ? getInitialDuration(target.block)
      : target.mode === "create"
        ? (target.duration ?? 30)
        : 30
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
    kind === "general" ? title.trim() : title.trim() || (link?.refId ? buildModuleTitle(kind, link) : "");

  const missingError =
    kind === "general"
      ? title.trim()
        ? null
        : "Planına kısa bir başlık yaz."
      : link?.refId
        ? null
        : selectionHint(kind);

  const linkedModule = link?.module ? moduleCatalog.find(entry => entry.key === link.module) : undefined;
  const canLogProgress = Boolean(isEdit && initial && link?.refId);

  const handleToggleDoneInline = () => {
    if (!isEdit || !initial) return;
    const nextDone = !isDone;
    setIsDone(nextDone);
    if (nextDone) onCompletionFeedback?.();
    void planActions.setDone(target.dateKey, initial.id, nextDone);
  };

  const handleLoggedSuccess = (message: string) => {
    if (!isEdit || !initial) return;
    if (!isDone) onCompletionFeedback?.();
    void planActions.setDone(target.dateKey, initial.id, true);
    onLogged?.(message);
    onClose();
  };

  const handleChangeKind = (next: PlanKind) => {
    setKind(next);
    setSubmitted(false);
    if (next === "general") {
      setLink(null);
      setPickerOpen(false);
    } else {
      const nextLink: PlanLink | null =
        next === "exams" ? { module: "exams", refId: "", label: "", examType: defaultExam } : null;
      setLink(nextLink);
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

  const shiftStart = (deltaMinutes: number) => {
    setTimed(true);
    setStart(current => clampStart(current + deltaMinutes, duration));
  };

  const snapToNow = () => {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    setTimed(true);
    setStart(clampStart(nowMinutes, duration));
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

  const handleMoveTomorrow = () => {
    if (!initial) return;
    onClose();
    if (onMoveToTomorrow) {
      onMoveToTomorrow(initial);
    } else {
      void planActions.moveBlockToDay(target.dateKey, addDaysToKey(target.dateKey, 1), initial.id);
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
      ...(isDone ? { done: true } : {}),
    };

    if (isEdit && initial) {
      void planActions.replaceBlock(target.dateKey, initial.id, draft);
    } else {
      void planActions.addBlock(target.dateKey, draft);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!isEdit || !initial) return;
    void planActions.removeBlock(target.dateKey, initial.id);
    onClose();
  };

  const logPlanPrefill: PlanPrefill | undefined =
    isEdit && initial
      ? {
          ...prefillFor({
            ...initial,
            ...(link?.refId ? { link } : {}),
            ...(targetObj ? { target: targetObj } : {}),
          }),
          minutes: target.focusMinutes ?? (timed ? duration : prefillFor(initial).minutes),
        }
      : undefined;

  return (
    <View style={styles.container}>
      {/* 1. CANLI ÖZET VE HIZLI DURUM KARTI */}
      <View style={styles.previewCard}>
        <View style={styles.previewTopRow}>
          <View style={styles.areaBadge}>
            <Ionicons name={meta.icon} size={13} color={mobileTheme.colors.primary} />
            <Text style={styles.areaBadgeText}>{meta.label}</Text>
          </View>
          {linkedModule ? (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                onClose();
                router.push(linkedModule.route);
              }}
              style={({ pressed }) => [styles.moduleJumpBtn, pressed && styles.pressed]}
            >
              <Text style={styles.moduleJumpText}>{linkedModule.title}</Text>
              <Ionicons name="open-outline" size={12} color={mobileTheme.colors.primary} />
            </Pressable>
          ) : null}
        </View>

        <Text numberOfLines={2} style={[styles.previewTitle, !computedTitle && styles.previewTitlePlaceholder]}>
          {computedTitle || "Plan başlığı"}
        </Text>

        <View style={styles.previewMetaRow}>
          <View style={styles.previewMetaItem}>
            <Ionicons
              name={timed ? "time-outline" : "sunny-outline"}
              size={14}
              color={mobileTheme.colors.textSecondary}
            />
            <Text style={styles.previewMetaText}>
              {timed ? `${formatClock(start)} – ${formatClock(end)}` : "Gün içinde"}
            </Text>
          </View>
          {timed ? (
            <View style={styles.previewMetaItem}>
              <Ionicons name="hourglass-outline" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.previewMetaText}>{formatDuration(duration)}</Text>
            </View>
          ) : null}
          {targetObj ? (
            <View style={styles.previewMetaItem}>
              <Ionicons name="flag-outline" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.previewMetaText}>{formatTarget(targetObj)}</Text>
            </View>
          ) : null}
        </View>

        {/* Düzenleme modunda: Tek dokunuşla Tamamla + Alana bağlıysa İlerleme Kaydet */}
        {isEdit && initial ? (
          <View style={styles.statusActionRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isDone ? "Tamamlandı, geri almak için dokun" : "Tamamlandı olarak işaretle"}
              onPress={handleToggleDoneInline}
              style={({ pressed }) => [
                styles.statusToggleBtn,
                isDone && styles.statusToggleBtnDone,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isDone ? "checkmark-circle" : "ellipse-outline"}
                size={18}
                color={isDone ? mobileTheme.colors.success : mobileTheme.colors.primary}
              />
              <Text style={[styles.statusToggleText, isDone && styles.statusToggleTextDone]}>
                {isDone ? "Tamamlandı" : "Tamamla"}
              </Text>
            </Pressable>

            {canLogProgress ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={activeTab === "log" ? "Plan düzenlemeye dön" : "İlerleme kaydı gir"}
                onPress={() => setActiveTab(current => (current === "log" ? "edit" : "log"))}
                style={({ pressed }) => [
                  styles.logSwitchBtn,
                  activeTab === "log" && styles.logSwitchBtnActive,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={activeTab === "log" ? "create-outline" : "stats-chart-outline"}
                  size={16}
                  color={activeTab === "log" ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
                />
                <Text style={[styles.logSwitchText, activeTab === "log" && styles.logSwitchTextActive]}>
                  {activeTab === "log" ? "Planı Düzenle" : "İlerleme Kaydet"}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      {/* İLERLEME KAYDI SEKME GÖRÜNÜMÜ (Aynı Popup İçinde) */}
      {isEdit && initial && activeTab === "log" && link?.refId && logPlanPrefill ? (
        <View style={styles.logPane}>
          <View style={styles.logPaneHeader}>
            <View style={styles.logPaneTitleGroup}>
              <Ionicons name="stats-chart" size={15} color={mobileTheme.colors.primary} />
              <Text style={styles.logPaneTitle}>İlerleme Kaydı</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setActiveTab("edit")}
              style={({ pressed }) => [styles.backToEditBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={14} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.backToEditText}>Düzenlemeye dön</Text>
            </Pressable>
          </View>
          <LinkedProgressForm link={link} plan={logPlanPrefill} onDone={handleLoggedSuccess} />
        </View>
      ) : (
        <>
          {/* 2. ALAN VE PLAN BİLGİSİ */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Alan</Text>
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
            ) : (
              <View style={styles.subjectSection}>
                {link?.refId && !pickerOpen ? (
                  <View style={styles.linkedRow}>
                    <View style={styles.linkedIconBox}>
                      <Ionicons name={meta.icon} size={16} color={mobileTheme.colors.primary} />
                    </View>
                    <View style={styles.linkedCopy}>
                      <Text numberOfLines={1} style={styles.linkedLabel}>
                        {link.label}
                      </Text>
                      <Text style={styles.linkedHint}>Seçili {meta.label.toLowerCase()}</Text>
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
                    {link?.refId ? (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setPickerOpen(false)}
                        style={styles.pickerCloseBtn}
                      >
                        <Text style={styles.pickerCloseText}>Seçimi gizle</Text>
                      </Pressable>
                    ) : null}
                  </View>
                )}

                {link?.refId ? (
                  <TextInput
                    accessibilityLabel="Plan başlığı"
                    value={title}
                    onChangeText={setTitle}
                    placeholder={buildModuleTitle(kind, link)}
                    placeholderTextColor={mobileTheme.colors.textMuted}
                    returnKeyType="done"
                    maxLength={100}
                    style={styles.textInput}
                  />
                ) : null}
              </View>
            )}

            {/* HEDEF (Yalnızca miktar birimi olan alanlar için) */}
            {meta.amountUnit ? (
              hasTarget && targetObj ? (
                <View style={styles.targetBox}>
                  <View style={styles.targetHeader}>
                    <Text style={styles.targetTitle}>Hedef ({meta.amountLabel})</Text>
                    <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setHasTarget(false)}>
                      <Text style={styles.mutedActionText}>Kaldır</Text>
                    </Pressable>
                  </View>
                  <View style={styles.stepperRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Hedefi azalt"
                      onPress={() => setAmount(Math.max(1, targetValue - 5))}
                      style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="remove" size={18} color={mobileTheme.colors.text} />
                    </Pressable>
                    <Text style={styles.stepperValue}>{formatTarget(targetObj)}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Hedefi artır"
                      onPress={() => setAmount(Math.min(amountMax, targetValue + 5))}
                      style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="add" size={18} color={mobileTheme.colors.text} />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setHasTarget(true)}
                  style={({ pressed }) => [styles.addTargetBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="flag-outline" size={15} color={mobileTheme.colors.primary} />
                  <Text style={styles.addTargetText}>{meta.amountLabel ?? "Miktar"} hedefi ekle</Text>
                </Pressable>
              )
            ) : null}
          </View>

          {/* 3. ZAMANLAMA & HIZLI KAYDIRMA */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>Zamanlama</Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => {
                  setTimed(current => !current);
                  setShowIosTimePicker(false);
                }}
              >
                <Text style={styles.toggleTimeText}>{timed ? "Saati kaldır (Gün içinde)" : "Saat belirle"}</Text>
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
                    <View style={styles.timeIconBadge}>
                      <Ionicons name="time-outline" size={18} color={mobileTheme.colors.primary} />
                    </View>
                    <View>
                      <Text style={styles.timeClockText}>{formatClock(start)}</Text>
                      <Text style={styles.timeSubText}>Bitiş {formatClock(end)}</Text>
                    </View>
                  </Pressable>

                  <View style={styles.timeNudgeGroup}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="5 dakika geri al"
                      onPress={() => shiftStart(-5)}
                      style={({ pressed }) => [styles.nudgeBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="remove" size={16} color={mobileTheme.colors.text} />
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="5 dakika ileri al"
                      onPress={() => shiftStart(5)}
                      style={({ pressed }) => [styles.nudgeBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="add" size={16} color={mobileTheme.colors.text} />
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

            {/* Hızlı Kaydırma & Tek Dokunuşlu Taşıma */}
            <View style={styles.quickRescheduleBox}>
              <View style={styles.chipRow}>
                {SHIFT_OPTIONS.map(opt => (
                  <Chip key={opt.minutes} label={opt.label} onPress={() => shiftStart(opt.minutes)} />
                ))}
              </View>

              <View style={styles.quickActionRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={snapToNow}
                  style={({ pressed }) => [styles.quickActionBtn, pressed && styles.pressed]}
                >
                  <Ionicons name="play-circle-outline" size={16} color={mobileTheme.colors.primary} />
                  <Text style={styles.quickActionText}>Şimdiye al</Text>
                </Pressable>

                {isEdit ? (
                  <>
                    <View style={styles.quickActionDivider} />
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleMoveTomorrow}
                      style={({ pressed }) => [styles.quickActionBtn, pressed && styles.pressed]}
                    >
                      <Ionicons name="arrow-forward-circle-outline" size={16} color={mobileTheme.colors.primary} />
                      <Text style={styles.quickActionText}>Yarına taşı</Text>
                    </Pressable>
                  </>
                ) : null}
              </View>
            </View>
          </View>

          {/* HATALAR & ÇAKIŞMA */}
          {submitted && missingError ? <Text style={styles.errorText}>{missingError}</Text> : null}
          {overlap ? (
            <Text style={styles.errorText} accessibilityLiveRegion="polite">
              “{overlap.title}” ({overlap.start}–{overlap.end}) ile çakışıyor.
            </Text>
          ) : null}

          {/* 4. KAYDET VE SİL AKSİYONLARI */}
          <View style={styles.footerActions}>
            <Button label={isEdit ? "Değişiklikleri kaydet" : "Plana ekle"} onPress={handleSave} />
            {isEdit ? (
              <Pressable
                accessibilityRole="button"
                onPress={handleDelete}
                style={({ pressed }) => [styles.deleteAction, pressed && styles.pressed]}
              >
                <Ionicons name="trash-outline" size={15} color={mobileTheme.colors.danger} />
                <Text style={styles.deleteActionText}>Planı sil</Text>
              </Pressable>
            ) : null}
          </View>
        </>
      )}
    </View>
  );
}

function LinkedProgressForm({
  link,
  plan,
  onDone,
}: {
  link: PlanLink;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  switch (link.module) {
    case "exams":
      return (
        <ExamProgressLog
          subjectId={link.refId}
          examType={(link.examType ?? "tyt") as ExamKind}
          plan={plan}
          onDone={onDone}
        />
      );
    case "library":
      return <ReadingProgressLog bookId={link.refId} plan={plan} onDone={onDone} />;
    case "sports":
      return (
        <SportLogForm
          template={{ branch: link.refId, durationMinutes: plan.minutes ?? 30, distanceKm: null }}
          plan={plan}
          onSaved={session => onDone(`${session.branch} kaydedildi.`)}
        />
      );
    case "language":
      return (
        <PracticeLogForm
          languageCode={link.refId}
          languageName={link.label}
          initialSkill="reading"
          plan={plan}
          onSaved={message => onDone(message)}
        />
      );
  }
}

function ExamProgressLog({
  subjectId,
  examType,
  plan,
  onDone,
}: {
  subjectId: string;
  examType: ExamKind;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  const curriculum = useExamCurriculum(examType);
  const sessions = useExamSessions();
  const [topic, setTopic] = useState<TopicTarget | null>(null);
  const [carryOver, setCarryOver] = useState<LogCarryOver | undefined>();

  if (!curriculum.data) {
    return <Text style={styles.hintText}>{curriculum.isError ? "Konular alınamadı." : "Konular yükleniyor…"}</Text>;
  }
  if (!topic) {
    return (
      <View style={styles.logSubBody}>
        <Text style={styles.logSubLabel}>Hangi konuyu çalıştın?</Text>
        <TopicPicker
          subjects={curriculum.data}
          sessions={sessions.data ?? []}
          initialSubjectId={subjectId}
          onPick={setTopic}
        />
      </View>
    );
  }
  return (
    <TopicLogForm
      key={topic.id}
      examType={examType}
      topic={topic}
      plan={plan}
      {...(carryOver ? { carryOver } : {})}
      onSaved={(session, again, next) => {
        if (!again) {
          onDone(`${session.subjectName} kaydedildi.`);
          return;
        }
        setCarryOver(next);
        setTopic(null);
      }}
    />
  );
}

function ReadingProgressLog({
  bookId,
  plan,
  onDone,
}: {
  bookId: string;
  plan: PlanPrefill;
  onDone: (message: string) => void;
}) {
  const library = useLibrarySummary();
  const book = library.data?.books.find(item => item.id === bookId);
  if (!library.data) {
    return <Text style={styles.hintText}>{library.isError ? "Kitaplar alınamadı." : "Kitaplar yükleniyor…"}</Text>;
  }
  if (!book) {
    return <Text style={styles.hintText}>Bu plandaki kitap artık kitaplığında yok.</Text>;
  }
  return <ProgressForm book={book} plan={plan} onSaved={onDone} />;
}

const styles = themedStyles(() => ({
  container: {
    gap: 16,
    paddingBottom: 6,
  },
  // Önizleme Kartı
  previewCard: {
    padding: 12,
    gap: 8,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  previewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  areaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  areaBadgeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  moduleJumpBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  moduleJumpText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  previewTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  previewTitlePlaceholder: {
    color: mobileTheme.colors.textMuted,
  },
  previewMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },
  previewMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  previewMetaText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  statusActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  statusToggleBtn: {
    flex: 1,
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  statusToggleBtnDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.success,
  },
  statusToggleText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  statusToggleTextDone: {
    color: mobileTheme.colors.success,
  },
  logSwitchBtn: {
    flex: 1,
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  logSwitchBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  logSwitchText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primaryDeep,
  },
  logSwitchTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  logPane: {
    gap: 12,
  },
  logPaneHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  logPaneTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logPaneTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  backToEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  backToEditText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  logSubBody: {
    gap: 10,
  },
  logSubLabel: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
  },
  hintText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
  },

  // Bölümler
  section: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionLabel: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  // Alan & Bağlı Öğe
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
  subjectSection: {
    gap: 10,
  },
  linkedRow: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  linkedIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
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
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  changeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  changeBtnText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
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
  pickerCloseBtn: {
    alignSelf: "flex-end",
    paddingVertical: 4,
  },
  pickerCloseText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },

  // Hedef Stepper
  targetBox: {
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  targetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  targetTitle: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.textSecondary,
  },
  mutedActionText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepperBtn: {
    width: 38,
    height: 38,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    flex: 1,
    textAlign: "center",
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  addTargetBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  addTargetText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },

  // Zamanlama
  toggleTimeText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.primary,
  },
  timeControlCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  timeMainInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  timeIconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  timeClockText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 16,
    color: mobileTheme.colors.text,
    fontVariant: ["tabular-nums"],
  },
  timeSubText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  timeNudgeGroup: {
    flexDirection: "row",
    gap: 6,
  },
  nudgeBtn: {
    width: 34,
    height: 34,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },

  // Hızlı Kaydırma & Taşıma
  quickRescheduleBox: {
    gap: 8,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  quickActionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 2,
  },
  quickActionBtn: {
    flex: 1,
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  quickActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  quickActionDivider: {
    width: 1,
    height: 18,
    backgroundColor: mobileTheme.colors.border,
  },

  // Hatalar & Alt Aksiyonlar
  errorText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.danger,
  },
  footerActions: {
    gap: 10,
    paddingTop: 2,
  },
  deleteAction: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  deleteActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.danger,
  },
  pressed: {
    opacity: 0.72,
  },
}));
