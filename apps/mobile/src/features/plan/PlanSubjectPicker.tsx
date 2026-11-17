import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { foldTurkish, matchesFolded } from "@personalhub/shared";
import { BOOK_STATUS, useLibrarySummary } from "@/features/library";
import { examTypes, useExamCurriculum, useExamPreferences, type ExamType } from "@/features/exams";
import { useLanguageProfiles } from "@/features/language";
import { branches, BranchManageSheet, DEFAULT_SELECTED_BRANCHES, useSportsBranchPreferences } from "@/features/sports";
import { useCoursesOverview } from "@/features/courses";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import type { PlanKind } from "@/features/plan/planKinds";
import type { PlanLink } from "@personalhub/shared";
import { mobileTheme, themedStyles } from "@/theme";

type PickerProps = {
  kind: Exclude<PlanKind, "general">;
  value: PlanLink | null;
  onChange: (link: PlanLink | null) => void;
};

/** Plan türüne göre alandaki kayıtlı öğeyi seçtirir (kitap, ders, branş, dil). */
export function PlanSubjectPicker({ kind, value, onChange }: PickerProps) {
  if (kind === "courses") return <CoursePicker value={value} onChange={onChange} />;
  if (kind === "islam") return <IslamPicker value={value} onChange={onChange} />;
  if (kind === "library") return <BookPicker value={value} onChange={onChange} />;
  if (kind === "exams") return <ExamPicker value={value} onChange={onChange} />;
  if (kind === "language") return <LanguagePicker value={value} onChange={onChange} />;
  return <BranchPicker value={value} onChange={onChange} />;
}

type InnerProps = Omit<PickerProps, "kind">;

function BookPicker({ value, onChange }: InnerProps) {
  const library = useLibrarySummary();
  const [search, setSearch] = useState("");

  const allIncomplete = useMemo(
    () =>
      (library.data?.books ?? [])
        .filter(book => book.status !== BOOK_STATUS.done && book.currentPage < book.totalPages)
        .sort(
          (first, second) =>
            Number(second.status === BOOK_STATUS.reading) - Number(first.status === BOOK_STATUS.reading) ||
            (second.lastReadAt ?? "").localeCompare(first.lastReadAt ?? "")
        ),
    [library.data?.books]
  );

  const selected = useMemo(() => allIncomplete.find(b => b.id === value?.refId), [allIncomplete, value?.refId]);

  const displayedBooks = useMemo(() => {
    const trimmed = search.trim();
    if (!trimmed) {
      const topReading = allIncomplete.slice(0, 6);
      if (selected && !topReading.some(b => b.id === selected.id)) {
        return [selected, ...topReading.slice(0, 5)];
      }
      return topReading;
    }

    const folded = foldTurkish(trimmed);
    return allIncomplete.filter(book => matchesFolded(foldTurkish(`${book.title} ${book.author}`), folded)).slice(0, 8);
  }, [allIncomplete, search, selected]);

  if (library.isPending) return <Text style={styles.hint}>Kitapların yükleniyor…</Text>;
  if (library.isError) return <Text style={styles.error}>Kitaplar alınamadı; bağlantını kontrol et.</Text>;
  if (allIncomplete.length === 0) {
    return <Text style={styles.hint}>Okunacak kitap yok. Kitaplar ekranından yeni kitap ekleyebilirsin.</Text>;
  }

  return (
    <Field label="Hangi kitap?">
      {allIncomplete.length > 6 ? (
        <View style={styles.pickerSearch}>
          <Ionicons name="search" size={15} color={mobileTheme.colors.textMuted} />
          <TextInput
            placeholder="Kitaplığında ara…"
            placeholderTextColor={mobileTheme.colors.textMuted}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            style={styles.pickerSearchInput}
          />
          {search ? (
            <Pressable hitSlop={8} onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={15} color={mobileTheme.colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={styles.chips}>
        {displayedBooks.map(book => (
          <Chip
            key={book.id}
            icon="book-outline"
            label={book.title}
            selected={book.id === value?.refId}
            onPress={() => onChange({ module: "library", refId: book.id, label: book.title })}
          />
        ))}
      </View>

      {displayedBooks.length === 0 && search ? (
        <Text style={styles.hint}>“{search}” için kitap bulunamadı.</Text>
      ) : null}

      {selected ? (
        <Text style={styles.hint}>
          {selected.currentPage}. sayfadasın · {selected.totalPages - selected.currentPage} sayfa kaldı
        </Text>
      ) : null}
    </Field>
  );
}

function ExamPicker({ value, onChange }: InnerProps) {
  const preferences = useExamPreferences();
  const userExams = preferences.data?.exams ?? [];
  const defaultExam =
    preferences.data?.active && userExams.includes(preferences.data.active)
      ? preferences.data.active
      : (userExams[0] ?? "tyt");
  const examType = (value?.examType as ExamType | undefined) ?? defaultExam;
  const curriculum = useExamCurriculum(examType);
  const examLabel = examTypes.find(item => item.value === examType)?.label ?? "";

  // Yalnızca kullanıcının hazırlandığı sınavlar gösterilir (hiç sınav seçilmediyse veya tercih yükleniyorsa tümü)
  const availableExamTypes = examTypes.filter(item => userExams.length === 0 || userExams.includes(item.value));

  return (
    <Field label="Hangi ders?">
      {availableExamTypes.length > 1 ? (
        <SegmentedControl
          options={availableExamTypes}
          value={examType}
          onChange={next => onChange({ module: "exams", refId: "", label: "", examType: next })}
        />
      ) : null}
      {curriculum.isPending ? (
        <Text style={styles.hint}>Dersler yükleniyor…</Text>
      ) : curriculum.isError ? (
        <Text style={styles.error}>Dersler alınamadı; bağlantını kontrol et.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {(curriculum.data ?? []).map(subject => (
            <Chip
              key={subject.id}
              label={subject.name}
              selected={subject.id === value?.refId}
              onPress={() =>
                onChange({ module: "exams", refId: subject.id, label: `${examLabel} ${subject.name}`, examType })
              }
            />
          ))}
        </ScrollView>
      )}
    </Field>
  );
}

function BranchPicker({ value, onChange }: InnerProps) {
  const branchPref = useSportsBranchPreferences();
  const selectedBranches = branchPref.data ?? DEFAULT_SELECTED_BRANCHES;
  const [manageOpen, setManageOpen] = useState(false);

  const userBranches = branches.filter(branch => selectedBranches.includes(branch.name));

  return (
    <>
      <Field label="Hangi spor?">
        <View style={styles.chips}>
          {userBranches.map(branch => (
            <Chip
              key={branch.name}
              icon={branch.icon}
              label={branch.name}
              selected={branch.name === value?.refId}
              onPress={() => onChange({ module: "sports", refId: branch.name, label: branch.name })}
            />
          ))}
          <Chip icon="options-outline" label="Düzenle" onPress={() => setManageOpen(true)} />
        </View>
        {userBranches.length === 0 ? (
          <Text style={styles.hint}>İlgilendiğin spor dallarını seçmek için “Düzenle”ye dokun.</Text>
        ) : null}
      </Field>
      <BranchManageSheet visible={manageOpen} onClose={() => setManageOpen(false)} />
    </>
  );
}

function LanguagePicker({ value, onChange }: InnerProps) {
  const profiles = useLanguageProfiles();
  if (profiles.isPending) return <Text style={styles.hint}>Diller yükleniyor…</Text>;
  if (!profiles.data?.length) {
    return <Text style={styles.hint}>Henüz dil eklenmemiş. Alanlar → Dil öğrenme ekranından başlayabilirsin.</Text>;
  }
  return (
    <Field label="Hangi dil?">
      <View style={styles.chips}>
        {profiles.data.map(profile => (
          <Chip
            key={profile.id}
            label={`${profile.flag || "🌐"} ${profile.languageName}`}
            selected={profile.languageCode === value?.refId}
            onPress={() => onChange({ module: "language", refId: profile.languageCode, label: profile.languageName })}
          />
        ))}
      </View>
    </Field>
  );
}

function CoursePicker({ value, onChange }: InnerProps) {
  const overview = useCoursesOverview();
  const courses = overview.data?.courses ?? [];

  if (overview.isPending) return <Text style={styles.hint}>Derslerin yükleniyor…</Text>;
  if (overview.isError) return <Text style={styles.error}>Dersler alınamadı; bağlantını kontrol et.</Text>;
  if (courses.length === 0) {
    return <Text style={styles.hint}>Henüz ders eklenmemiş. Dersler ekranından derslerini ekleyebilirsin.</Text>;
  }

  return (
    <Field label="Hangi ders?">
      <View style={styles.chips}>
        {courses.map(course => (
          <Chip
            key={course.id}
            icon="calendar-outline"
            label={course.name}
            selected={course.id === value?.refId}
            onPress={() => onChange({ module: "courses", refId: course.id, label: course.name })}
          />
        ))}
      </View>
    </Field>
  );
}

const ISLAM_OPTIONS = [
  { id: "fajr", label: "Sabah namazı", icon: "moon-outline" as const },
  { id: "dhuhr", label: "Öğle namazı", icon: "sunny-outline" as const },
  { id: "asr", label: "İkindi namazı", icon: "sunny-outline" as const },
  { id: "maghrib", label: "Akşam namazı", icon: "partly-sunny-outline" as const },
  { id: "isha", label: "Yatsı namazı", icon: "moon-outline" as const },
  { id: "quran", label: "Kur’an-ı Kerîm", icon: "book-outline" as const },
  { id: "dhikr", label: "Zikir & Dua", icon: "heart-outline" as const },
] as const;

function IslamPicker({ value, onChange }: InnerProps) {
  return (
    <Field label="İbadet veya çalışma seç:">
      <View style={styles.chips}>
        {ISLAM_OPTIONS.map(item => (
          <Chip
            key={item.id}
            icon={item.icon}
            label={item.label}
            selected={item.id === value?.refId}
            onPress={() => onChange({ module: "islam", refId: item.id, label: item.label })}
          />
        ))}
      </View>
    </Field>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = themedStyles(() => ({
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pickerSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pickerSearchInput: {
    flex: 1,
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    paddingVertical: 0,
  },
  row: { gap: 8, paddingVertical: 2 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  error: { ...mobileTheme.type.caption, color: mobileTheme.colors.danger },
}));
