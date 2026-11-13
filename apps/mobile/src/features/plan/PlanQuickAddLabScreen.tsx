import { useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { formatClock, logicalDayKey } from "@personalhub/shared";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { planActions } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type PrototypeId = "quick" | "templates" | "time" | "goal" | "guided";
type Category = "Genel" | "Kitap" | "Sınav" | "Spor" | "Dil";

type Prototype = {
  id: PrototypeId;
  number: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
};

const prototypes: readonly Prototype[] = [
  {
    id: "quick",
    number: "01",
    title: "Hızlı ekle",
    description: "Başlık, kategori ve saat. Tek ekranda, minimum adım.",
    icon: "flash-outline",
    accent: mobileTheme.colors.primary,
  },
  {
    id: "templates",
    number: "02",
    title: "Şablonlardan başla",
    description: "Hazır planlardan birini seç, yalnızca gerekli kısmı değiştir.",
    icon: "grid-outline",
    accent: mobileTheme.colors.info,
  },
  {
    id: "time",
    number: "03",
    title: "Zaman odaklı",
    description: "Önce günün uygun saatini belirle, sonra ne yapacağını yaz.",
    icon: "time-outline",
    accent: mobileTheme.colors.success,
  },
  {
    id: "goal",
    number: "04",
    title: "Hedef odaklı",
    description: "Alanını ve küçük hedefini seçerek planını somutlaştır.",
    icon: "flag-outline",
    accent: mobileTheme.colors.warning,
  },
  {
    id: "guided",
    number: "05",
    title: "Adım adım",
    description: "Kısa bir yönlendirmeyle planı parçalara ayır.",
    icon: "trail-sign-outline",
    accent: mobileTheme.colors.secondary,
  },
];

const categories: readonly { value: Category; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "Genel", icon: "create-outline" },
  { value: "Kitap", icon: "book-outline" },
  { value: "Sınav", icon: "school-outline" },
  { value: "Spor", icon: "fitness-outline" },
  { value: "Dil", icon: "language-outline" },
];

const templates: readonly { title: string; category: Category; icon: keyof typeof Ionicons.glyphMap; detail: string }[] = [
  { title: "Kitap oku", category: "Kitap", icon: "book-outline", detail: "20 sayfa · 30 dk" },
  { title: "Konu tekrarı", category: "Sınav", icon: "school-outline", detail: "40 soru · 45 dk" },
  { title: "Yürüyüş yap", category: "Spor", icon: "walk-outline", detail: "30 dk · hafif tempo" },
  { title: "Dil pratiği", category: "Dil", icon: "chatbubbles-outline", detail: "15 dk · konuşma" },
  { title: "Güne hazırlan", category: "Genel", icon: "sunny-outline", detail: "Günlük rutin" },
  { title: "Proje üzerinde çalış", category: "Genel", icon: "laptop-outline", detail: "45 dk · odaklan" },
];

const timeOptions = [
  { label: "Sabah", time: 9 * 60, detail: "09:00" },
  { label: "Öğle", time: 13 * 60, detail: "13:00" },
  { label: "Akşam", time: 18 * 60, detail: "18:00" },
  { label: "Esnek", time: null, detail: "Saat yok" },
] as const;

const durations = [15, 30, 45, 60] as const;

export function PlanQuickAddLabScreen() {
  const [active, setActive] = useState<PrototypeId | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Genel");
  const [start, setStart] = useState<number | null>(9 * 60);
  const [duration, setDuration] = useState(30);
  const [target, setTarget] = useState(20);
  const [guidedStep, setGuidedStep] = useState<1 | 2>(1);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const selectedPrototype = useMemo(
    () => prototypes.find(item => item.id === active) ?? null,
    [active]
  );

  const openPrototype = (id: PrototypeId) => {
    setTitle("");
    setCategory("Genel");
    setStart(9 * 60);
    setDuration(30);
    setTarget(20);
    setGuidedStep(1);
    setActive(id);
  };

  const chooseTemplate = (item: (typeof templates)[number]) => {
    setTitle(item.title);
    setCategory(item.category);
    if (item.category === "Spor") setDuration(30);
    else if (item.category === "Kitap") setDuration(30);
    else if (item.category === "Sınav") setDuration(45);
    else setDuration(30);
  };

  const savePlan = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const targetValue =
      category === "Kitap"
        ? { unit: "pages" as const, value: target }
        : category === "Sınav"
          ? { unit: "questions" as const, value: target }
          : undefined;

    void planActions.addBlock(logicalDayKey(new Date()), {
      title: cleanTitle,
      category,
      ...(start !== null
        ? {
            start: formatClock(start),
            end: formatClock(Math.min(start + duration, 23 * 60 + 59)),
          }
        : {}),
      ...(targetValue ? { target: targetValue } : {}),
    });

    setSavedMessage(`“${cleanTitle}” bugünün planına eklendi.`);
    setActive(null);
  };

  const renderCategoryPicker = () => (
    <View style={styles.chipRow}>
      {categories.map(item => (
        <Chip
          key={item.value}
          label={item.value}
          icon={item.icon}
          selected={category === item.value}
          onPress={() => setCategory(item.value)}
        />
      ))}
    </View>
  );

  const renderTitleInput = (placeholder = "Örn. Kitap oku, yürüyüş yap…") => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>Planın adı</Text>
      <TextInput
        accessibilityLabel="Planın adı"
        value={title}
        onChangeText={setTitle}
        placeholder={placeholder}
        placeholderTextColor={mobileTheme.colors.textMuted}
        returnKeyType="done"
        maxLength={100}
        style={styles.input}
      />
    </View>
  );

  const renderTimePicker = () => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>Ne zaman?</Text>
      <View style={styles.chipRow}>
        {timeOptions.map(option => (
          <Chip
            key={option.label}
            label={option.label}
            selected={start === option.time}
            onPress={() => setStart(option.time)}
          />
        ))}
      </View>
      {start !== null ? (
        <View style={styles.durationRow}>
          <Text style={styles.muted}>Başlangıç {formatClock(start)}</Text>
          <View style={styles.chipRow}>
            {durations.map(value => (
              <Chip
                key={value}
                label={`${value} dk`}
                selected={duration === value}
                onPress={() => setDuration(value)}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );

  const renderTargetPicker = () => (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{category === "Kitap" ? "Okuma hedefi" : "Çalışma hedefi"}</Text>
      <View style={styles.chipRow}>
        {(category === "Kitap" ? [10, 20, 30, 50] : [20, 40, 60, 80]).map(value => (
          <Chip
            key={value}
            label={category === "Kitap" ? `${value} sayfa` : `${value} soru`}
            selected={target === value}
            onPress={() => setTarget(value)}
          />
        ))}
      </View>
    </View>
  );

  const renderPopup = () => {
    if (!selectedPrototype) return null;

    return (
      <Sheet
        visible
        title={selectedPrototype.title}
        onClose={() => setActive(null)}
      >
        <View style={styles.sheetIntro}>
          <View style={[styles.iconBadge, { backgroundColor: `${selectedPrototype.accent}20` }]}>
            <Ionicons name={selectedPrototype.icon} size={21} color={selectedPrototype.accent} />
          </View>
          <Text style={styles.introText}>{selectedPrototype.description}</Text>
        </View>

        {active === "quick" ? (
          <>
            {renderTitleInput("Bugün ne yapmak istiyorsun?")}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Alan</Text>
              {renderCategoryPicker()}
            </View>
            {renderTimePicker()}
            <Button label="Plana ekle" onPress={savePlan} disabled={!title.trim()} />
          </>
        ) : null}

        {active === "templates" ? (
          <>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Bir başlangıç seç</Text>
              <View style={styles.templateGrid}>
                {templates.map(item => {
                  const selected = title === item.title;
                  return (
                    <Pressable
                      key={item.title}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => chooseTemplate(item)}
                      style={[styles.templateCard, selected && styles.templateCardSelected]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={21}
                        color={selected ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
                      />
                      <Text style={styles.templateTitle}>{item.title}</Text>
                      <Text style={styles.templateDetail}>{item.detail}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            {title ? (
              <>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Plan adını düzenle</Text>
                  <TextInput value={title} onChangeText={setTitle} style={styles.input} />
                </View>
                {renderTimePicker()}
              </>
            ) : (
              <Text style={styles.helper}>Seçtiğin şablonun ayrıntılarını bir sonraki adımda düzenleyebilirsin.</Text>
            )}
            <Button label="Şablonu plana ekle" onPress={savePlan} disabled={!title.trim()} />
          </>
        ) : null}

        {active === "time" ? (
          <>
            <View style={styles.timeHero}>
              <Text style={styles.timeHeroLabel}>Günün hangi bölümü?</Text>
              <Text style={styles.timeHeroValue}>
                {start === null ? "Esnek zaman" : formatClock(start)}
              </Text>
              <Text style={styles.helper}>Önce takviminde yer aç, sonra planının adını belirle.</Text>
            </View>
            {renderTimePicker()}
            {renderTitleInput("Bu zaman diliminde ne yapacaksın?")}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Alan</Text>
              {renderCategoryPicker()}
            </View>
            <Button label="Bu zamana plan ekle" onPress={savePlan} disabled={!title.trim()} />
          </>
        ) : null}

        {active === "goal" ? (
          <>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Hangi alanda ilerlemek istiyorsun?</Text>
              {renderCategoryPicker()}
            </View>
            {category === "Kitap" || category === "Sınav" ? renderTargetPicker() : null}
            {renderTitleInput(category === "Spor" ? "Örn. 30 dakika koşu" : "Hedefine uygun bir plan adı yaz")}
            {renderTimePicker()}
            <View style={styles.goalSummary}>
              <Ionicons name="flag" size={17} color={mobileTheme.colors.primary} />
              <Text style={styles.goalSummaryText}>
                {category === "Kitap"
                  ? `Her oturumda ${target} sayfa okumayı hedefle.`
                  : category === "Sınav"
                    ? `Her oturumda ${target} soru çözmeyi hedefle.`
                    : "Küçük ve tamamlanabilir bir adım belirle."}
              </Text>
            </View>
            <Button label="Hedefi plana ekle" onPress={savePlan} disabled={!title.trim()} />
          </>
        ) : null}

        {active === "guided" ? (
          <>
            <View style={styles.stepHeader}>
              <View style={[styles.stepDot, guidedStep === 1 && styles.stepDotActive]}><Text style={styles.stepNumber}>1</Text></View>
              <View style={styles.stepLine} />
              <View style={[styles.stepDot, guidedStep === 2 && styles.stepDotActive]}><Text style={styles.stepNumber}>2</Text></View>
              <Text style={styles.stepCaption}>{guidedStep === 1 ? "Alanını seç" : "Planını tamamla"}</Text>
            </View>
            {guidedStep === 1 ? (
              <>
                <Text style={styles.guidedTitle}>Bugün hangi alana zaman ayırmak istersin?</Text>
                {renderCategoryPicker()}
                <Button label="Devam et" onPress={() => setGuidedStep(2)} />
              </>
            ) : (
              <>
                <Text style={styles.guidedTitle}>{category} için küçük bir adım belirle.</Text>
                {renderTitleInput("Yapacağın işi kısa ve net yaz")}
                {category === "Kitap" || category === "Sınav" ? renderTargetPicker() : null}
                {renderTimePicker()}
                <View style={styles.inlineActions}>
                  <Button label="Geri" variant="secondary" onPress={() => setGuidedStep(1)} block={false} />
                  <View style={styles.actionGrow}>
                    <Button label="Planı oluştur" onPress={savePlan} disabled={!title.trim()} />
                  </View>
                </View>
              </>
            )}
          </>
        ) : null}
      </Sheet>
    );
  };

  return (
    <Screen>
      <ScreenHeader
        title="Plan ekleme laboratuvarı"
        subtitle="Beş farklı hızlı ekleme deneyimini karşılaştır."
        showBack
      />
      <View style={styles.notice}>
        <Ionicons name="flask-outline" size={19} color={mobileTheme.colors.primary} />
        <Text style={styles.noticeText}>
          Bu alan prototipleri denemek içindir. Oluşturduğun planlar bugünün gerçek planına eklenir.
        </Text>
      </View>

      <View style={styles.list}>
        {prototypes.map(item => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            onPress={() => openPrototype(item.id)}
            style={({ pressed }) => [styles.prototypeCard, pressed && styles.pressed]}
          >
            <View style={[styles.prototypeIcon, { backgroundColor: `${item.accent}20` }]}>
              <Ionicons name={item.icon} size={23} color={item.accent} />
            </View>
            <View style={styles.prototypeCopy}>
              <Text style={styles.prototypeEyebrow}>PROTOTİP {item.number}</Text>
              <Text style={styles.prototypeTitle}>{item.title}</Text>
              <Text style={styles.prototypeDescription}>{item.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={19} color={mobileTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>

      {savedMessage ? (
        <View style={styles.savedNotice}>
          <Ionicons name="checkmark-circle" size={18} color={mobileTheme.colors.success} />
          <Text style={styles.savedText}>{savedMessage}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Bildirimi kapat" onPress={() => setSavedMessage(null)}>
            <Ionicons name="close" size={18} color={mobileTheme.colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      {renderPopup()}
    </Screen>
  );
}

const styles = themedStyles(() => ({
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  noticeText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  list: { gap: 12 },
  prototypeCard: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  prototypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  prototypeCopy: { flex: 1, gap: 3 },
  prototypeEyebrow: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.primary,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  prototypeTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  prototypeDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  pressed: { opacity: 0.72 },
  savedNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  savedText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  sheetIntro: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBadge: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  introText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  field: { gap: 9 },
  fieldLabel: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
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
  durationRow: { gap: 8, paddingTop: 4 },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  templateGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  templateCard: {
    width: "48%",
    minHeight: 112,
    padding: 12,
    gap: 6,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  templateCardSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  templateTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  templateDetail: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  helper: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timeHero: {
    padding: 16,
    gap: 6,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  timeHeroLabel: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  timeHeroValue: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  goalSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  goalSummaryText: { flex: 1, ...mobileTheme.type.caption, color: mobileTheme.colors.text },
  stepHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  stepDotActive: { backgroundColor: mobileTheme.colors.primary },
  stepNumber: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  stepLine: { width: 42, height: 1, backgroundColor: mobileTheme.colors.border },
  stepCaption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  guidedTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  inlineActions: { flexDirection: "row", alignItems: "center", gap: 10 },
  actionGrow: { flex: 1 },
}));
