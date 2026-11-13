import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { formatClock, logicalDayKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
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

const categories: readonly {
  value: Category;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: "Genel", icon: "apps-outline" },
  { value: "Kitap", icon: "book-outline" },
  { value: "Sınav", icon: "school-outline" },
  { value: "Spor", icon: "fitness-outline" },
  { value: "Dil", icon: "language-outline" },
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

export function PlanQuickAddLabScreen() {
  const [category, setCategory] = useState<Category>("Kitap");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>("book-read");
  const [duration, setDuration] = useState<number | null>(30);
  const [startMode, setStartMode] = useState<"now" | "later">("now");
  const [scheduledStart, setScheduledStart] = useState<number>(18 * 60);
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const visibleTemplates = useMemo(
    () => templates.filter(template => template.category === category),
    [category]
  );
  const selectedTemplate = templates.find(template => template.id === selectedTemplateId) ?? null;
  const planTitle = customMode ? customTitle.trim() : selectedTemplate?.title ?? "";

  const selectCategory = (value: Category) => {
    setCategory(value);
    setCustomMode(false);
    setCustomTitle("");
    const firstTemplate = templates.find(template => template.category === value);
    setSelectedTemplateId(firstTemplate?.id ?? null);
    setDuration(firstTemplate?.duration ?? 30);
  };

  const selectTemplate = (template: PlanTemplate) => {
    setSelectedTemplateId(template.id);
    setDuration(template.duration);
    setCustomMode(false);
    setCustomTitle("");
  };

  const savePlan = () => {
    if (!planTitle) return;

    const start = startMode === "now" ? getCurrentMinutes() : scheduledStart;
    const calculatedEnd = duration === null ? undefined : start + duration;
    const end = calculatedEnd !== undefined && calculatedEnd < 24 * 60 ? calculatedEnd : undefined;

    void planActions.addBlock(logicalDayKey(new Date()), {
      title: planTitle,
      category,
      start: formatClock(start),
      ...(end !== undefined ? { end: formatClock(end) } : {}),
    });

    setSavedMessage(
      startMode === "now"
        ? `“${planTitle}” başlangıç saati şimdi olacak şekilde bugünün planına eklendi.`
        : `“${planTitle}” bugünün planına eklendi.`
    );
    setCustomMode(false);
    setCustomTitle("");
  };

  return (
    <Screen>
      <ScreenHeader
        title="Hızlı plan ekle"
        subtitle="Bir alan seç, hazır bir adımla hemen başla."
        showBack
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Hangi alana zaman ayıracaksın?</Text>
        <View style={styles.chipRow}>
          {categories.map(item => (
            <Chip
              key={item.value}
              label={item.value}
              icon={item.icon}
              selected={category === item.value}
              onPress={() => selectCategory(item.value)}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>2. Hazır bir plan seç</Text>
          <Text style={styles.sectionHint}>İstersen ayrıntıları değiştirebilirsin.</Text>
        </View>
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
                {selected ? (
                  <Ionicons name="checkmark-circle" size={21} color={mobileTheme.colors.primary} />
                ) : (
                  <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
                )}
              </Pressable>
            );
          })}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: customMode }}
          onPress={() => {
            setCustomMode(true);
            setSelectedTemplateId(null);
          }}
          style={[styles.customPlanButton, customMode && styles.customPlanButtonSelected]}
        >
          <Ionicons name="create-outline" size={19} color={mobileTheme.colors.primary} />
          <Text style={styles.customPlanText}>Kendi planımı yaz</Text>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </Pressable>

        {customMode ? (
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
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>3. Ne kadar zaman ayıracaksın?</Text>
        <View style={styles.chipRow}>
          {durationOptions.map(value => (
            <Chip
              key={value ?? "flexible"}
              label={value === null ? "Süresiz" : `${value} dk`}
              selected={duration === value}
              onPress={() => setDuration(value)}
            />
          ))}
        </View>
        <Text style={styles.sectionHint}>
          {duration === null
            ? "Bitiş saati belirlenmeyecek."
            : `${duration} dakika seçildiğinde bitiş saati otomatik hesaplanır.`}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>4. Ne zaman başlayacaksın?</Text>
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
          <Text style={styles.summaryTitle}>{planTitle || "Planını seç"}</Text>
          <Text style={styles.summaryDescription}>
            {category}
            {" · "}
            {startMode === "now" ? "Şimdi" : formatClock(scheduledStart)}
            {" · "}
            {duration === null ? "Süresiz" : `${duration} dk`}
          </Text>
        </View>
      </View>

      <Button
        label={startMode === "now" ? "Şimdi başlat" : "Plana ekle"}
        onPress={savePlan}
        disabled={!planTitle}
      />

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
    </Screen>
  );
}

const styles = themedStyles(() => ({
  section: { gap: 12 },
  sectionHeading: { gap: 3 },
  sectionTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  sectionHint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  templateList: { gap: 8 },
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
  templateIconSelected: { backgroundColor: mobileTheme.colors.surface },
  templateCopy: { flex: 1, gap: 3 },
  templateTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  templateDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.72 },
  customPlanButton: {
    minHeight: 48,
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
