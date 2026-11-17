import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import type { BookDetailDto, CourseDto, ExamSubject } from "@personalhub/api-client";
import {
  foldTurkish,
  formatClock,
  instantOnLogicalDay,
  logicalDayKey,
  matchesFolded,
  type PlanLink,
} from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import {
  BOOK_STATUS,
  BookCover,
  useChangeBookStatus,
  useLibrarySummary,
  useRecordReading,
  useStartNewReadingCycle,
} from "@/features/library";
import {
  examTypes,
  useCreateExamSession,
  useExamCurriculum,
  useExamPreferences,
  type ExamType,
} from "@/features/exams";
import { SKILLS, useLanguageProfiles, useRecordPractice, type Skill } from "@/features/language";
import {
  branches,
  DEFAULT_SELECTED_BRANCHES,
  DISTANCE_BRANCHES,
  useRecordSportSession,
  useSportsBranchPreferences,
} from "@/features/sports";
import { useCoursesOverview } from "@/features/courses";
import { PastBookPagesCard, PastExamQuestionsCard, PastSportDistanceCard } from "@/features/plan/PastRecordExtras";
import { PlanStartTimePicker, resolveTimedSpan } from "@/features/plan/PlanStartTimePicker";
import { planActions } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type Category = "Genel" | "Dersler" | "Kitap" | "Sınav" | "Spor" | "Dil" | "İslami gelişim";

type StaticTemplate = {
  id: string;
  title: string;
  category: Category;
  duration: number;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
};

const planStepHeaders = [
  { title: "Alana odaklan", subtitle: "Zaman ayırmak istediğin alanı belirle" },
  { title: "Planını seç", subtitle: "Seçtiğin alana uygun bir hedef belirle" },
  { title: "Zamanı ayarla", subtitle: "Süre ve başlangıcı seç, plana ekle" },
] as const;

const pastStepHeaders = [
  { title: "Alana odaklan", subtitle: "Yaptığın çalışmanın alanını seç" },
  { title: "Kaydını seç", subtitle: "Tamamladığın çalışmayı belirle" },
  { title: "Zamanı ve detayı ayarla", subtitle: "Süre ve saati seç, kayda ekle" },
] as const;

const categories: readonly {
  value: Category;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "Genel", icon: "apps-outline" },
  { value: "Dersler", icon: "calendar-outline" },
  { value: "Kitap", icon: "book-outline" },
  { value: "Sınav", icon: "school-outline" },
  { value: "Spor", icon: "fitness-outline" },
  { value: "Dil", icon: "language-outline" },
  { value: "İslami gelişim", icon: "moon-outline" },
];

const generalTemplates: readonly StaticTemplate[] = [
  {
    id: "gen-focus",
    title: "Odaklı çalışma",
    category: "Genel",
    duration: 30,
    icon: "timer-outline",
    description: "30 dk derin odak",
  },
  {
    id: "gen-plan",
    title: "Günlük planlama",
    category: "Genel",
    duration: 15,
    icon: "calendar-outline",
    description: "15 dk günü organize et",
  },
  {
    id: "gen-project",
    title: "Proje çalışması",
    category: "Genel",
    duration: 45,
    icon: "laptop-outline",
    description: "45 dk kesintisiz üretim",
  },
  {
    id: "gen-reading",
    title: "Araştırma ve okuma",
    category: "Genel",
    duration: 30,
    icon: "newspaper-outline",
    description: "30 dk inceleme",
  },
];

const courseActionTypes = [
  { id: "study", label: "Ders çalış", duration: 40, icon: "book-outline" as const },
  { id: "homework", label: "Ödev yap", duration: 30, icon: "document-text-outline" as const },
  { id: "review", label: "Konu tekrarı", duration: 30, icon: "refresh-outline" as const },
  { id: "exam-prep", label: "Yazılıya hazırlık", duration: 45, icon: "school-outline" as const },
] as const;

const courseTemplates: readonly StaticTemplate[] = [
  {
    id: "course-study",
    title: "Ders çalışması",
    category: "Dersler",
    duration: 40,
    icon: "book-outline",
    description: "40 dk odaklı konu çalışması",
  },
  {
    id: "course-homework",
    title: "Ödev tamamlama",
    category: "Dersler",
    duration: 30,
    icon: "document-text-outline",
    description: "30 dk ödev ve görevler",
  },
  {
    id: "course-review",
    title: "Ders tekrarı",
    category: "Dersler",
    duration: 30,
    icon: "refresh-outline",
    description: "30 dk günün derslerini pekiştir",
  },
  {
    id: "course-exam-prep",
    title: "Yazılı sınav hazırlığı",
    category: "Dersler",
    duration: 45,
    icon: "school-outline",
    description: "45 dk sınav soru ve not tekrarı",
  },
];

const islamSectionTypes = [
  { id: "prayer", label: "Namaz", icon: "time-outline" as const },
  { id: "quran", label: "Kur’an-ı Kerîm", icon: "book-outline" as const },
  { id: "dhikr", label: "Zikir & Dua", icon: "heart-outline" as const },
] as const;

type IslamTemplateItem = {
  id: string;
  title: string;
  duration: number;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
};

const prayerTemplates: readonly IslamTemplateItem[] = [
  { id: "fajr", title: "Sabah namazı", duration: 15, icon: "moon-outline", description: "15 dk sünnet & farz" },
  {
    id: "dhuhr",
    title: "Öğle namazı",
    duration: 20,
    icon: "sunny-outline",
    description: "20 dk ilk sünnet, farz & son sünnet",
  },
  { id: "asr", title: "İkindi namazı", duration: 15, icon: "sunny-outline", description: "15 dk sünnet & farz" },
  {
    id: "maghrib",
    title: "Akşam namazı",
    duration: 15,
    icon: "partly-sunny-outline",
    description: "15 dk farz & sünnet",
  },
  {
    id: "isha",
    title: "Yatsı & Vitir namazı",
    duration: 25,
    icon: "moon-outline",
    description: "25 dk yatsı ve vitir vacip",
  },
  {
    id: "jumuah",
    title: "Cuma namazı",
    duration: 45,
    icon: "people-outline",
    description: "45 dk cuma namazı ve hutbe",
  },
  {
    id: "qada",
    title: "Kaza namazı",
    duration: 20,
    icon: "hourglass-outline",
    description: "20 dk geçmiş namaz kazası",
  },
  {
    id: "tahajjud",
    title: "Teheccüd / Nafile",
    duration: 20,
    icon: "sparkles-outline",
    description: "20 dk gece teheccüd / nafile namazı",
  },
];

const quranTemplates: readonly IslamTemplateItem[] = [
  {
    id: "quran-khatm",
    title: "Kur’an-ı Kerîm hatim okuması",
    duration: 30,
    icon: "book-outline",
    description: "30 dk günlük hatim cüzü/sayfaları",
  },
  {
    id: "quran-tafsir",
    title: "Meal ve tefsir okuma",
    duration: 20,
    icon: "reader-outline",
    description: "20 dk ayet meali ve tefekkür",
  },
  {
    id: "quran-memorize",
    title: "Sure ezberi ve tekrarı",
    duration: 20,
    icon: "bookmark-outline",
    description: "20 dk yeni ezber veya pekiştirme",
  },
  {
    id: "quran-yasin",
    title: "Yâsîn / Mülk / Nebe okuması",
    duration: 15,
    icon: "document-text-outline",
    description: "15 dk faziletli sureler tilaveti",
  },
];

const dhikrTemplates: readonly IslamTemplateItem[] = [
  {
    id: "dhikr-tasbihat",
    title: "Sabah / Akşam tesbihatı",
    duration: 15,
    icon: "heart-outline",
    description: "15 dk namaz tesbihatı & dualar",
  },
  {
    id: "dhikr-daily",
    title: "Günlük zikir ve salavat",
    duration: 15,
    icon: "repeat-outline",
    description: "15 dk 100 istiğfar, salavat ve kelime-i tevhid",
  },
  {
    id: "dhikr-jawshan",
    title: "Cevşen / Dua vakti",
    duration: 20,
    icon: "shield-checkmark-outline",
    description: "20 dk Cevşen-ül Kebir veya münacat",
  },
];

const examActionTypes = [
  { id: "questions", label: "Soru çöz", duration: 45, icon: "document-text-outline" as const },
  { id: "review", label: "Konu tekrarı", duration: 30, icon: "school-outline" as const },
  { id: "mock", label: "Deneme analizi", duration: 60, icon: "analytics-outline" as const },
] as const;

const languageActionTypes = [
  { id: "words", label: "Kelime çalış", duration: 15, icon: "text-outline" as const },
  { id: "speaking", label: "Konuşma pratiği", duration: 30, icon: "chatbubbles-outline" as const },
  { id: "grammar", label: "Dilbilgisi", duration: 30, icon: "language-outline" as const },
  { id: "listening", label: "Dinleme & Okuma", duration: 30, icon: "headset-outline" as const },
] as const;

const durationOptions: readonly (number | null)[] = [15, 30, 45, 60, null];

const INITIAL_READING_LIMIT = 8;
const INITIAL_PLANNED_LIMIT = 12;
const LOAD_MORE_STEP = 20;
const turkishCollator = new Intl.Collator("tr-TR", { sensitivity: "base" });

type IndexedQuickBook = {
  book: BookDetailDto;
  searchText: string;
};

function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

type SelectedPlanData = {
  title: string;
  category: Category;
  duration: number | null;
  link?: PlanLink;
  book?: BookDetailDto;
  examTopic?: { id: string; name: string; subjectName: string };
  languageSkill?: Skill;
};

type PlanQuickAddLabScreenProps = {
  dateKey?: string;
  initialStartMinutes?: number;
  initialDurationMinutes?: number;
  embedded?: boolean;
  onDone?: (message: string) => void;
};

export function PlanQuickAddLabScreen({
  dateKey,
  initialStartMinutes,
  initialDurationMinutes,
  embedded = false,
  onDone,
}: PlanQuickAddLabScreenProps) {
  const Wrapper = embedded ? View : Screen;
  const todayKey = logicalDayKey(new Date());
  const targetDateKey = dateKey ?? todayKey;
  const isPast = targetDateKey < todayKey;
  const isToday = targetDateKey === todayKey;
  const stepHeaders = isPast ? pastStepHeaders : planStepHeaders;

  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<Category>("Genel");

  // Seçilen plan detayı
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlanData | null>(null);

  // Özel plan oluşturma modu
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState("");

  // Süre & Zaman
  const [duration, setDuration] = useState<number | null>(30);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [customDurationText, setCustomDurationText] = useState("");
  const [startMode, setStartMode] = useState<"now" | "later">(() =>
    isToday && initialStartMinutes === undefined ? "now" : "later"
  );
  const [scheduledStart, setScheduledStart] = useState<number>(initialStartMinutes ?? (isToday ? 18 * 60 : 12 * 60));
  const effectiveStartMode: "now" | "later" = isToday ? startMode : "later";

  // Geçmiş kayıt ek alanları
  const [examCounts, setExamCounts] = useState({ correct: 0, incorrect: 0, empty: 0 });
  const [bookPages, setBookPages] = useState({ startPage: 0, endPage: 1 });
  const [sportDistanceKm, setSportDistanceKm] = useState(0);
  const [submitStatus, setSubmitStatus] = useState<Status>(null);

  const startNewReadingCycle = useStartNewReadingCycle();
  const createExamSession = useCreateExamSession();
  const recordReading = useRecordReading();
  const recordSport = useRecordSportSession();
  const recordPractice = useRecordPractice();

  const isSubmitting =
    startNewReadingCycle.isPending ||
    createExamSession.isPending ||
    recordReading.isPending ||
    recordSport.isPending ||
    recordPractice.isPending;

  const parsedCustomDuration = Number.parseInt(customDurationText, 10);
  const hasValidCustomDuration =
    customDurationText.trim().length > 0 &&
    /^\d+$/.test(customDurationText.trim()) &&
    Number.isSafeInteger(parsedCustomDuration) &&
    parsedCustomDuration > 0 &&
    parsedCustomDuration <= 1440;

  const effectiveDuration = isCustomDuration ? (hasValidCustomDuration ? parsedCustomDuration : null) : duration;

  const effectiveTitle = customMode ? customTitle.trim() : (selectedPlan?.title ?? "");
  const canSave = Boolean(effectiveTitle) && (!isCustomDuration || hasValidCustomDuration);

  const applyDurationSelection = (fallbackDuration: number | null) => {
    const nextDuration =
      initialDurationMinutes !== undefined ? Math.max(15, Math.round(initialDurationMinutes)) : fallbackDuration;
    if (nextDuration === null) {
      setIsCustomDuration(false);
      setDuration(null);
      setCustomDurationText("");
      return;
    }
    if (durationOptions.includes(nextDuration)) {
      setIsCustomDuration(false);
      setDuration(nextDuration);
      setCustomDurationText("");
      return;
    }
    setIsCustomDuration(true);
    setCustomDurationText(String(nextDuration));
  };

  // Adım Gezinme
  const selectCategory = (nextCategory: Category) => {
    setCategory(nextCategory);
    setCustomMode(false);
    setCustomTitle("");
    setSelectedPlan(null);
    setSubmitStatus(null);
    setStep(1);
  };

  const selectCustomMode = () => {
    setCustomMode(true);
    setSelectedPlan({
      title: "",
      category,
      duration: 30,
    });
    applyDurationSelection(30);
    setSubmitStatus(null);
    setStep(2);
  };

  const applySelectedPlan = (planData: SelectedPlanData) => {
    setCustomMode(false);
    setSelectedPlan(planData);
    applyDurationSelection(planData.duration);
    setExamCounts({ correct: 0, incorrect: 0, empty: 0 });
    setSportDistanceKm(0);
    if (planData.book) {
      const book = planData.book;
      const maxTotal = Math.max(1, book.totalPages);
      const start =
        book.status === BOOK_STATUS.done || book.currentPage >= maxTotal
          ? Math.max(0, maxTotal - 20)
          : book.currentPage;
      const end = Math.min(maxTotal, start + 20);
      setBookPages({ startPage: start, endPage: Math.max(start, end) });
    }
    setSubmitStatus(null);
    setStep(2);
  };

  const goBack = () => {
    setSubmitStatus(null);
    setStep(cur => Math.max(0, cur - 1));
  };

  // Plan veya Geçmiş Kaydı Kaydetme
  const savePlan = () => {
    if (!canSave || isSubmitting) return;
    setSubmitStatus(null);

    if (isPast) {
      const timedSpan = effectiveDuration === null ? null : resolveTimedSpan(scheduledStart, effectiveDuration);
      const startMinutes = timedSpan ? timedSpan.start : scheduledStart;
      const sessionDate = instantOnLogicalDay(targetDateKey, startMinutes).toISOString();
      const clockLabel = formatClock(startMinutes);

      if (category === "Spor" && selectedPlan?.link?.refId) {
        if (!effectiveDuration || effectiveDuration < 1 || effectiveDuration > 1440) {
          setSubmitStatus({ tone: "error", text: "Spor kaydı için geçerli bir süre seç." });
          return;
        }
        const branch = selectedPlan.link.refId;
        const distanceKm = DISTANCE_BRANCHES.has(branch) && sportDistanceKm > 0 ? sportDistanceKm : undefined;
        recordSport.mutate(
          {
            branch,
            durationMinutes: effectiveDuration,
            ...(distanceKm !== undefined ? { distanceKm } : {}),
            sessionDate,
          },
          {
            onSuccess: () => onDone?.(`“${effectiveTitle}” (${clockLabel}) kayda eklendi.`),
            onError: error =>
              setSubmitStatus({ tone: "error", text: getMutationError(error, "Antrenman kaydedilemedi.") }),
          }
        );
        return;
      }

      if (category === "Dil" && selectedPlan?.link?.refId) {
        if (!effectiveDuration || effectiveDuration < 1 || effectiveDuration > 1440) {
          setSubmitStatus({ tone: "error", text: "Dil kaydı için geçerli bir süre seç." });
          return;
        }
        recordPractice.mutate(
          {
            languageCode: selectedPlan.link.refId,
            skill: selectedPlan.languageSkill ?? "reading",
            minutes: effectiveDuration,
            sessionDate,
          },
          {
            onSuccess: () => onDone?.(`“${effectiveTitle}” (${clockLabel}) kayda eklendi.`),
            onError: error =>
              setSubmitStatus({ tone: "error", text: getMutationError(error, "Dil pratiği kaydedilemedi.") }),
          }
        );
        return;
      }

      if (category === "Sınav" && selectedPlan?.examTopic) {
        const totalQuestions = examCounts.correct + examCounts.incorrect + examCounts.empty;
        const mins = effectiveDuration ?? 0;
        if (mins === 0 && totalQuestions === 0) {
          setSubmitStatus({ tone: "error", text: "Süre veya en az 1 soru sayısı gir." });
          return;
        }
        const topic = selectedPlan.examTopic;
        createExamSession.mutate(
          {
            topicId: topic.id,
            topicName: topic.name,
            durationMinutes: mins,
            correctCount: examCounts.correct,
            incorrectCount: examCounts.incorrect,
            emptyCount: examCounts.empty,
            sessionDate,
          },
          {
            onSuccess: () => onDone?.(`“${topic.name}” (${clockLabel}) kayda eklendi.`),
            onError: error =>
              setSubmitStatus({ tone: "error", text: getMutationError(error, "Çalışma kaydedilemedi.") }),
          }
        );
        return;
      }

      if (category === "Kitap" && selectedPlan?.book) {
        const book = selectedPlan.book;
        const maxTotal = Math.max(1, book.totalPages);
        const startPage = Math.max(0, Math.min(bookPages.startPage, maxTotal));
        const endPage = Math.max(startPage, Math.min(bookPages.endPage, maxTotal));
        recordReading.mutate(
          {
            bookId: book.id,
            payload: {
              startPage,
              endPage,
              newCurrentPage: Math.max(book.currentPage, endPage),
              durationMinutes: effectiveDuration ?? 0,
              sessionDate,
            },
          },
          {
            onSuccess: () => onDone?.(`“${book.title}” (s. ${startPage}–${endPage}) kayda eklendi.`),
            onError: error => setSubmitStatus({ tone: "error", text: getMutationError(error, "Okuma kaydedilemedi.") }),
          }
        );
        return;
      }

      // Genel, Dersler ve İslami gelişim alanlarında sunucu seans ucu olmadığından tamamlanmış akış kaydı eklenir.
      void planActions.addBlock(targetDateKey, {
        title: effectiveTitle,
        category,
        done: true,
        ...(selectedPlan?.link ? { link: selectedPlan.link } : {}),
        ...(timedSpan ? { start: formatClock(timedSpan.start), end: formatClock(timedSpan.end) } : {}),
      });
      const pastMessage =
        timedSpan === null
          ? `“${effectiveTitle}” gün kaydına eklendi.`
          : `“${effectiveTitle}” (${formatClock(timedSpan.start)}) kayda eklendi.`;
      onDone?.(pastMessage);
      return;
    }

    const commit = (bookOverride?: BookDetailDto) => {
      const rawStart = effectiveStartMode === "now" ? getCurrentMinutes() : scheduledStart;
      const timedSpan = effectiveDuration === null ? null : resolveTimedSpan(rawStart, effectiveDuration);

      const title = bookOverride ? bookOverride.title : effectiveTitle;
      const link = bookOverride
        ? { module: "library" as const, refId: bookOverride.id, label: bookOverride.title }
        : selectedPlan?.link;

      void planActions.addBlock(targetDateKey, {
        title,
        category,
        ...(link ? { link } : {}),
        ...(timedSpan ? { start: formatClock(timedSpan.start), end: formatClock(timedSpan.end) } : {}),
      });

      const message =
        timedSpan === null
          ? `“${title}” gün içine eklendi.`
          : effectiveStartMode === "now"
            ? `“${title}” şimdi başlayacak şekilde eklendi.`
            : `“${title}” plana eklendi (${formatClock(timedSpan.start)}).`;

      if (onDone) onDone(message);
    };

    if (category === "Kitap" && selectedPlan?.book?.status === BOOK_STATUS.done) {
      startNewReadingCycle.mutate(selectedPlan.book.id, {
        onSuccess: updatedBook => {
          commit(updatedBook);
        },
        onError: error => {
          setSubmitStatus({ tone: "error", text: getMutationError(error, "Okuma turu başlatılamadı.") });
        },
      });
      return;
    }

    commit();
  };

  return (
    <Wrapper style={styles.container}>
      {/* ÜST GEZİNME VE AŞAMA ÇİZGİSİ */}
      <View style={styles.wizardHeader}>
        <View style={styles.wizardTopRow}>
          {step > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Önceki adıma dön"
              onPress={goBack}
              hitSlop={8}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            >
              <Ionicons name="arrow-back" size={17} color={mobileTheme.colors.text} />
              <Text style={styles.backBtnText}>Geri</Text>
            </Pressable>
          ) : (
            <View style={styles.backBtnPlaceholder} />
          )}

          <View style={styles.stepIndicator}>
            <Text style={styles.stepIndicatorText}>{step + 1} / 3</Text>
          </View>
        </View>

        {/* İnce modern aşama çizgisi */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((step + 1) / 3) * 100}%` }]} />
        </View>

        {/* Başlık & Kısa Alt Başlık */}
        <View style={styles.headerTitles}>
          <Text style={styles.headerTitle}>{stepHeaders[step].title}</Text>
          <Text style={styles.headerSubtitle}>{stepHeaders[step].subtitle}</Text>
        </View>
      </View>

      {/* ADIM 0: ALAN SEÇİMİ (Ferah, iç içe geçmeyen 2 sütunlu kartlar) */}
      {step === 0 && (
        <View style={styles.categoryGrid}>
          {categories.map(item => {
            const isSelected = category === item.value;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => selectCategory(item.value)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  isSelected && styles.categoryCardSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.categoryIconWrap, isSelected && styles.categoryIconWrapSelected]}>
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                  />
                </View>
                <Text numberOfLines={1} style={styles.categoryName}>
                  {item.value}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
      )}

      {/* ADIM 1: ALANA GÖRE ÖZEL SEÇENEKLER (Yalnızca aktif alanın bileşeni ve sorgusu çalışır) */}
      {step === 1 && (
        <View style={styles.stepContent}>
          {category === "Dersler" && (
            <CoursesStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} onSelectCustom={selectCustomMode} />
          )}
          {category === "Kitap" && <BookStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} />}
          {category === "Sınav" && <ExamStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} />}
          {category === "Spor" && <SportStepPanel onSelectPlan={applySelectedPlan} />}
          {category === "Dil" && <LanguageStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} />}
          {category === "Genel" && (
            <GeneralStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} onSelectCustom={selectCustomMode} />
          )}
          {category === "İslami gelişim" && (
            <IslamStepPanel isPast={isPast} onSelectPlan={applySelectedPlan} onSelectCustom={selectCustomMode} />
          )}
        </View>
      )}

      {/* ADIM 2: SÜRE, BAŞLANGIÇ & ONAY */}
      {step === 2 && (
        <View style={styles.stepContent}>
          {/* Seçilen Plan/Kayıt Kartı veya Özel Başlık Girişi */}
          {customMode ? (
            <View style={styles.customInputBlock}>
              <Text style={styles.fieldLabel}>{isPast ? "Kaydının adı" : "Planının adı"}</Text>
              <TextInput
                accessibilityLabel={isPast ? "Özel kayıt adı" : "Özel plan adı"}
                autoFocus
                value={customTitle}
                onChangeText={setCustomTitle}
                placeholder="Örn: Sunum slaytlarını tamamla…"
                placeholderTextColor={mobileTheme.colors.textMuted}
                returnKeyType="done"
                maxLength={100}
                style={styles.textInput}
              />
            </View>
          ) : (
            <View style={styles.chosenPlanCard}>
              {selectedPlan?.book ? (
                <BookCover title={selectedPlan.book.title} author={selectedPlan.book.author} size="sm" />
              ) : (
                <View style={styles.chosenPlanIcon}>
                  <Ionicons
                    name={categories.find(c => c.value === category)?.icon ?? "checkmark"}
                    size={20}
                    color={mobileTheme.colors.primary}
                  />
                </View>
              )}
              <View style={styles.chosenPlanCopy}>
                <Text numberOfLines={1} style={styles.chosenPlanTitle}>
                  {effectiveTitle}
                </Text>
                <Text style={styles.chosenPlanMeta}>{category}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={goBack} hitSlop={8}>
                <Text style={styles.changeActionText}>Değiştir</Text>
              </Pressable>
            </View>
          )}

          {/* Süre Seçimi */}
          <View style={styles.controlSection}>
            <Text style={styles.fieldLabel}>{isPast ? "Ne kadar sürdü?" : "Ne kadar zaman ayıracaksın?"}</Text>
            <View style={styles.chipsRow}>
              {(isPast && (category === "Spor" || category === "Dil")
                ? durationOptions.filter((val): val is number => val !== null)
                : durationOptions
              ).map(val => (
                <Chip
                  key={val ?? "none"}
                  label={val === null ? "Süresiz" : `${val} dk`}
                  selected={!isCustomDuration && duration === val}
                  onPress={() => {
                    setIsCustomDuration(false);
                    setDuration(val);
                  }}
                />
              ))}
              <Chip
                label="Özel"
                icon="create-outline"
                selected={isCustomDuration}
                onPress={() => setIsCustomDuration(true)}
              />
            </View>

            {isCustomDuration && (
              <View style={styles.customDurationCard}>
                <Text style={styles.customDurationLabel}>Dakika cinsinden süre</Text>
                <View style={styles.customDurationRow}>
                  <TextInput
                    accessibilityLabel="Özel süre dakika"
                    autoFocus
                    value={customDurationText}
                    onChangeText={setCustomDurationText}
                    placeholder="Örn: 90"
                    placeholderTextColor={mobileTheme.colors.textMuted}
                    keyboardType="number-pad"
                    maxLength={4}
                    style={styles.numberInput}
                  />
                  <Text style={styles.fieldHint}>dakika</Text>
                </View>
                {customDurationText.trim().length > 0 && !hasValidCustomDuration ? (
                  <Text style={styles.statusError}>1–1440 dakika arasında bir değer gir.</Text>
                ) : null}
              </View>
            )}
          </View>

          {/* Geçmiş Kayda Özel Alan Detayları */}
          {isPast && category === "Sınav" && selectedPlan?.examTopic ? (
            <PastExamQuestionsCard counts={examCounts} onChange={setExamCounts} />
          ) : null}

          {isPast && category === "Kitap" && selectedPlan?.book ? (
            <PastBookPagesCard
              book={selectedPlan.book}
              startPage={bookPages.startPage}
              endPage={bookPages.endPage}
              onChangeStart={startPage => setBookPages(prev => ({ ...prev, startPage }))}
              onChangeEnd={endPage => setBookPages(prev => ({ ...prev, endPage }))}
            />
          ) : null}

          {isPast &&
          category === "Spor" &&
          selectedPlan?.link?.refId &&
          DISTANCE_BRANCHES.has(selectedPlan.link.refId) ? (
            <PastSportDistanceCard distanceKm={sportDistanceKm} onChange={setSportDistanceKm} />
          ) : null}

          {/* Başlangıç / Kayıt Saati Seçimi */}
          {effectiveDuration !== null || (isPast && category === "Kitap") ? (
            <View style={styles.controlSection}>
              <Text style={styles.fieldLabel}>{isPast ? "Saat kaçta yaptın?" : "Ne zaman başlayacaksın?"}</Text>
              {isToday ? (
                <View style={styles.chipsRow}>
                  <Chip
                    label="Şimdi başlat"
                    icon="play-outline"
                    selected={effectiveStartMode === "now"}
                    onPress={() => setStartMode("now")}
                  />
                  <Chip
                    label="Daha sonra"
                    icon="time-outline"
                    selected={effectiveStartMode === "later"}
                    onPress={() => setStartMode("later")}
                  />
                </View>
              ) : null}

              {(!isToday || effectiveStartMode === "later") && (
                <PlanStartTimePicker
                  value={scheduledStart}
                  durationMinutes={effectiveDuration ?? 15}
                  onChange={setScheduledStart}
                />
              )}
            </View>
          ) : (
            <View style={styles.untimedHintRow}>
              <Ionicons name="sunny-outline" size={16} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.untimedHintText}>
                {isPast
                  ? "Süresiz kayıtlar gün içine saatsiz olarak eklenir; saat seçmek için bir süre belirle."
                  : "Süresiz planlar gün içinde saatsiz olarak eklenir; saat seçmek için bir süre belirle."}
              </Text>
            </View>
          )}

          {/* Canlı Özet, Hata ve Kaydet Butonu */}
          <View style={styles.footerActionBlock}>
            <View style={styles.summaryBadge}>
              <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.primary} />
              <Text numberOfLines={1} style={styles.summaryBadgeText}>
                {effectiveTitle || (isPast ? "Kayıt başlığı" : "Plan başlığı")} ·{" "}
                {effectiveDuration !== null
                  ? `${
                      effectiveStartMode === "now"
                        ? "Şimdi"
                        : formatClock(resolveTimedSpan(scheduledStart, effectiveDuration).start)
                    } · ${effectiveDuration} dk`
                  : isPast && category === "Kitap"
                    ? `${formatClock(scheduledStart)} · s. ${bookPages.startPage}–${bookPages.endPage}`
                    : "Gün içinde · Süresiz"}
              </Text>
            </View>

            <StatusMessage status={submitStatus} />

            <Button
              label={
                isPast
                  ? "Kayda ekle"
                  : effectiveDuration !== null && effectiveStartMode === "now"
                    ? "Şimdi başlat"
                    : "Plana ekle"
              }
              onPress={savePlan}
              disabled={!canSave || isSubmitting}
              loading={isSubmitting}
            />
          </View>
        </View>
      )}
    </Wrapper>
  );
}

type StepPanelProps = {
  isPast?: boolean;
  onSelectPlan: (planData: SelectedPlanData) => void;
};

type CustomCapableStepPanelProps = StepPanelProps & {
  onSelectCustom: () => void;
};

function CoursesStepPanel({ isPast = false, onSelectPlan, onSelectCustom }: CustomCapableStepPanelProps) {
  const coursesOverview = useCoursesOverview();
  const userCourses = coursesOverview.data?.courses ?? [];
  const [selectedCourseAction, setSelectedCourseAction] = useState<string>("study");

  const handleSelectCourse = (course: CourseDto) => {
    const action = courseActionTypes.find(item => item.id === selectedCourseAction) ?? courseActionTypes[0];
    const title = `${course.name} · ${action.label}`;
    const defaultDuration = coursesOverview.data?.settings?.lessonDurationMinutes ?? action.duration;
    onSelectPlan({
      title,
      category: "Dersler",
      duration: defaultDuration,
      link: { module: "courses", refId: course.id, label: course.name },
    });
  };

  const handleSelectTemplate = (template: StaticTemplate) => {
    onSelectPlan({
      title: template.title,
      category: "Dersler",
      duration: template.duration,
      link: { module: "courses", refId: template.id, label: template.title },
    });
  };

  return (
    <View style={styles.panelBlock}>
      <View style={styles.chipsRow}>
        {courseActionTypes.map(action => (
          <Chip
            key={action.id}
            icon={action.icon}
            label={action.label}
            selected={selectedCourseAction === action.id}
            onPress={() => setSelectedCourseAction(action.id)}
          />
        ))}
      </View>

      <Text style={styles.listSectionTitle}>Ders seçimi</Text>
      {coursesOverview.isPending ? (
        <Text style={styles.statusHint}>Dersler yükleniyor…</Text>
      ) : coursesOverview.isError ? (
        <Text style={styles.statusError}>Dersler alınamadı. Bağlantını kontrol et.</Text>
      ) : userCourses.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="calendar-outline" size={22} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Henüz ders eklenmemiş</Text>
          <Text style={styles.emptyDesc}>
            Aşağıdaki hazır şablonlardan birini seçebilir veya kendi planını yazabilirsin.
          </Text>
        </View>
      ) : (
        <View style={styles.optionList}>
          {userCourses.map(course => (
            <Pressable
              key={course.id}
              accessibilityRole="button"
              onPress={() => handleSelectCourse(course)}
              style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
            >
              <View style={styles.selectionRowIcon}>
                <Ionicons name="calendar-outline" size={17} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.selectionRowInfo}>
                <Text style={styles.selectionRowTitle}>{course.name}</Text>
                {(course.teacher || course.room) && (
                  <Text numberOfLines={1} style={styles.selectionRowDesc}>
                    {[course.teacher, course.room].filter(Boolean).join(" · ")}
                  </Text>
                )}
              </View>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}

      {userCourses.length === 0 && (
        <View style={styles.optionList}>
          {courseTemplates.map(template => (
            <Pressable
              key={template.id}
              accessibilityRole="button"
              onPress={() => handleSelectTemplate(template)}
              style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
            >
              <View style={styles.selectionRowIcon}>
                <Ionicons name={template.icon} size={18} color={mobileTheme.colors.primary} />
              </View>
              <View style={styles.selectionRowInfo}>
                <Text style={styles.selectionRowTitle}>{template.title}</Text>
                <Text style={styles.selectionRowDesc}>{template.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        onPress={onSelectCustom}
        style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
      >
        <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.customModeBtnText}>{isPast ? "Kendi ders kaydımı yaz" : "Kendi ders planımı yaz"}</Text>
        <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
      </Pressable>
    </View>
  );
}

function BookStepPanel({ isPast = false, onSelectPlan }: StepPanelProps) {
  const library = useLibrarySummary();
  const changeBookStatus = useChangeBookStatus();
  const [bookSearch, setBookSearch] = useState("");
  const [visibleReadingLimit, setVisibleReadingLimit] = useState(INITIAL_READING_LIMIT);
  const [visiblePlannedLimit, setVisiblePlannedLimit] = useState(INITIAL_PLANNED_LIMIT);
  const [visibleDoneLimit, setVisibleDoneLimit] = useState(INITIAL_READING_LIMIT);

  const allBooks = library.data?.books ?? [];

  const { indexedReading, indexedPlanned, indexedDone } = useMemo(() => {
    const sourceBooks = library.data?.books ?? [];
    const reading: IndexedQuickBook[] = [];
    const planned: IndexedQuickBook[] = [];
    const done: IndexedQuickBook[] = [];

    for (const book of sourceBooks) {
      const searchText = foldTurkish([book.title, book.author].filter(Boolean).join(" "));
      if (book.status === BOOK_STATUS.reading) {
        reading.push({ book, searchText });
      } else if (book.status === BOOK_STATUS.planned) {
        planned.push({ book, searchText });
      } else if (isPast && book.status === BOOK_STATUS.done) {
        done.push({ book, searchText });
      }
    }

    reading.sort((first, second) => (second.book.lastReadAt ?? "").localeCompare(first.book.lastReadAt ?? ""));
    planned.sort((first, second) => turkishCollator.compare(first.book.title, second.book.title));
    done.sort((first, second) => (second.book.lastReadAt ?? "").localeCompare(first.book.lastReadAt ?? ""));

    return { indexedReading: reading, indexedPlanned: planned, indexedDone: done };
  }, [library.data?.books, isPast]);

  const foldedQuery = useMemo(() => foldTurkish(bookSearch.trim()), [bookSearch]);

  const filteredReading = useMemo(
    () => (foldedQuery ? indexedReading.filter(item => matchesFolded(item.searchText, foldedQuery)) : indexedReading),
    [indexedReading, foldedQuery]
  );

  const filteredPlanned = useMemo(
    () => (foldedQuery ? indexedPlanned.filter(item => matchesFolded(item.searchText, foldedQuery)) : indexedPlanned),
    [indexedPlanned, foldedQuery]
  );

  const filteredDone = useMemo(
    () => (foldedQuery ? indexedDone.filter(item => matchesFolded(item.searchText, foldedQuery)) : indexedDone),
    [indexedDone, foldedQuery]
  );

  const displayedReading = useMemo(
    () => filteredReading.slice(0, visibleReadingLimit),
    [filteredReading, visibleReadingLimit]
  );
  const displayedPlanned = useMemo(
    () => filteredPlanned.slice(0, visiblePlannedLimit),
    [filteredPlanned, visiblePlannedLimit]
  );
  const displayedDone = useMemo(() => filteredDone.slice(0, visibleDoneLimit), [filteredDone, visibleDoneLimit]);

  const remainingReadingCount = Math.max(0, filteredReading.length - displayedReading.length);
  const remainingPlannedCount = Math.max(0, filteredPlanned.length - displayedPlanned.length);
  const remainingDoneCount = Math.max(0, filteredDone.length - displayedDone.length);

  const handleChangeSearch = (nextSearch: string) => {
    setBookSearch(nextSearch);
    setVisibleReadingLimit(INITIAL_READING_LIMIT);
    setVisiblePlannedLimit(INITIAL_PLANNED_LIMIT);
    setVisibleDoneLimit(INITIAL_READING_LIMIT);
  };

  const handleSelectBook = (book: BookDetailDto) => {
    const planData: SelectedPlanData = {
      title: book.title,
      category: "Kitap",
      duration: 30,
      link: { module: "library", refId: book.id, label: book.title },
      book,
    };

    if (!isPast && book.status === BOOK_STATUS.paused) {
      changeBookStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        {
          onSuccess: response => {
            onSelectPlan({ ...planData, book: response.data });
          },
        }
      );
      return;
    }
    onSelectPlan(planData);
  };

  return (
    <View style={styles.panelBlock}>
      {allBooks.length > 3 && (
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
          <TextInput
            accessibilityLabel="Kitap veya yazar ara"
            placeholder="Kitap veya yazar ara…"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={bookSearch}
            onChangeText={handleChangeSearch}
            autoCorrect={false}
            style={styles.searchInput}
          />
          {bookSearch ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
              onPress={() => handleChangeSearch("")}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      )}

      {library.isPending ? (
        <Text style={styles.statusHint}>Kitaplığın yükleniyor…</Text>
      ) : library.isError ? (
        <Text style={styles.statusError}>Kitaplar yüklenemedi. Bağlantını kontrol et.</Text>
      ) : allBooks.length === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="book-outline" size={22} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Kitaplığında kitap bulunmuyor</Text>
          <Text style={styles.emptyDesc}>Önce Kitaplar alanından kitap ekleyebilirsin.</Text>
        </View>
      ) : filteredReading.length === 0 && filteredPlanned.length === 0 && filteredDone.length === 0 ? (
        bookSearch.trim().length > 0 ? (
          <Text style={styles.statusHint}>“{bookSearch.trim()}” için okunacak kitap bulunamadı.</Text>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons name="book-outline" size={22} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyTitle}>Okunacak kitap bulunmuyor</Text>
            <Text style={styles.emptyDesc}>Kitaplar alanından yeni bir kitap ekleyebilirsin.</Text>
          </View>
        )
      ) : (
        <View style={styles.optionList}>
          {displayedReading.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.listSectionTitle}>Okumaya devam ettiklerin</Text>
              {displayedReading.map(({ book }) => (
                <Pressable
                  key={book.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectBook(book)}
                  style={({ pressed }) => [styles.bookRow, pressed && styles.pressed]}
                >
                  <BookCover title={book.title} author={book.author} size="sm" />
                  <View style={styles.bookRowInfo}>
                    <Text numberOfLines={1} style={styles.bookRowTitle}>
                      {book.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.bookRowMeta}>
                      {book.author || "Yazar belirtilmemiş"} · {book.currentPage}/{book.totalPages} sayfa
                    </Text>
                  </View>
                  <Text style={styles.bookRowAction}>Seç</Text>
                </Pressable>
              ))}
              {remainingReadingCount > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Okumaya devam ettiklerinden daha fazla göster, ${remainingReadingCount} kitap daha`}
                  onPress={() => setVisibleReadingLimit(current => current + LOAD_MORE_STEP)}
                  style={({ pressed }) => [styles.loadMoreBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.loadMoreBtnText}>Daha fazla göster ({remainingReadingCount} kitap daha)</Text>
                  <Ionicons name="chevron-down" size={16} color={mobileTheme.colors.primary} />
                </Pressable>
              )}
            </View>
          )}

          {displayedPlanned.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.listSectionTitle}>Sırada bekleyenler</Text>
              {displayedPlanned.map(({ book }) => (
                <Pressable
                  key={book.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectBook(book)}
                  style={({ pressed }) => [styles.bookRow, pressed && styles.pressed]}
                >
                  <BookCover title={book.title} author={book.author} size="sm" />
                  <View style={styles.bookRowInfo}>
                    <Text numberOfLines={1} style={styles.bookRowTitle}>
                      {book.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.bookRowMeta}>
                      {book.author || "Yazar belirtilmemiş"} · {book.totalPages} sayfa
                    </Text>
                  </View>
                  <Text style={styles.bookRowAction}>Başla</Text>
                </Pressable>
              ))}
              {remainingPlannedCount > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Sırada bekleyenlerden daha fazla göster, ${remainingPlannedCount} kitap daha`}
                  onPress={() => setVisiblePlannedLimit(current => current + LOAD_MORE_STEP)}
                  style={({ pressed }) => [styles.loadMoreBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.loadMoreBtnText}>Daha fazla göster ({remainingPlannedCount} kitap daha)</Text>
                  <Ionicons name="chevron-down" size={16} color={mobileTheme.colors.primary} />
                </Pressable>
              )}
            </View>
          )}

          {displayedDone.length > 0 && (
            <View style={styles.listSection}>
              <Text style={styles.listSectionTitle}>Bitirdiklerin</Text>
              {displayedDone.map(({ book }) => (
                <Pressable
                  key={book.id}
                  accessibilityRole="button"
                  onPress={() => handleSelectBook(book)}
                  style={({ pressed }) => [styles.bookRow, pressed && styles.pressed]}
                >
                  <BookCover title={book.title} author={book.author} size="sm" />
                  <View style={styles.bookRowInfo}>
                    <Text numberOfLines={1} style={styles.bookRowTitle}>
                      {book.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.bookRowMeta}>
                      {book.author || "Yazar belirtilmemiş"} · {book.totalPages} sayfa
                    </Text>
                  </View>
                  <Text style={styles.bookRowAction}>Seç</Text>
                </Pressable>
              ))}
              {remainingDoneCount > 0 && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Bitirdiklerinden daha fazla göster, ${remainingDoneCount} kitap daha`}
                  onPress={() => setVisibleDoneLimit(current => current + LOAD_MORE_STEP)}
                  style={({ pressed }) => [styles.loadMoreBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.loadMoreBtnText}>Daha fazla göster ({remainingDoneCount} kitap daha)</Text>
                  <Ionicons name="chevron-down" size={16} color={mobileTheme.colors.primary} />
                </Pressable>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function ExamStepPanel({ isPast = false, onSelectPlan }: StepPanelProps) {
  const examPrefs = useExamPreferences();
  const userExams = examPrefs.data?.exams ?? [];
  const defaultExam =
    examPrefs.data?.active && userExams.includes(examPrefs.data.active)
      ? examPrefs.data.active
      : (userExams[0] ?? "tyt");
  const [pickedExamType, setPickedExamType] = useState<ExamType | null>(null);
  const selectedExamType = pickedExamType && userExams.includes(pickedExamType) ? pickedExamType : defaultExam;
  const examCurriculum = useExamCurriculum(selectedExamType);
  const [selectedExamAction, setSelectedExamAction] = useState<string>("questions");
  const [selectedSubject, setSelectedSubject] = useState<ExamSubject | null>(null);
  const [topicSearch, setTopicSearch] = useState("");

  const activeSubject =
    isPast && selectedSubject
      ? ((examCurriculum.data ?? []).find(item => item.id === selectedSubject.id) ?? null)
      : null;

  const handleSelectSubject = (subject: ExamSubject) => {
    const action = examActionTypes.find(item => item.id === selectedExamAction) ?? examActionTypes[0];
    const examLabel = examTypes.find(item => item.value === selectedExamType)?.label ?? selectedExamType.toUpperCase();
    if (isPast) {
      setSelectedSubject(subject);
      setTopicSearch("");
      return;
    }
    const title = `${examLabel} ${subject.name} · ${action.label}`;
    onSelectPlan({
      title,
      category: "Sınav",
      duration: action.duration,
      link: { module: "exams", refId: subject.id, label: title, examType: selectedExamType },
    });
  };

  const handleSelectTopic = (subject: ExamSubject, topicId: string, topicName: string) => {
    const action = examActionTypes.find(item => item.id === selectedExamAction) ?? examActionTypes[0];
    const examLabel = examTypes.find(item => item.value === selectedExamType)?.label ?? selectedExamType.toUpperCase();
    onSelectPlan({
      title: `${examLabel} ${subject.name} · ${topicName}`,
      category: "Sınav",
      duration: action.duration,
      link: { module: "exams", refId: subject.id, label: subject.name, examType: selectedExamType },
      examTopic: { id: topicId, name: topicName, subjectName: subject.name },
    });
  };

  if (activeSubject) {
    const folded = foldTurkish(topicSearch.trim());
    const visibleTopics = folded
      ? activeSubject.topics.filter(topic => matchesFolded(foldTurkish(topic.name), folded))
      : activeSubject.topics;

    return (
      <View style={styles.panelBlock}>
        <View style={styles.topicHeaderRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ders seçimine dön"
            onPress={() => {
              setSelectedSubject(null);
              setTopicSearch("");
            }}
            hitSlop={8}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.changeActionText}>{activeSubject.name}</Text>
          </Pressable>
          <Text style={styles.listSectionTitle}>Konu seçimi</Text>
        </View>

        {activeSubject.topics.length > 8 && (
          <View style={styles.searchInputWrap}>
            <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
            <TextInput
              accessibilityLabel="Konu ara"
              placeholder="Konu ara…"
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={topicSearch}
              onChangeText={setTopicSearch}
              autoCorrect={false}
              style={styles.searchInput}
            />
          </View>
        )}

        {visibleTopics.length === 0 ? (
          <Text style={styles.statusHint}>Bu derste eşleşen konu bulunamadı.</Text>
        ) : (
          <View style={styles.optionList}>
            {visibleTopics.map(topic => (
              <Pressable
                key={topic.id}
                accessibilityRole="button"
                onPress={() => handleSelectTopic(activeSubject, topic.id, topic.name)}
                style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
              >
                <View style={styles.selectionRowIcon}>
                  <Ionicons name="bookmark-outline" size={17} color={mobileTheme.colors.primary} />
                </View>
                <Text style={styles.selectionRowTitle}>{topic.name}</Text>
                <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.panelBlock}>
      {userExams.length > 1 && (
        <View style={styles.chipsRow}>
          {userExams.map(examKey => {
            const isSelected = selectedExamType === examKey;
            const label = examTypes.find(item => item.value === examKey)?.label ?? examKey.toUpperCase();
            return (
              <Chip
                key={examKey}
                label={label}
                selected={isSelected}
                onPress={() => {
                  setPickedExamType(examKey as ExamType);
                  setSelectedSubject(null);
                }}
              />
            );
          })}
        </View>
      )}

      {/* Aksiyon tipi: Soru çöz, Tekrar, Deneme */}
      <View style={styles.chipsRow}>
        {examActionTypes.map(action => (
          <Chip
            key={action.id}
            icon={action.icon}
            label={action.label}
            selected={selectedExamAction === action.id}
            onPress={() => setSelectedExamAction(action.id)}
          />
        ))}
      </View>

      {/* Müfredat Dersleri */}
      <Text style={styles.listSectionTitle}>Ders seçimi</Text>
      {examCurriculum.isPending ? (
        <Text style={styles.statusHint}>Dersler yükleniyor…</Text>
      ) : (
        <View style={styles.optionList}>
          {(examCurriculum.data ?? []).map(subject => (
            <Pressable
              key={subject.id}
              accessibilityRole="button"
              onPress={() => handleSelectSubject(subject)}
              style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
            >
              <View style={styles.selectionRowIcon}>
                <Ionicons name="book-outline" size={17} color={mobileTheme.colors.primary} />
              </View>
              <Text style={styles.selectionRowTitle}>{subject.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function SportStepPanel({ onSelectPlan }: StepPanelProps) {
  const branchPref = useSportsBranchPreferences();
  const userSelectedBranches = branchPref.data ?? DEFAULT_SELECTED_BRANCHES;
  const activeBranches = branches.filter(branch => userSelectedBranches.includes(branch.name));

  const handleSelectBranch = (branchName: string) => {
    const title = branchName === "Yürüyüş" || branchName === "Koşu" ? branchName : `${branchName} antrenmanı`;
    const defaultDuration = branchName === "Fitness" ? 45 : 30;
    onSelectPlan({
      title,
      category: "Spor",
      duration: defaultDuration,
      link: { module: "sports", refId: branchName, label: branchName },
    });
  };

  return (
    <View style={styles.panelBlock}>
      <Text style={styles.listSectionTitle}>Branş seçimi</Text>
      <View style={styles.optionList}>
        {activeBranches.map(branch => (
          <Pressable
            key={branch.name}
            accessibilityRole="button"
            onPress={() => handleSelectBranch(branch.name)}
            style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
          >
            <View style={styles.selectionRowIcon}>
              <Ionicons name={branch.icon} size={18} color={mobileTheme.colors.primary} />
            </View>
            <Text style={styles.selectionRowTitle}>{branch.name}</Text>
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function LanguageStepPanel({ isPast = false, onSelectPlan }: StepPanelProps) {
  const languageProfiles = useLanguageProfiles();
  const [selectedLanguageAction, setSelectedLanguageAction] = useState<string>("words");
  const [selectedPastSkill, setSelectedPastSkill] = useState<Skill>("reading");

  const handleSelectLanguage = (languageName: string, languageCode: string) => {
    if (isPast) {
      const skillMeta = SKILLS.find(item => item.key === selectedPastSkill) ?? SKILLS[0];
      onSelectPlan({
        title: `${languageName} · ${skillMeta.label}`,
        category: "Dil",
        duration: 30,
        link: { module: "language", refId: languageCode, label: languageName },
        languageSkill: skillMeta.key,
      });
      return;
    }
    const action = languageActionTypes.find(item => item.id === selectedLanguageAction) ?? languageActionTypes[0];
    const title = `${languageName} · ${action.label}`;
    onSelectPlan({
      title,
      category: "Dil",
      duration: action.duration,
      link: { module: "language", refId: languageCode, label: languageName },
    });
  };

  return (
    <View style={styles.panelBlock}>
      <View style={styles.chipsRow}>
        {isPast
          ? SKILLS.map(skill => (
              <Chip
                key={skill.key}
                icon={skill.icon}
                label={skill.label}
                selected={selectedPastSkill === skill.key}
                onPress={() => setSelectedPastSkill(skill.key)}
              />
            ))
          : languageActionTypes.map(action => (
              <Chip
                key={action.id}
                icon={action.icon}
                label={action.label}
                selected={selectedLanguageAction === action.id}
                onPress={() => setSelectedLanguageAction(action.id)}
              />
            ))}
      </View>

      <Text style={styles.listSectionTitle}>Çalıştığın diller</Text>
      {languageProfiles.isPending ? (
        <Text style={styles.statusHint}>Diller yükleniyor…</Text>
      ) : (languageProfiles.data?.length ?? 0) === 0 ? (
        <View style={styles.emptyCard}>
          <Ionicons name="language-outline" size={22} color={mobileTheme.colors.textMuted} />
          <Text style={styles.emptyTitle}>Henüz eklenmiş bir dil yok</Text>
          <Text style={styles.emptyDesc}>Dil öğrenme alanından dil ekleyebilirsin.</Text>
        </View>
      ) : (
        <View style={styles.optionList}>
          {(languageProfiles.data ?? []).map(profile => (
            <Pressable
              key={profile.id}
              accessibilityRole="button"
              onPress={() => handleSelectLanguage(profile.languageName, profile.languageCode)}
              style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
            >
              <View style={styles.selectionRowIcon}>
                <Text style={styles.flagIcon}>{profile.flag || "🌐"}</Text>
              </View>
              <Text style={styles.selectionRowTitle}>{profile.languageName}</Text>
              <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function GeneralStepPanel({ isPast = false, onSelectPlan, onSelectCustom }: CustomCapableStepPanelProps) {
  const handleSelectTemplate = (template: StaticTemplate) => {
    onSelectPlan({
      title: template.title,
      category: "Genel",
      duration: template.duration,
    });
  };

  return (
    <View style={styles.panelBlock}>
      <View style={styles.optionList}>
        {generalTemplates.map(template => (
          <Pressable
            key={template.id}
            accessibilityRole="button"
            onPress={() => handleSelectTemplate(template)}
            style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
          >
            <View style={styles.selectionRowIcon}>
              <Ionicons name={template.icon} size={18} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.selectionRowInfo}>
              <Text style={styles.selectionRowTitle}>{template.title}</Text>
              <Text style={styles.selectionRowDesc}>{template.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onSelectCustom}
        style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
      >
        <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.customModeBtnText}>{isPast ? "Kendi kaydımı yaz" : "Kendi planımı yaz"}</Text>
        <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
      </Pressable>
    </View>
  );
}

function IslamStepPanel({ isPast = false, onSelectPlan, onSelectCustom }: CustomCapableStepPanelProps) {
  const [selectedIslamSection, setSelectedIslamSection] = useState<"prayer" | "quran" | "dhikr">("prayer");

  const handleSelectItem = (template: IslamTemplateItem) => {
    onSelectPlan({
      title: template.title,
      category: "İslami gelişim",
      duration: template.duration,
      link: { module: "islam", refId: template.id, label: template.title },
    });
  };

  const activeTemplates =
    selectedIslamSection === "prayer"
      ? prayerTemplates
      : selectedIslamSection === "quran"
        ? quranTemplates
        : dhikrTemplates;

  return (
    <View style={styles.panelBlock}>
      <View style={styles.chipsRow}>
        {islamSectionTypes.map(section => (
          <Chip
            key={section.id}
            icon={section.icon}
            label={section.label}
            selected={selectedIslamSection === section.id}
            onPress={() => setSelectedIslamSection(section.id)}
          />
        ))}
      </View>

      <View style={styles.optionList}>
        {activeTemplates.map(template => (
          <Pressable
            key={template.id}
            accessibilityRole="button"
            onPress={() => handleSelectItem(template)}
            style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
          >
            <View style={styles.selectionRowIcon}>
              <Ionicons name={template.icon} size={18} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.selectionRowInfo}>
              <Text style={styles.selectionRowTitle}>{template.title}</Text>
              <Text style={styles.selectionRowDesc}>{template.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onSelectCustom}
        style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
      >
        <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
        <Text style={styles.customModeBtnText}>
          {isPast ? "Kendi ibadet / çalışma kaydımı yaz" : "Kendi ibadet / çalışma planımı yaz"}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = themedStyles(() => ({
  container: {
    gap: 12,
    paddingTop: 2,
    paddingBottom: 6,
  },
  // Üst Gezinme & Başlık
  wizardHeader: {
    gap: 6,
  },
  wizardTopRow: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  backBtnPlaceholder: {
    width: 40,
  },
  backBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  stepIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stepIndicatorText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  progressTrack: {
    height: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
  },
  headerTitles: {
    gap: 2,
    paddingTop: 2,
  },
  headerTitle: {
    ...mobileTheme.type.heading,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },

  // Adım 0: Alan Kartları Izgarası (2 sütunlu kompakt ızgara)
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryCard: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 48,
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
  categoryCardSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  categoryIconWrap: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.xs,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  categoryIconWrapSelected: {
    backgroundColor: mobileTheme.colors.surface,
  },
  categoryName: {
    flex: 1,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },

  // Adım Gövdesi
  stepContent: {
    gap: 10,
  },
  panelBlock: {
    gap: 10,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  listSection: {
    gap: 8,
  },
  listSectionTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  topicHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  optionList: {
    gap: 8,
  },

  // Satır Seçenekleri (Sınav dersi, Branş, Dil, Şablon)
  selectionRow: {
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
  selectionRowIcon: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.xs,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  flagIcon: {
    ...mobileTheme.type.heading,
  },
  selectionRowInfo: {
    flex: 1,
    gap: 1,
  },
  selectionRowTitle: {
    flex: 1,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  selectionRowDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },

  // Kitap Satırı
  bookRow: {
    minHeight: 52,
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
  bookRowInfo: {
    flex: 1,
    gap: 2,
  },
  bookRowTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  bookRowMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  bookRowAction: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    paddingHorizontal: 4,
  },
  loadMoreBtn: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  loadMoreBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },

  // Arama Kutusu
  searchInputWrap: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  searchInput: {
    flex: 1,
    minHeight: 38,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
  },

  // Özel Plan Butonu
  customModeBtn: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  customModeBtnText: {
    flex: 1,
    ...mobileTheme.type.label,
    color: mobileTheme.colors.primary,
  },

  // Adım 2: Seçilen Plan Kartı
  chosenPlanCard: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  chosenPlanIcon: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
  },
  chosenPlanCopy: {
    flex: 1,
    gap: 2,
  },
  chosenPlanTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  chosenPlanMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  changeActionText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },

  // Kontrol Grupları
  controlSection: {
    gap: 8,
  },
  fieldLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  fieldHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  statusHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  statusError: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.danger,
  },
  customInputBlock: {
    gap: 6,
  },
  textInput: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  customDurationCard: {
    gap: 6,
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  customDurationLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  customDurationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  numberInput: {
    width: 72,
    minHeight: 40,
    paddingHorizontal: 8,
    paddingVertical: 4,
    textAlign: "center",
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.label,
  },

  // Boş Durum
  emptyCard: {
    alignItems: "center",
    gap: 6,
    padding: 18,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  emptyTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  emptyDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },

  // Alt Canlı Özet ve Kaydet
  untimedHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  untimedHintText: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  footerActionBlock: {
    gap: 10,
    paddingTop: 4,
  },
  summaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summaryBadgeText: {
    flex: 1,
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },

  pressed: {
    opacity: 0.72,
  },
}));
