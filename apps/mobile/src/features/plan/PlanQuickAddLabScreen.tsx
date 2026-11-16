import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import type { BookDetailDto, CourseDto } from "@personalhub/api-client";
import { formatClock, logicalDayKey, type PlanLink } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import {
  BOOK_STATUS,
  BookCover,
  useChangeBookStatus,
  useLibrarySummary,
  useStartNewReadingCycle,
} from "@/features/library";
import { examTypes, useExamCurriculum, useExamPreferences, type ExamType } from "@/features/exams";
import { useLanguageProfiles } from "@/features/language";
import { branches, DEFAULT_SELECTED_BRANCHES, useSportsBranchPreferences } from "@/features/sports";
import { useCoursesOverview } from "@/features/courses";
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

const stepHeaders = [
  { title: "Alana odaklan", subtitle: "Zaman ayırmak istediğin alanı belirle" },
  { title: "Planını seç", subtitle: "Seçtiğin alana uygun bir hedef belirle" },
  { title: "Zamanı ayarla", subtitle: "Süre ve başlangıcı seç, plana ekle" },
] as const;

const categories: readonly {
  value: Category;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}[] = [
  { value: "Genel", icon: "apps-outline", description: "Odak & günlük işler" },
  { value: "Dersler", icon: "calendar-outline", description: "Ders, etüt & ödev" },
  { value: "Kitap", icon: "book-outline", description: "Okuma & not alma" },
  { value: "Sınav", icon: "school-outline", description: "Soru çözümü & tekrar" },
  { value: "Spor", icon: "fitness-outline", description: "Egzersiz & hareket" },
  { value: "Dil", icon: "language-outline", description: "Kelime & pratik" },
  { value: "İslami gelişim", icon: "moon-outline", description: "Namaz & Kur’an" },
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
};

type PlanQuickAddLabScreenProps = {
  dateKey?: string;
  embedded?: boolean;
  onDone?: (message: string) => void;
};

export function PlanQuickAddLabScreen({ dateKey, embedded = false, onDone }: PlanQuickAddLabScreenProps) {
  const Wrapper = embedded ? View : Screen;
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
  const [startMode, setStartMode] = useState<"now" | "later">("now");
  const [scheduledStart, setScheduledStart] = useState<number>(18 * 60);

  // Kitap API & Arama
  const [bookSearch, setBookSearch] = useState("");
  const library = useLibrarySummary(category === "Kitap");
  const changeBookStatus = useChangeBookStatus();
  const startNewReadingCycle = useStartNewReadingCycle();

  // Sınav API
  const examPrefs = useExamPreferences();
  const userExams = examPrefs.data?.exams ?? [];
  const defaultExam =
    examPrefs.data?.active && userExams.includes(examPrefs.data.active)
      ? examPrefs.data.active
      : (userExams[0] ?? "tyt");
  const [selectedExamType, setSelectedExamType] = useState<ExamType>(defaultExam);
  const examCurriculum = useExamCurriculum(selectedExamType);
  const [selectedExamAction, setSelectedExamAction] = useState<string>("questions");

  // Spor API
  const branchPref = useSportsBranchPreferences();
  const userSelectedBranches = branchPref.data ?? DEFAULT_SELECTED_BRANCHES;
  const activeBranches = branches.filter(branch => userSelectedBranches.includes(branch.name));

  // Dil API
  const languageProfiles = useLanguageProfiles();
  const [selectedLanguageAction, setSelectedLanguageAction] = useState<string>("words");

  // Dersler API
  const coursesOverview = useCoursesOverview();
  const userCourses = coursesOverview.data?.courses ?? [];
  const [selectedCourseAction, setSelectedCourseAction] = useState<string>("study");

  // İslami Gelişim
  const [selectedIslamSection, setSelectedIslamSection] = useState<"prayer" | "quran" | "dhikr">("prayer");

  // Kitap Listesi
  const searchTerm = bookSearch.trim().toLocaleLowerCase("tr-TR");
  const allBooks = library.data?.books ?? [];
  const matchesSearch = (book: BookDetailDto) =>
    !searchTerm ||
    book.title.toLocaleLowerCase("tr-TR").includes(searchTerm) ||
    book.author.toLocaleLowerCase("tr-TR").includes(searchTerm);

  const readingBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.reading && matchesSearch(book))
    .sort((a, b) => (b.lastReadAt ?? "").localeCompare(a.lastReadAt ?? ""));
  const plannedBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.planned && matchesSearch(book))
    .sort((a, b) => a.title.localeCompare(b.title, "tr"));

  const parsedCustomDuration = Number.parseInt(customDurationText, 10);
  const hasValidCustomDuration =
    customDurationText.trim().length > 0 &&
    /^\d+$/.test(customDurationText.trim()) &&
    Number.isSafeInteger(parsedCustomDuration) &&
    parsedCustomDuration > 0;

  const effectiveDuration = isCustomDuration ? (hasValidCustomDuration ? parsedCustomDuration : null) : duration;

  const effectiveTitle = customMode ? customTitle.trim() : (selectedPlan?.title ?? "");
  const canSave = Boolean(effectiveTitle) && (!isCustomDuration || hasValidCustomDuration);

  // Adım Gezinme
  const selectCategory = (val: Category) => {
    setCategory(val);
    setCustomMode(false);
    setCustomTitle("");
    setSelectedPlan(null);
    setBookSearch("");
    setStep(1);
  };

  const selectCustomMode = () => {
    setCustomMode(true);
    setSelectedPlan({
      title: "",
      category,
      duration: 30,
    });
    setDuration(30);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectGeneralTemplate = (tpl: StaticTemplate) => {
    setCustomMode(false);
    setSelectedPlan({
      title: tpl.title,
      category: "Genel",
      duration: tpl.duration,
    });
    setDuration(tpl.duration);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectBook = (book: BookDetailDto) => {
    setCustomMode(false);
    const planData: SelectedPlanData = {
      title: book.title,
      category: "Kitap",
      duration: 30,
      link: { module: "library", refId: book.id, label: book.title },
      book,
    };
    setSelectedPlan(planData);
    setDuration(30);
    setIsCustomDuration(false);

    if (book.status === BOOK_STATUS.paused) {
      changeBookStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        {
          onSuccess: res => {
            setSelectedPlan({ ...planData, book: res.data });
            setStep(2);
          },
        }
      );
      return;
    }
    setStep(2);
  };

  const selectExamSubject = (subjectName: string, subjectId: string) => {
    setCustomMode(false);
    const action = examActionTypes.find(a => a.id === selectedExamAction) ?? examActionTypes[0];
    const examLabel = examTypes.find(e => e.value === selectedExamType)?.label ?? selectedExamType.toUpperCase();
    const title = `${examLabel} ${subjectName} · ${action.label}`;
    setSelectedPlan({
      title,
      category: "Sınav",
      duration: action.duration,
      link: { module: "exams", refId: subjectId, label: title, examType: selectedExamType },
    });
    setDuration(action.duration);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectSportBranch = (branchName: string) => {
    setCustomMode(false);
    const title = branchName === "Yürüyüş" || branchName === "Koşu" ? branchName : `${branchName} antrenmanı`;
    const defaultDur = branchName === "Fitness" ? 45 : 30;
    setSelectedPlan({
      title,
      category: "Spor",
      duration: defaultDur,
      link: { module: "sports", refId: branchName, label: branchName },
    });
    setDuration(defaultDur);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectLanguageProfile = (langName: string, langCode: string) => {
    setCustomMode(false);
    const action = languageActionTypes.find(a => a.id === selectedLanguageAction) ?? languageActionTypes[0];
    const title = `${langName} · ${action.label}`;
    setSelectedPlan({
      title,
      category: "Dil",
      duration: action.duration,
      link: { module: "language", refId: langCode, label: langName },
    });
    setDuration(action.duration);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectCourse = (course: CourseDto) => {
    setCustomMode(false);
    const action = courseActionTypes.find(a => a.id === selectedCourseAction) ?? courseActionTypes[0];
    const title = `${course.name} · ${action.label}`;
    const defaultDur = coursesOverview.data?.settings?.lessonDurationMinutes ?? action.duration;
    setSelectedPlan({
      title,
      category: "Dersler",
      duration: defaultDur,
      link: { module: "courses", refId: course.id, label: course.name },
    });
    setDuration(defaultDur);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectCourseTemplate = (tpl: StaticTemplate) => {
    setCustomMode(false);
    setSelectedPlan({
      title: tpl.title,
      category: "Dersler",
      duration: tpl.duration,
      link: { module: "courses", refId: tpl.id, label: tpl.title },
    });
    setDuration(tpl.duration);
    setIsCustomDuration(false);
    setStep(2);
  };

  const selectIslamItem = (tpl: IslamTemplateItem) => {
    setCustomMode(false);
    setSelectedPlan({
      title: tpl.title,
      category: "İslami gelişim",
      duration: tpl.duration,
      link: { module: "islam", refId: tpl.id, label: tpl.title },
    });
    setDuration(tpl.duration);
    setIsCustomDuration(false);
    setStep(2);
  };

  const goBack = () => {
    setStep(cur => Math.max(0, cur - 1));
  };

  // Plan Kaydetme
  const savePlan = () => {
    if (!canSave) return;

    const commit = (bookOverride?: BookDetailDto) => {
      const rawStart = startMode === "now" ? getCurrentMinutes() : scheduledStart;
      const timedSpan = effectiveDuration === null ? null : resolveTimedSpan(rawStart, effectiveDuration);

      const title = bookOverride ? bookOverride.title : effectiveTitle;
      const link = bookOverride
        ? { module: "library" as const, refId: bookOverride.id, label: bookOverride.title }
        : selectedPlan?.link;

      void planActions.addBlock(dateKey ?? logicalDayKey(new Date()), {
        title,
        category,
        ...(link ? { link } : {}),
        ...(timedSpan ? { start: formatClock(timedSpan.start), end: formatClock(timedSpan.end) } : {}),
      });

      const message =
        timedSpan === null
          ? `“${title}” gün içine eklendi.`
          : startMode === "now"
            ? `“${title}” şimdi başlayacak şekilde eklendi.`
            : `“${title}” plana eklendi (${formatClock(timedSpan.start)}).`;

      if (onDone) onDone(message);
    };

    if (category === "Kitap" && selectedPlan?.book?.status === BOOK_STATUS.done) {
      startNewReadingCycle.mutate(selectedPlan.book.id, {
        onSuccess: updatedBook => {
          commit(updatedBook);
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
                <View style={styles.categoryTextCol}>
                  <Text style={styles.categoryName}>{item.value}</Text>
                  <Text numberOfLines={1} style={styles.categoryDesc}>
                    {item.description}
                  </Text>
                </View>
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

      {/* ADIM 1: ALANA GÖRE ÖZEL SEÇENEKLER */}
      {step === 1 && (
        <View style={styles.stepContent}>
          {/* --- DERSLER ALANI --- */}
          {category === "Dersler" && (
            <View style={styles.panelBlock}>
              <View style={styles.chipsRow}>
                {courseActionTypes.map(act => (
                  <Chip
                    key={act.id}
                    icon={act.icon}
                    label={act.label}
                    selected={selectedCourseAction === act.id}
                    onPress={() => setSelectedCourseAction(act.id)}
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
                      onPress={() => selectCourse(course)}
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
                  {courseTemplates.map(tpl => (
                    <Pressable
                      key={tpl.id}
                      accessibilityRole="button"
                      onPress={() => selectCourseTemplate(tpl)}
                      style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
                    >
                      <View style={styles.selectionRowIcon}>
                        <Ionicons name={tpl.icon} size={18} color={mobileTheme.colors.primary} />
                      </View>
                      <View style={styles.selectionRowInfo}>
                        <Text style={styles.selectionRowTitle}>{tpl.title}</Text>
                        <Text style={styles.selectionRowDesc}>{tpl.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}

              <Pressable
                accessibilityRole="button"
                onPress={selectCustomMode}
                style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
                <Text style={styles.customModeBtnText}>Kendi ders planımı yaz</Text>
                <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
              </Pressable>
            </View>
          )}

          {/* --- KİTAP ALANI --- */}
          {category === "Kitap" && (
            <View style={styles.panelBlock}>
              {allBooks.length > 3 && (
                <View style={styles.searchInputWrap}>
                  <Ionicons name="search" size={16} color={mobileTheme.colors.textMuted} />
                  <TextInput
                    accessibilityLabel="Kitap veya yazar ara"
                    placeholder="Kitap veya yazar ara…"
                    placeholderTextColor={mobileTheme.colors.textMuted}
                    value={bookSearch}
                    onChangeText={setBookSearch}
                    autoCorrect={false}
                    style={styles.searchInput}
                  />
                  {bookSearch ? (
                    <Pressable accessibilityRole="button" onPress={() => setBookSearch("")} hitSlop={8}>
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
              ) : (
                <View style={styles.optionList}>
                  {readingBooks.length > 0 && (
                    <View style={styles.listSection}>
                      <Text style={styles.listSectionTitle}>Okumaya devam ettiklerin</Text>
                      {readingBooks.map(book => (
                        <Pressable
                          key={book.id}
                          accessibilityRole="button"
                          onPress={() => selectBook(book)}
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
                    </View>
                  )}

                  {plannedBooks.length > 0 && (
                    <View style={styles.listSection}>
                      <Text style={styles.listSectionTitle}>Sırada bekleyenler</Text>
                      {plannedBooks.map(book => (
                        <Pressable
                          key={book.id}
                          accessibilityRole="button"
                          onPress={() => selectBook(book)}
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
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          {/* --- SINAV ALANI --- */}
          {category === "Sınav" && (
            <View style={styles.panelBlock}>
              {userExams.length > 1 && (
                <View style={styles.chipsRow}>
                  {userExams.map(ex => {
                    const isSelected = selectedExamType === ex;
                    const label = examTypes.find(item => item.value === ex)?.label ?? ex.toUpperCase();
                    return (
                      <Chip
                        key={ex}
                        label={label}
                        selected={isSelected}
                        onPress={() => setSelectedExamType(ex as ExamType)}
                      />
                    );
                  })}
                </View>
              )}

              {/* Aksiyon tipi: Soru çöz, Tekrar, Deneme */}
              <View style={styles.chipsRow}>
                {examActionTypes.map(act => (
                  <Chip
                    key={act.id}
                    icon={act.icon}
                    label={act.label}
                    selected={selectedExamAction === act.id}
                    onPress={() => setSelectedExamAction(act.id)}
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
                      onPress={() => selectExamSubject(subject.name, subject.id)}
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
          )}

          {/* --- SPOR ALANI --- */}
          {category === "Spor" && (
            <View style={styles.panelBlock}>
              <Text style={styles.listSectionTitle}>Branş seçimi</Text>
              <View style={styles.optionList}>
                {activeBranches.map(branch => (
                  <Pressable
                    key={branch.name}
                    accessibilityRole="button"
                    onPress={() => selectSportBranch(branch.name)}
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
          )}

          {/* --- DİL ALANI --- */}
          {category === "Dil" && (
            <View style={styles.panelBlock}>
              <View style={styles.chipsRow}>
                {languageActionTypes.map(act => (
                  <Chip
                    key={act.id}
                    icon={act.icon}
                    label={act.label}
                    selected={selectedLanguageAction === act.id}
                    onPress={() => setSelectedLanguageAction(act.id)}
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
                      onPress={() => selectLanguageProfile(profile.languageName, profile.languageCode)}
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
          )}

          {/* --- GENEL ALANI --- */}
          {category === "Genel" && (
            <View style={styles.panelBlock}>
              <View style={styles.optionList}>
                {generalTemplates.map(tpl => (
                  <Pressable
                    key={tpl.id}
                    accessibilityRole="button"
                    onPress={() => selectGeneralTemplate(tpl)}
                    style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
                  >
                    <View style={styles.selectionRowIcon}>
                      <Ionicons name={tpl.icon} size={18} color={mobileTheme.colors.primary} />
                    </View>
                    <View style={styles.selectionRowInfo}>
                      <Text style={styles.selectionRowTitle}>{tpl.title}</Text>
                      <Text style={styles.selectionRowDesc}>{tpl.description}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                  </Pressable>
                ))}
              </View>

              {/* Özel Plan Butonu */}
              <Pressable
                accessibilityRole="button"
                onPress={selectCustomMode}
                style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
                <Text style={styles.customModeBtnText}>Kendi planımı yaz</Text>
                <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
              </Pressable>
            </View>
          )}

          {/* --- İSLAMİ GELİŞİM ALANI --- */}
          {category === "İslami gelişim" && (
            <View style={styles.panelBlock}>
              <View style={styles.chipsRow}>
                {islamSectionTypes.map(sec => (
                  <Chip
                    key={sec.id}
                    icon={sec.icon}
                    label={sec.label}
                    selected={selectedIslamSection === sec.id}
                    onPress={() => setSelectedIslamSection(sec.id as "prayer" | "quran" | "dhikr")}
                  />
                ))}
              </View>

              {selectedIslamSection === "prayer" && (
                <View style={styles.optionList}>
                  {prayerTemplates.map(tpl => (
                    <Pressable
                      key={tpl.id}
                      accessibilityRole="button"
                      onPress={() => selectIslamItem(tpl)}
                      style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
                    >
                      <View style={styles.selectionRowIcon}>
                        <Ionicons name={tpl.icon} size={18} color={mobileTheme.colors.primary} />
                      </View>
                      <View style={styles.selectionRowInfo}>
                        <Text style={styles.selectionRowTitle}>{tpl.title}</Text>
                        <Text style={styles.selectionRowDesc}>{tpl.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}

              {selectedIslamSection === "quran" && (
                <View style={styles.optionList}>
                  {quranTemplates.map(tpl => (
                    <Pressable
                      key={tpl.id}
                      accessibilityRole="button"
                      onPress={() => selectIslamItem(tpl)}
                      style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
                    >
                      <View style={styles.selectionRowIcon}>
                        <Ionicons name={tpl.icon} size={18} color={mobileTheme.colors.primary} />
                      </View>
                      <View style={styles.selectionRowInfo}>
                        <Text style={styles.selectionRowTitle}>{tpl.title}</Text>
                        <Text style={styles.selectionRowDesc}>{tpl.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}

              {selectedIslamSection === "dhikr" && (
                <View style={styles.optionList}>
                  {dhikrTemplates.map(tpl => (
                    <Pressable
                      key={tpl.id}
                      accessibilityRole="button"
                      onPress={() => selectIslamItem(tpl)}
                      style={({ pressed }) => [styles.selectionRow, pressed && styles.pressed]}
                    >
                      <View style={styles.selectionRowIcon}>
                        <Ionicons name={tpl.icon} size={18} color={mobileTheme.colors.primary} />
                      </View>
                      <View style={styles.selectionRowInfo}>
                        <Text style={styles.selectionRowTitle}>{tpl.title}</Text>
                        <Text style={styles.selectionRowDesc}>{tpl.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Özel Plan Butonu */}
              <Pressable
                accessibilityRole="button"
                onPress={selectCustomMode}
                style={({ pressed }) => [styles.customModeBtn, pressed && styles.pressed]}
              >
                <Ionicons name="create-outline" size={18} color={mobileTheme.colors.primary} />
                <Text style={styles.customModeBtnText}>Kendi ibadet / çalışma planımı yaz</Text>
                <Ionicons name="chevron-forward" size={16} color={mobileTheme.colors.primary} />
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* ADIM 2: SÜRE, BAŞLANGIÇ & ONAY */}
      {step === 2 && (
        <View style={styles.stepContent}>
          {/* Seçilen Plan Kartı veya Özel Başlık Girişi */}
          {customMode ? (
            <View style={styles.customInputBlock}>
              <Text style={styles.fieldLabel}>Planının adı</Text>
              <TextInput
                accessibilityLabel="Özel plan adı"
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
            <Text style={styles.fieldLabel}>Ne kadar zaman ayıracaksın?</Text>
            <View style={styles.chipsRow}>
              {durationOptions.map(val => (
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
              </View>
            )}
          </View>

          {/* Başlangıç Seçimi */}
          {effectiveDuration !== null ? (
            <View style={styles.controlSection}>
              <Text style={styles.fieldLabel}>Ne zaman başlayacaksın?</Text>
              <View style={styles.chipsRow}>
                <Chip
                  label="Şimdi başlat"
                  icon="play-outline"
                  selected={startMode === "now"}
                  onPress={() => setStartMode("now")}
                />
                <Chip
                  label="Daha sonra"
                  icon="time-outline"
                  selected={startMode === "later"}
                  onPress={() => setStartMode("later")}
                />
              </View>

              {startMode === "later" && (
                <PlanStartTimePicker
                  value={scheduledStart}
                  durationMinutes={effectiveDuration}
                  onChange={setScheduledStart}
                />
              )}
            </View>
          ) : (
            <View style={styles.untimedHintRow}>
              <Ionicons name="sunny-outline" size={16} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.untimedHintText}>
                Süresiz planlar gün içinde saatsiz olarak eklenir; saat seçmek için bir süre belirle.
              </Text>
            </View>
          )}

          {/* Canlı Özet & Kaydet Butonu */}
          <View style={styles.footerActionBlock}>
            <View style={styles.summaryBadge}>
              <Ionicons name="sparkles-outline" size={16} color={mobileTheme.colors.primary} />
              <Text numberOfLines={1} style={styles.summaryBadgeText}>
                {effectiveTitle || "Plan başlığı"} ·{" "}
                {effectiveDuration
                  ? `${
                      startMode === "now"
                        ? "Şimdi"
                        : formatClock(resolveTimedSpan(scheduledStart, effectiveDuration).start)
                    } · ${effectiveDuration} dk`
                  : "Gün içinde · Süresiz"}
              </Text>
            </View>

            <Button
              label={effectiveDuration !== null && startMode === "now" ? "Şimdi başlat" : "Plana ekle"}
              onPress={savePlan}
              disabled={!canSave || startNewReadingCycle.isPending}
              loading={startNewReadingCycle.isPending}
            />
          </View>
        </View>
      )}
    </Wrapper>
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
  categoryTextCol: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
  },
  categoryDesc: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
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
