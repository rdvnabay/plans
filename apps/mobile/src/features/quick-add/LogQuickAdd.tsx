import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { createEmptyDayPlan, formatClock, logicalDayKey, type ExamKind } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { TextField } from "@/components/ui/TextField";
import { useExamCurriculum, useExamSessions } from "@/features/exams/api";
import { useExamPreferences } from "@/features/exams/examPreferences";
import { TopicLogForm, type LogCarryOver, type TopicTarget } from "@/features/exams/TopicLogForm";
import { TopicPicker } from "@/features/exams/TopicPicker";
import { useLanguageProfiles } from "@/features/language/api";
import { PracticeLogForm } from "@/features/language/PracticeLogForm";
import { BOOK_STATUS, useLibrarySummary } from "@/features/library/api";
import { ProgressForm } from "@/features/library/ProgressForm";
import { getVisibleModules, moduleCatalog, type ModuleKey } from "@/features/modules/moduleCatalog";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { SportLogForm } from "@/features/sports/SportLogForm";
import type { QuickTemplate } from "@/features/sports/sportsStats";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme, themedStyles } from "@/theme";
import { useRecentLogs, useRememberRecentLog, type RecentLog } from "./recentLogs";

/** Kaydı alınabilen alanlar; İslami Gelişim ve Bütçe kendi ekranlarında kalır. */
const LOGGABLE: readonly ModuleKey[] = ["exams", "library", "sports", "language"];

type Step =
  | { kind: "menu" }
  | { kind: "exams"; topic?: TopicTarget }
  | { kind: "library"; bookId?: string }
  | { kind: "sports"; template?: QuickTemplate }
  | { kind: "language"; profile?: { code: string; name: string } }
  | { kind: "general" };

type LogQuickAddProps = { onDone: (message: string) => void };

/** Ortadaki + panelinin "Yaptım" modu: az önce yapılan işi alan formuyla ya da genel bir kayıtla girer. */
export function LogQuickAdd({ onDone }: LogQuickAddProps) {
  const [step, setStep] = useState<Step>({ kind: "menu" });
  const back = () => setStep({ kind: "menu" });

  if (step.kind === "menu") return <LogMenu onPick={setStep} />;
  return (
    <View style={styles.section}>
      <Button label="Alanlara dön" variant="secondary" block={false} onPress={back} />
      <StepForm step={step} onPick={setStep} onDone={onDone} />
    </View>
  );
}

function LogMenu({ onPick }: { onPick: (step: Step) => void }) {
  const { enabledModules } = useMobilePreferences();
  const recent = useRecentLogs().data ?? [];
  const modules = getVisibleModules(enabledModules).filter(entry => LOGGABLE.includes(entry.key));

  return (
    <View style={styles.section}>
      {recent.length > 0 ? (
        <View style={styles.field}>
          <Text style={styles.label}>Son kayıtlar</Text>
          <View style={styles.chips}>
            {recent.map(log => (
              <Chip
                key={`${log.module}:${log.label}`}
                icon={iconOf(log.module)}
                label={log.label}
                onPress={() => onPick(stepFor(log))}
              />
            ))}
          </View>
        </View>
      ) : null}
      <View style={styles.field}>
        <Text style={styles.label}>Ne yaptın?</Text>
        <View style={styles.grid}>
          {modules.map(entry => (
            <AreaTile
              key={entry.key}
              title={entry.title}
              icon={entry.icon}
              color={entry.color}
              tint={entry.tint}
              onPress={() => onPick({ kind: entry.key } as Step)}
            />
          ))}
          <AreaTile
            title="Genel"
            icon="create-outline"
            color={mobileTheme.colors.primary}
            tint={mobileTheme.colors.primarySoft}
            onPress={() => onPick({ kind: "general" })}
          />
        </View>
      </View>
    </View>
  );
}

type AreaTileProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  tint: string;
  onPress: () => void;
};

function AreaTile({ title, icon, color, tint, onPress }: AreaTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} kaydı gir`}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={[styles.icon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text numberOfLines={1} style={styles.tileTitle}>
        {title}
      </Text>
    </Pressable>
  );
}

function StepForm({
  step,
  onPick,
  onDone,
}: {
  step: Exclude<Step, { kind: "menu" }>;
  onPick: (step: Step) => void;
  onDone: (message: string) => void;
}) {
  switch (step.kind) {
    case "exams":
      return <ExamQuickLog initialTopic={step.topic} onDone={onDone} />;
    case "library":
      return step.bookId ? (
        <BookQuickLog bookId={step.bookId} onDone={onDone} />
      ) : (
        <BookPicker onPick={bookId => onPick({ kind: "library", bookId })} />
      );
    case "sports":
      return <SportQuickLog template={step.template} onDone={onDone} />;
    case "language":
      return step.profile ? (
        <LanguageQuickLog profile={step.profile} onDone={onDone} />
      ) : (
        <LanguagePicker onPick={profile => onPick({ kind: "language", profile })} />
      );
    case "general":
      return <GeneralQuickLog onDone={onDone} />;
  }
}

function ExamQuickLog({
  initialTopic,
  onDone,
}: {
  initialTopic: TopicTarget | undefined;
  onDone: (message: string) => void;
}) {
  const preferences = useExamPreferences();
  const examType = preferences.data?.active ?? null;
  if (!preferences.data) return <Text style={styles.hint}>Sınav tercihlerin yükleniyor…</Text>;
  if (!examType) return <Text style={styles.hint}>Önce Sınav alanından hazırlandığın sınavı seç.</Text>;
  return <ExamTopicLog examType={examType} initialTopic={initialTopic} onDone={onDone} />;
}

type ExamTopicLogProps = {
  examType: ExamKind;
  initialTopic: TopicTarget | undefined;
  onDone: (message: string) => void;
};

function ExamTopicLog({ examType, initialTopic, onDone }: ExamTopicLogProps) {
  const curriculum = useExamCurriculum(examType);
  const sessions = useExamSessions();
  const remember = useRememberRecentLog();
  const [topic, setTopic] = useState<TopicTarget | null>(initialTopic ?? null);
  const [carryOver, setCarryOver] = useState<LogCarryOver | undefined>();

  if (!topic) {
    if (!curriculum.data)
      return <Text style={styles.hint}>{curriculum.isError ? "Konular alınamadı." : "Konular yükleniyor…"}</Text>;
    return (
      <View style={styles.field}>
        <Text style={styles.label}>Hangi konuyu çalıştın?</Text>
        <TopicPicker subjects={curriculum.data} sessions={sessions.data ?? []} onPick={setTopic} />
      </View>
    );
  }
  return (
    <TopicLogForm
      key={topic.id}
      examType={examType}
      topic={topic}
      {...(carryOver ? { carryOver } : {})}
      onSaved={(session, again, next) => {
        remember.mutate({ module: "exams", label: `${topic.subjectName} · ${topic.name}`, examType, topic });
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

function BookPicker({ onPick }: { onPick: (bookId: string) => void }) {
  const library = useLibrarySummary();
  if (!library.data)
    return <Text style={styles.hint}>{library.isError ? "Kitaplar alınamadı." : "Kitaplar yükleniyor…"}</Text>;
  // Okunan kitaplar başta; bitenler kayıt almaz.
  const books = library.data.books
    .filter(book => book.status !== BOOK_STATUS.done)
    .sort((a, b) => Number(b.status === BOOK_STATUS.reading) - Number(a.status === BOOK_STATUS.reading));
  if (books.length === 0)
    return <Text style={styles.hint}>Kitaplığında okunacak kitap yok. Kitap alanından ekleyebilirsin.</Text>;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Hangi kitabı okudun?</Text>
      {books.map(book => (
        <ListRow
          key={book.id}
          title={book.title}
          subtitle={`${book.currentPage}/${book.totalPages} sayfa`}
          icon="book-outline"
          onPress={() => onPick(book.id)}
        />
      ))}
    </View>
  );
}

function BookQuickLog({ bookId, onDone }: { bookId: string; onDone: (message: string) => void }) {
  const library = useLibrarySummary();
  const remember = useRememberRecentLog();
  const book = library.data?.books.find(item => item.id === bookId);
  if (!library.data)
    return <Text style={styles.hint}>{library.isError ? "Kitaplar alınamadı." : "Kitaplar yükleniyor…"}</Text>;
  if (!book) return <Text style={styles.hint}>Bu kitap artık kitaplığında yok.</Text>;
  return (
    <ProgressForm
      book={book}
      onSaved={message => {
        remember.mutate({ module: "library", label: book.title, bookId: book.id });
        onDone(message);
      }}
    />
  );
}

function SportQuickLog({
  template,
  onDone,
}: {
  template: QuickTemplate | undefined;
  onDone: (message: string) => void;
}) {
  const remember = useRememberRecentLog();
  return (
    <SportLogForm
      {...(template ? { template } : {})}
      onSaved={session => {
        const saved: QuickTemplate = {
          branch: session.branch,
          durationMinutes: session.durationMinutes,
          distanceKm: session.distanceKm,
        };
        remember.mutate({
          module: "sports",
          label: `${session.branch} · ${session.durationMinutes} dk`,
          template: saved,
        });
        onDone(`${session.branch} kaydedildi.`);
      }}
    />
  );
}

function LanguagePicker({ onPick }: { onPick: (profile: { code: string; name: string }) => void }) {
  const profiles = useLanguageProfiles();
  if (!profiles.data)
    return <Text style={styles.hint}>{profiles.isError ? "Diller alınamadı." : "Diller yükleniyor…"}</Text>;
  if (profiles.data.length === 0)
    return <Text style={styles.hint}>Henüz dil eklemedin. Dil alanından ekleyebilirsin.</Text>;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Hangi dilde çalıştın?</Text>
      {profiles.data.map(profile => (
        <ListRow
          key={profile.id}
          title={`${profile.flag} ${profile.languageName}`}
          subtitle={profile.currentLevel}
          onPress={() => onPick({ code: profile.languageCode, name: profile.languageName })}
        />
      ))}
    </View>
  );
}

function LanguageQuickLog({
  profile,
  onDone,
}: {
  profile: { code: string; name: string };
  onDone: (message: string) => void;
}) {
  const remember = useRememberRecentLog();
  return (
    <PracticeLogForm
      languageCode={profile.code}
      languageName={profile.name}
      initialSkill="reading"
      onSaved={message => {
        remember.mutate({
          module: "language",
          label: profile.name,
          languageCode: profile.code,
          languageName: profile.name,
        });
        onDone(message);
      }}
    />
  );
}

type GeneralDuration = "0" | "15" | "30" | "60";

const GENERAL_DURATIONS: { value: GeneralDuration; label: string }[] = [
  { value: "0", label: "Süresiz" },
  { value: "15", label: "15 dk" },
  { value: "30", label: "30 dk" },
  { value: "60", label: "1 sa" },
];

/** Alana ait olmayan iş: bugünün planına tamamlanmış olarak eklenir, Gün akışında görünür. */
function GeneralQuickLog({ onDone }: { onDone: (message: string) => void }) {
  const todayKey = logicalDayKey(new Date());
  const plan = useDayPlan(todayKey) ?? createEmptyDayPlan();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState<GeneralDuration>("0");
  const [submitted, setSubmitted] = useState(false);
  const trimmed = title.trim();

  const save = () => {
    setSubmitted(true);
    if (!trimmed) return;
    const now = new Date();
    const end = now.getHours() * 60 + now.getMinutes();
    const minutes = Number(duration);
    // Süre verildiyse iş şimdi bitmiş sayılır; gece yarısını aşan süre günün başına kırpılır.
    const timed = minutes > 0 ? { start: formatClock(Math.max(0, end - minutes)), end: formatClock(end) } : {};
    void planActions.addBlock(todayKey, { title: trimmed, category: "Genel", done: true, ...timed });
    onDone(`“${trimmed}” bugüne eklendi.`);
  };

  return (
    <View style={styles.section}>
      <TextField
        label="Ne yaptın?"
        value={title}
        onChangeText={setTitle}
        placeholder="Örn. Oda düzenleme"
        returnKeyType="done"
        onSubmitEditing={save}
        {...(submitted && !trimmed ? { error: "Kısa bir başlık yaz." } : {})}
      />
      <View style={styles.field}>
        <Text style={styles.label}>Ne kadar sürdü?</Text>
        <SegmentedControl options={GENERAL_DURATIONS} value={duration} onChange={setDuration} />
      </View>
      <Text style={styles.hint}>
        {plan.activities.length > 0
          ? "Bugünün akışına tamamlanmış olarak eklenir."
          : "Bugünün ilk kaydı olarak akışa eklenir."}
      </Text>
      <Button label="Kaydet" onPress={save} />
    </View>
  );
}

function stepFor(log: RecentLog): Step {
  switch (log.module) {
    case "exams":
      return { kind: "exams", topic: log.topic };
    case "library":
      return { kind: "library", bookId: log.bookId };
    case "sports":
      return { kind: "sports", template: log.template };
    case "language":
      return { kind: "language", profile: { code: log.languageCode, name: log.languageName } };
  }
}

function iconOf(module: RecentLog["module"]): keyof typeof Ionicons.glyphMap {
  return moduleCatalog.find(entry => entry.key === module)?.icon ?? "time-outline";
}

const styles = themedStyles(() => ({
  section: { gap: 16 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    flexBasis: "30%",
    flexGrow: 1,
    minHeight: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  pressed: { opacity: 0.75 },
  icon: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  tileTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
}));
