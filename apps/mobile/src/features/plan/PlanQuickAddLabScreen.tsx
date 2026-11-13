import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { AccessibilityInfo, Pressable, Text, TextInput, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { formatClock, logicalDayKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { getMutationError } from "@/components/ui/QueryState";
import { BookCover } from "@/features/library/BookCover";
import {
  BOOK_STATUS,
  useChangeBookStatus,
  useLibrarySummary,
  useStartNewReadingCycle,
} from "@/features/library/api";
import { Chip } from "@/components/ui/Chip";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { planActions } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type Category = "Genel" | "Kitap" | "Sınav" | "Spor" | "Dil";

type PlanTemplate = {
  id: string;
  title: string;
  category: Category;
  duration: number;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
};

const stepTitles = [
  "Hangi alana odaklanacaksın?",
  "Nasıl bir plan yapmak istiyorsun?",
  "Ne kadar zaman ayıracaksın?",
] as const;

const stepSubtitles = [
  "Önce zaman ayırmak istediğin alanı seç.",
  "Seçtiğin alana uygun hazır seçeneklerden birini belirle.",
  "Süreyi ve başlangıcı seç; gerisini senin için hesaplayalım.",
] as const;

const categories: readonly {
  value: Category;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}[] = [
  { value: "Genel", icon: "apps-outline", description: "Günlük işler ve kişisel gelişim" },
  { value: "Kitap", icon: "book-outline", description: "Okuma ve not alma" },
  { value: "Sınav", icon: "school-outline", description: "Konu tekrarı ve soru çözümü" },
  { value: "Spor", icon: "fitness-outline", description: "Hareket ve egzersiz" },
  { value: "Dil", icon: "language-outline", description: "Kelime ve konuşma pratiği" },
];

const templates: readonly PlanTemplate[] = [
  { id: "book-read", title: "Kitap oku", category: "Kitap", duration: 30, icon: "book-outline", description: "30 dk okuma" },
  { id: "book-notes", title: "Okuma notları çıkar", category: "Kitap", duration: 15, icon: "create-outline", description: "15 dk not tutma" },
  { id: "book-read-short", title: "Kısa okuma", category: "Kitap", duration: 15, icon: "bookmark-outline", description: "15 dk okuma" },
  { id: "exam-review", title: "Konu tekrarı", category: "Sınav", duration: 30, icon: "school-outline", description: "30 dk tekrar" },
  { id: "exam-questions", title: "Soru çöz", category: "Sınav", duration: 45, icon: "document-text-outline", description: "45 dk pratik" },
  { id: "exam-focus", title: "Deneme analizi", category: "Sınav", duration: 60, icon: "analytics-outline", description: "60 dk analiz" },
  { id: "sport-walk", title: "Yürüyüş yap", category: "Spor", duration: 30, icon: "walk-outline", description: "30 dk yürüyüş" },
  { id: "sport-run", title: "Koşu yap", category: "Spor", duration: 30, icon: "fitness-outline", description: "30 dk koşu" },
  { id: "sport-mobility", title: "Esneme yap", category: "Spor", duration: 15, icon: "body-outline", description: "15 dk esneme" },
  { id: "language-words", title: "Kelime çalış", category: "Dil", duration: 15, icon: "text-outline", description: "15 dk kelime" },
  { id: "language-speaking", title: "Konuşma pratiği", category: "Dil", duration: 30, icon: "chatbubbles-outline", description: "30 dk konuşma" },
  { id: "language-grammar", title: "Dilbilgisi çalış", category: "Dil", duration: 30, icon: "language-outline", description: "30 dk pratik" },
  { id: "general-focus", title: "Odaklı çalışma", category: "Genel", duration: 25, icon: "timer-outline", description: "25 dk odaklan" },
  { id: "general-plan", title: "Günlük planlama", category: "Genel", duration: 15, icon: "calendar-outline", description: "15 dk planlama" },
  { id: "general-project", title: "Proje üzerinde çalış", category: "Genel", duration: 45, icon: "laptop-outline", description: "45 dk çalışma" },
];

const durationOptions: readonly (number | null)[] = [15, 30, 45, 60, null];
const startOptions = [
  { label: "09:00", value: 9 * 60 },
  { label: "12:00", value: 12 * 60 },
  { label: "18:00", value: 18 * 60 },
] as const;

function getCurrentMinutes() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

type PlanQuickAddLabScreenProps = {
  dateKey?: string;
  embedded?: boolean;
  onDone?: (message: string) => void;
};

export function PlanQuickAddLabScreen({ dateKey, embedded = false, onDone }: PlanQuickAddLabScreenProps) {
  const Wrapper = embedded ? View : Screen;
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<Category | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(30);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [customDurationText, setCustomDurationText] = useState("");
  const [startMode, setStartMode] = useState<"now" | "later">("now");
  const [scheduledStart, setScheduledStart] = useState<number>(18 * 60);
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [selectedBook, setSelectedBook] = useState<BookDetailDto | null>(null);
  const [bookSearch, setBookSearch] = useState("");
  const library = useLibrarySummary(category === "Kitap");
  const changeBookStatus = useChangeBookStatus();
  const startNewReadingCycle = useStartNewReadingCycle();

  const visibleTemplates = useMemo(
    () => templates.filter(template => template.category === category),
    [category]
  );
  const selectedTemplate = templates.find(template => template.id === selectedTemplateId) ?? null;
  const planTitle =
    category === "Kitap"
      ? selectedBook
        ? `Kitap oku · ${selectedBook.title}`
        : ""
      : customMode
        ? customTitle.trim()
        : selectedTemplate?.title ?? "";
  const searchTerm = bookSearch.trim().toLocaleLowerCase("tr-TR");
  const allBooks = library.data?.books ?? [];
  const matchesSearch = (book: BookDetailDto) =>
    !searchTerm ||
    book.title.toLocaleLowerCase("tr-TR").includes(searchTerm) ||
    book.author.toLocaleLowerCase("tr-TR").includes(searchTerm);
  const readingBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.reading && matchesSearch(book))
    .sort((first, second) => (second.lastReadAt ?? "").localeCompare(first.lastReadAt ?? ""));
  const plannedBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.planned && matchesSearch(book))
    .sort((first, second) => first.title.localeCompare(second.title, "tr"));
  const pausedBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.paused && matchesSearch(book))
    .sort((first, second) => (second.lastReadAt ?? "").localeCompare(first.lastReadAt ?? ""));
  const completedBooks = allBooks
    .filter(book => book.status === BOOK_STATUS.done && matchesSearch(book))
    .sort((first, second) => (second.lastReadAt ?? "").localeCompare(first.lastReadAt ?? ""));
  const bookMutationError = startNewReadingCycle.error ?? changeBookStatus.error;
  const parsedCustomDuration = Number.parseInt(customDurationText, 10);
  const hasValidCustomDuration =
    customDurationText.trim().length > 0 &&
    /^\d+$/.test(customDurationText.trim()) &&
    Number.isSafeInteger(parsedCustomDuration) &&
    parsedCustomDuration > 0;
  const effectiveDuration = isCustomDuration
    ? hasValidCustomDuration
      ? parsedCustomDuration
      : null
    : duration;
  const canSave = Boolean(planTitle) && (!isCustomDuration || hasValidCustomDuration);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(`Adım ${step + 1} / 3. ${stepTitles[step]}`);
  }, [step]);

  const selectCategory = (value: Category) => {
    setCategory(value);
    setCustomMode(false);
    setCustomTitle("");
    setSelectedTemplateId(null);
    setSelectedBook(null);
    setBookSearch("");
    setDuration(30);
    setIsCustomDuration(false);
    setCustomDurationText("");
    setStep(1);
  };

  const selectTemplate = (template: PlanTemplate) => {
    setSelectedTemplateId(template.id);
    setDuration(template.duration);
    setIsCustomDuration(false);
    setCustomDurationText("");
    setCustomMode(false);
    setCustomTitle("");
    setStep(2);
  };

  const selectBook = (book: BookDetailDto) => {
    if (book.status === BOOK_STATUS.done) {
      setSelectedBook(book);
      setStep(2);
      return;
    }

    if (book.status === BOOK_STATUS.paused) {
      changeBookStatus.mutate(
        { book, status: BOOK_STATUS.reading },
        {
          onSuccess: response => {
            setSelectedBook(response.data);
            setStep(2);
          },
        }
      );
      return;
    }

    setSelectedBook(book);
    setStep(2);
  };

  const goBack = () => {
    setSavedMessage(null);
    setStep(current => Math.max(0, current - 1));
  };

  const savePlan = () => {
    if (!category || !planTitle || !canSave) return;
    if (category === "Kitap" && !selectedBook) return;

    const addPlan = (book: BookDetailDto | null) => {
      const title = book ? `Kitap oku · ${book.title}` : planTitle;
      const start = startMode === "now" ? getCurrentMinutes() : scheduledStart;
      const calculatedEnd = effectiveDuration === null ? undefined : start + effectiveDuration;
      const end = calculatedEnd !== undefined && calculatedEnd < 24 * 60 ? calculatedEnd : undefined;

      void planActions.addBlock(dateKey ?? logicalDayKey(new Date()), {
        title,
        category,
        ...(book
          ? { link: { module: "library" as const, refId: book.id, label: book.title } }
          : {}),
        start: formatClock(start),
        ...(end !== undefined ? { end: formatClock(end) } : {}),
      });

      const successMessage =
        startMode === "now"
          ? `“${title}” başlangıç saati şimdi olacak şekilde plana eklendi.`
          : `“${title}” plana eklendi.`;
      if (onDone) onDone(successMessage);
      else setSavedMessage(successMessage);
      setCustomMode(false);
      setCustomTitle("");
    };

    if (selectedBook?.status === BOOK_STATUS.done) {
      startNewReadingCycle.mutate(selectedBook.id, {
        onSuccess: updatedBook => {
          setSelectedBook(updatedBook);
          addPlan(updatedBook);
        },
      });
      return;
    }

    addPlan(selectedBook);
  };

  return (
    <Wrapper>
      {step > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Önceki adıma dön"
          onPress={goBack}
          hitSlop={12}
          style={styles.backAction}
        >
          <Ionicons name="arrow-back" size={20} color={mobileTheme.colors.text} />
          <Text style={styles.backActionText}>Geri</Text>
        </Pressable>
      ) : null}

      <ScreenHeader
        eyebrow={`Plan oluşturma · ${step + 1}/3`}
        title={stepTitles[step]}
        subtitle={stepSubtitles[step]}
      />

      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`Plan oluşturma adımı ${step + 1} / 3`}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${((step + 1) / 3) * 100}%` }]} />
      </View>

      {step === 0 ? (
        <View style={styles.categoryGrid}>
          {categories.map(item => {
            const selected = category === item.value;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => selectCategory(item.value)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  selected && styles.categoryCardSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={[styles.categoryIcon, selected && styles.categoryIconSelected]}>
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                  />
                </View>
                <View style={styles.categoryCopy}>
                  <Text style={styles.categoryTitle}>{item.value}</Text>
                </View>
                <Ionicons
                  name={selected ? "radio-button-on" : "radio-button-off"}
                  size={21}
                  color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.section}>
          <View style={styles.stepContext}>
            <Text style={styles.stepContextLabel}>Seçtiğin alan</Text>
            <View style={styles.contextChip}>
              <Ionicons
                name={categories.find(item => item.value === category)?.icon ?? "apps-outline"}
                size={15}
                color={mobileTheme.colors.primary}
              />
              <Text style={styles.contextChipText}>{category}</Text>
            </View>
          </View>

          {category === "Kitap" ? (
            <View style={styles.bookPicker}>
              <View style={styles.bookPickerHeading}>
                <Text style={styles.sectionTitle}>Kitaplığından bir kitap seç</Text>
                <Text style={styles.sectionHint}>
                  Okumaya devam ettiğin ve sıradaki kitapların önce gösterilir.
                </Text>
              </View>

              {allBooks.length > 4 ? (
                <View style={styles.bookSearch}>
                  <Ionicons name="search" size={17} color={mobileTheme.colors.textMuted} />
                  <TextInput
                    accessibilityLabel="Kitap veya yazar ara"
                    placeholder="Kitap veya yazar ara…"
                    placeholderTextColor={mobileTheme.colors.textMuted}
                    value={bookSearch}
                    onChangeText={setBookSearch}
                    autoCorrect={false}
                    style={styles.bookSearchInput}
                  />
                  {bookSearch ? (
                    <Pressable accessibilityRole="button" onPress={() => setBookSearch("")}>
                      <Ionicons name="close-circle" size={17} color={mobileTheme.colors.textMuted} />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              {library.isPending ? (
                <Text style={styles.sectionHint}>Kitaplığın yükleniyor…</Text>
              ) : library.isError ? (
                <Text style={styles.bookError}>Kitaplar yüklenemedi. Bağlantını kontrol edip tekrar dene.</Text>
              ) : allBooks.length === 0 ? (
                <View style={styles.bookEmpty}>
                  <Ionicons name="library-outline" size={26} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.bookEmptyTitle}>Kitaplığında henüz kitap yok</Text>
                  <Text style={styles.sectionHint}>Önce Kitaplar alanından bir kitap ekleyebilirsin.</Text>
                </View>
              ) : (
                <>
                  {readingBooks.length + plannedBooks.length > 0 ? (
                    <View style={styles.bookGroup}>
                      <Text style={styles.bookGroupTitle}>Öncelikli kitaplar</Text>
                      {readingBooks.map(book => (
                        <BookOption
                          key={book.id}
                          book={book}
                          statusLabel="Okunuyor"
                          actionLabel="Seç"
                          onPress={() => selectBook(book)}
                          disabled={startNewReadingCycle.isPending || changeBookStatus.isPending}
                        />
                      ))}
                      {plannedBooks.map(book => (
                        <BookOption
                          key={book.id}
                          book={book}
                          statusLabel="Okunacak"
                          actionLabel="Seç"
                          onPress={() => selectBook(book)}
                          disabled={startNewReadingCycle.isPending || changeBookStatus.isPending}
                        />
                      ))}
                    </View>
                  ) : null}

                  {pausedBooks.length > 0 ? (
                    <View style={styles.bookGroup}>
                      <Text style={styles.bookGroupTitle}>Ara verilen kitaplar</Text>
                      {pausedBooks.map(book => (
                        <BookOption
                          key={book.id}
                          book={book}
                          statusLabel="Ara verildi"
                          actionLabel="Devam et"
                          onPress={() => selectBook(book)}
                          disabled={startNewReadingCycle.isPending || changeBookStatus.isPending}
                        />
                      ))}
                    </View>
                  ) : null}

                  {completedBooks.length > 0 ? (
                    <View style={styles.bookGroup}>
                      <View style={styles.completedHeading}>
                        <Text style={styles.bookGroupTitle}>Yeniden okumak istediklerin</Text>
                        <Text style={styles.completedCount}>{completedBooks.length}</Text>
                      </View>
                      {completedBooks.map(book => (
                        <BookOption
                          key={book.id}
                          book={book}
                          statusLabel="Tamamlandı"
                          actionLabel="Yeniden oku"
                          onPress={() => selectBook(book)}
                          disabled={startNewReadingCycle.isPending || changeBookStatus.isPending}
                        />
                      ))}
                    </View>
                  ) : null}

                  {readingBooks.length + plannedBooks.length + pausedBooks.length + completedBooks.length === 0 ? (
                    <Text style={styles.sectionHint}>Aramana uygun kitap bulunamadı.</Text>
                  ) : null}
                </>
              )}

              {startNewReadingCycle.isPending || changeBookStatus.isPending ? (
                <Text style={styles.sectionHint}>Kitap hazırlanıyor…</Text>
              ) : null}
              {bookMutationError ? (
                <Text style={styles.bookError}>
                  {getMutationError(bookMutationError, "Kitap seçilemedi. Tekrar deneyebilirsin.")}
                </Text>
              ) : null}
            </View>
          ) : (
            <View style={styles.templateStep}>
              <View style={styles.templateList}>
                {visibleTemplates.map(template => {
                  const selected = !customMode && selectedTemplateId === template.id;
                  return (
                    <Pressable
                      key={template.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => selectTemplate(template)}
                      style={({ pressed }) => [
                        styles.templateCard,
                        selected && styles.templateCardSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={[styles.templateIcon, selected && styles.templateIconSelected]}>
                        <Ionicons
                          name={template.icon}
                          size={20}
                          color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                        />
                      </View>
                      <View style={styles.templateCopy}>
                        <Text style={styles.templateTitle}>{template.title}</Text>
                        <Text style={styles.templateDescription}>{template.description}</Text>
                      </View>
                      <Ionicons
                        name={selected ? "checkmark-circle" : "chevron-forward"}
                        size={20}
                        color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                      />
                    </Pressable>
                  );
                })}}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: customMode }}
                onPress={() => {
                  setCustomMode(true);
                  setSelectedTemplateId(null);
                  setStep(2);
                }}
                style={[styles.customPlanButton, customMode && styles.customPlanButtonSelected]}
              >
                <Ionicons name="create-outline" size={19} color={mobileTheme.colors.primary} />
                <Text style={styles.customPlanText}>Kendi planımı oluştur</Text>
                <Ionicons
                  name={customMode ? "checkmark-circle" : "chevron-forward"}
                  size={19}
                  color={mobileTheme.colors.primary}
                />
              </Pressable>
            </View>
          )}
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.section}>
          {selectedBook ? (
            <View style={styles.selectedPlan}>
              <BookCover title={selectedBook.title} author={selectedBook.author} size="sm" />
              <View style={styles.templateCopy}>
                <Text style={styles.templateTitle}>{planTitle}</Text>
                <Text style={styles.templateDescription}>
                  {selectedBook.author || "Yazar belirtilmemiş"} · {selectedBook.totalPages} sayfa
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={goBack}>
                <Text style={styles.changeText}>Değiştir</Text>
              </Pressable>
            </View>
          ) : customMode ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Planına kısa bir ad ver</Text>
              <TextInput
                accessibilityLabel="Özel plan adı"
                autoFocus
                value={customTitle}
                onChangeText={setCustomTitle}
                placeholder="Örn. Makale taslağını tamamla"
                placeholderTextColor={mobileTheme.colors.textMuted}
                returnKeyType="done"
                maxLength={100}
                style={styles.input}
              />
            </View>
          ) : (
            <View style={styles.selectedPlan}>
              <View style={styles.templateIconSelected}>
                <Ionicons
                  name={selectedTemplate?.icon ?? "checkmark"}
                  size={20}
                  color={mobileTheme.colors.primary}
                />
              </View>
              <View style={styles.templateCopy}>
                <Text style={styles.templateTitle}>{planTitle}</Text>
                <Text style={styles.templateDescription}>{category}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={goBack}>
                <Text style={styles.changeText}>Değiştir</Text>
              </Pressable>
            </View>
          )}

          {bookMutationError ? (
            <Text style={styles.bookError}>
              {getMutationError(bookMutationError, "Kitap hazırlanamadı. Tekrar deneyebilirsin.")}
            </Text>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ne kadar zaman ayıracaksın?</Text>
            <View style={styles.chipRow}>
              {durationOptions.map(value => (
                <Chip
                  key={value ?? "flexible"}
                  label={value === null ? "Süresiz" : `${value} dk`}
                  selected={!isCustomDuration && duration === value}
                  onPress={() => {
                    setIsCustomDuration(false);
                    setDuration(value);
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
            {isCustomDuration ? (
              <View style={styles.customDurationField}>
                <TextInput
                  accessibilityLabel="Özel süre, dakika"
                  value={customDurationText}
                  onChangeText={setCustomDurationText}
                  placeholder="Örn. 90"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                  keyboardType="number-pad"
                  returnKeyType="done"
                  maxLength={5}
                  style={styles.input}
                />
                <Text style={styles.sectionHint}>
                  {hasValidCustomDuration
                    ? `${parsedCustomDuration} dakika · Bitiş saati otomatik hesaplanır.`
                    : "Süreyi dakika cinsinden pozitif bir tam sayı olarak gir."}
                </Text>
              </View>
            ) : (
              <Text style={styles.sectionHint}>
                {duration === null
                  ? "Bitiş saati belirlenmeyecek."
                  : `${duration} dakika seçildiğinde bitiş saati otomatik hesaplanır.`}
              </Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ne zaman başlayacaksın?</Text>
            <View style={styles.chipRow}>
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
            {startMode === "later" ? (
              <View style={styles.chipRow}>
                {startOptions.map(option => (
                  <Chip
                    key={option.label}
                    label={option.label}
                    selected={scheduledStart === option.value}
                    onPress={() => setScheduledStart(option.value)}
                  />
                ))}
              </View>
            ) : (
              <Text style={styles.sectionHint}>Başlangıç saati planı eklediğin anda kaydedilir.</Text>
            )}
          </View>

          <View style={styles.summary}>
            <View style={styles.summaryIcon}>
              <Ionicons name="sparkles-outline" size={20} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryTitle}>{planTitle || "Planının adı"}</Text>
              <Text style={styles.summaryDescription}>
                {category}
                {" · "}
                {startMode === "now" ? "Şimdi" : formatClock(scheduledStart)}
                {" · "}
                {effectiveDuration === null
                  ? isCustomDuration
                    ? "Süre girilmedi"
                    : "Süresiz"
                  : `${effectiveDuration} dk`}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {savedMessage ? (
        <View style={styles.savedNotice}>
          <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          <Text style={styles.savedText}>{savedMessage}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bildirimi kapat"
            onPress={() => setSavedMessage(null)}
          >
            <Ionicons name="close" size={18} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.saveAction}>
          <Button
            label={startMode === "now" ? "Şimdi başlat" : "Plana ekle"}
            onPress={savePlan}
            loading={startNewReadingCycle.isPending}
            disabled={!canSave || startNewReadingCycle.isPending}
          />
        </View>
      ) : null}
    </Wrapper>
  );
}

function BookOption({
  book,
  statusLabel,
  actionLabel,
  onPress,
  disabled,
}: {
  book: BookDetailDto;
  statusLabel: string;
  actionLabel: string;
  onPress: () => void;
  disabled: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${book.title}, ${statusLabel}. ${actionLabel}.`}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.bookOption, pressed && styles.pressed, disabled && { opacity: 0.6 }]}
    >
      <BookCover title={book.title} author={book.author} size="sm" />
      <View style={styles.bookOptionCopy}>
        <Text numberOfLines={1} style={styles.bookOptionTitle}>{book.title}</Text>
        <Text numberOfLines={1} style={styles.bookOptionMeta}>
          {book.author || "Yazar belirtilmemiş"} · {book.currentPage}/{book.totalPages} sayfa
        </Text>
        <Text style={styles.bookOptionStatus}>{statusLabel}</Text>
      </View>
      <Text style={styles.bookOptionAction}>{actionLabel}</Text>
    </Pressable>
  );
}

const styles = themedStyles(() => ({
  progressTrack: {
    height: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: mobileTheme.colors.primary },
  section: { gap: 12 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  backAction: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
  },
  backActionText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  sectionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  sectionHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  categoryCard: {
    minHeight: 54,
    width: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 9,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  categoryCardSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  categoryIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  categoryIconSelected: { backgroundColor: mobileTheme.colors.surface },
  categoryCopy: { flex: 1 },
  categoryTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  stepContext: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stepContextLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  contextChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  contextChipText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
  templateStep: { gap: 8 },
  templateList: { gap: 8 },
  bookPicker: { gap: 14 },
  bookPickerHeading: { gap: 4 },
  bookSearch: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  bookSearchInput: { flex: 1, minHeight: 44, color: mobileTheme.colors.text, ...mobileTheme.type.body },
  bookGroup: { gap: 8 },
  bookGroupTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  completedHeading: { flexDirection: "row", alignItems: "center", gap: 7 },
  completedCount: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  bookEmpty: {
    alignItems: "center",
    gap: 7,
    padding: 22,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  bookEmptyTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  bookError: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
  bookOption: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 9,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  bookOptionCopy: { flex: 1, gap: 3 },
  bookOptionTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  bookOptionMeta: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  bookOptionStatus: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  bookOptionAction: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary, fontWeight: "700" },
  templateCard: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  templateCardSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  templateIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  templateIconSelected: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.surface,
  },
  templateCopy: { flex: 1, gap: 3 },
  templateTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  templateDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.72 },
  customPlanButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: mobileTheme.colors.border,
  },
  customPlanButtonSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  customPlanText: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  changeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primary },
  input: {
    minHeight: 52,
    paddingHorizontal: 15,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    color: mobileTheme.colors.text,
    ...mobileTheme.type.body,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  customDurationField: { gap: 6 },
  selectedPlan: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  summaryCopy: { flex: 1, gap: 3 },
  summaryTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  summaryDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  saveAction: { marginTop: "auto" },
  savedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  savedText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
}));
