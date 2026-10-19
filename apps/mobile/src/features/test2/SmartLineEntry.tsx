import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { areaMeta, areas, AreaBadge, newId, type Entry, type EntryArea, type EntryMode, type EntryUnit } from "@/features/test2/entryKit";
import { mobileTheme, themedStyles } from "@/theme";

type Parsed = { area: EntryArea; item: string; amount: number | null; unit: EntryUnit; mode: EntryMode; when?: string };

const lower = (value: string) => value.toLocaleLowerCase("tr-TR");

const DAY_PARTS: Record<string, string> = { sabah: "09:00", öğlen: "13:00", akşam: "20:00", gece: "22:00" };

/**
 * Yazılanı plan/kayıt alanlarına çevirir: "20 sayfa Sapiens akşam" → Kitap · Sapiens · 20 sayfa · Plan 20:00.
 * Gelecek bir saat ya da "yarın" plan, aksi hâlde kayıt sayılır.
 */
function parse(text: string): Parsed | null {
  const raw = lower(text.trim());
  if (!raw) return null;

  const amountMatch = raw.match(/(\d+)\s*(sayfa|soru|dk|dakika|saat|sa)(?![a-zçğıöşü])/);
  let amount = amountMatch ? Number(amountMatch[1]) : null;
  let unit: EntryUnit | null = null;
  if (amountMatch) {
    const word = amountMatch[2];
    unit = word === "sayfa" ? "sayfa" : word === "soru" ? "soru" : "dk";
    if ((word === "saat" || word === "sa") && amount !== null) amount *= 60;
  }

  const known = areas.flatMap(area => area.items.map(item => ({ area: area.key, item }))).find(candidate => raw.includes(lower(candidate.item)));
  const area: EntryArea = known?.area ?? (unit === "sayfa" ? "library" : unit === "soru" ? "exams" : raw.includes("kitap") ? "library" : "general");

  const tomorrow = raw.includes("yarın");
  const clock = raw.match(/(\d{1,2})[:.](\d{2})/);
  const part = Object.keys(DAY_PARTS).find(word => raw.includes(word));
  const time = clock ? `${clock[1].padStart(2, "0")}:${clock[2]}` : part ? DAY_PARTS[part] : null;
  const now = new Date();
  const nowText = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const future = tomorrow || (time !== null && time > nowText);

  // Genel işte başlık, sayılar ve zaman sözcükleri ayıklanmış metindir.
  const leftover = text
    .replace(/(\d+)\s*(sayfa|soru|dk|dakika|saat|sa)/i, "")
    .replace(/\d{1,2}[:.]\d{2}/, "")
    .replace(/yarın|sabah|öğlen|akşam|gece/gi, "")
    .trim();
  const item = known?.item ?? (leftover || areaMeta(area).label);

  return {
    area,
    item,
    amount,
    unit: unit ?? areaMeta(area).unit,
    mode: future ? "plan" : "log",
    when: future ? `${tomorrow ? "Yarın" : "Bugün"} ${time ?? "gün içinde"}` : undefined,
  };
}

const SUGGESTIONS = ["20 sayfa Sapiens", "30 dk koşu", "40 soru türev", "Yarın 07:30 koşu 45 dk", "Akşam 15 dk İngilizce okuma"];

/**
 * Tasarım A · Akıllı satır (Todoist hızlı ekle / mesaj yazma): tek satır yazılır, uygulama alan, miktar ve
 * zamanı kendisi ayıklar ve çip olarak gösterir. Kayıt mı plan mı zamandan anlaşılır; çipe dokunup değiştirilir.
 */
export function SmartLineEntry({ onAdd }: { onAdd: (entry: Entry) => void }) {
  const [text, setText] = useState("");
  const [modeOverride, setModeOverride] = useState<EntryMode | null>(null);
  const parsed = parse(text);
  const mode = modeOverride ?? parsed?.mode ?? "log";
  const ready = parsed !== null && parsed.amount !== null;

  const submit = () => {
    if (!parsed || parsed.amount === null) return;
    onAdd({ id: newId(), mode, area: parsed.area, item: parsed.item, amount: parsed.amount, unit: parsed.unit, when: mode === "plan" ? (parsed.when ?? "Bugün gün içinde") : undefined });
    setText("");
    setModeOverride(null);
  };

  return (
    <View style={styles.stack}>
      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Ne yaptın ya da ne yapacaksın?"
          value={text}
          onChangeText={value => {
            setText(value);
            setModeOverride(null);
          }}
          onSubmitEditing={submit}
          placeholder="ör. 20 sayfa Sapiens"
          placeholderTextColor={mobileTheme.colors.textMuted}
          returnKeyType="send"
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ekle"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={submit}
          style={[styles.send, !ready && styles.sendDisabled]}
        >
          <Ionicons name="arrow-up" size={22} color={mobileTheme.colors.onPrimary} />
        </Pressable>
      </View>

      {parsed ? (
        <View style={styles.tokens}>
          <View style={styles.token}>
            <AreaBadge area={parsed.area} size={22} />
            <Text style={styles.tokenText}>{parsed.item}</Text>
          </View>
          <View style={[styles.token, parsed.amount === null && styles.tokenMissing]}>
            <Text style={styles.tokenText}>{parsed.amount === null ? `kaç ${parsed.unit}?` : `${parsed.amount} ${parsed.unit}`}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${mode === "plan" ? "Plan" : "Yaptım"}. Değiştirmek için dokun`}
            onPress={() => setModeOverride(mode === "plan" ? "log" : "plan")}
            hitSlop={{ top: 6, bottom: 6 }}
            style={[styles.token, mode === "plan" ? styles.tokenPlan : styles.tokenLog]}
          >
            <Ionicons name={mode === "plan" ? "calendar-outline" : "checkmark"} size={14} color={mode === "plan" ? mobileTheme.colors.primaryDeep : mobileTheme.colors.onPrimary} />
            <Text style={[styles.tokenText, mode === "log" && styles.tokenTextLog]}>{mode === "plan" ? (parsed.when ?? "Plan · bugün") : "Yaptım · az önce"}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.tokens}>
          {SUGGESTIONS.map(suggestion => (
            <Pressable key={suggestion} accessibilityRole="button" onPress={() => setText(suggestion)} style={styles.suggestion}>
              <Text style={styles.suggestionText}>{suggestion}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 12 },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 16,
    paddingRight: 6,
    minHeight: 56,
    borderRadius: mobileTheme.radius.xl,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  input: { ...mobileTheme.type.body, flex: 1, minHeight: mobileTheme.touchTarget.min, color: mobileTheme.colors.text },
  send: { width: mobileTheme.touchTarget.min, height: mobileTheme.touchTarget.min, alignItems: "center", justifyContent: "center", borderRadius: 24, backgroundColor: mobileTheme.colors.primary },
  sendDisabled: { opacity: 0.35 },
  tokens: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  token: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  tokenMissing: { borderWidth: 1.5, borderStyle: "dashed", borderColor: mobileTheme.colors.warning, backgroundColor: mobileTheme.colors.surface },
  tokenPlan: { backgroundColor: mobileTheme.colors.primarySoft },
  tokenLog: { backgroundColor: mobileTheme.colors.success },
  tokenText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  tokenTextLog: { color: mobileTheme.colors.onPrimary },
  suggestion: { minHeight: mobileTheme.touchTarget.min, justifyContent: "center", paddingHorizontal: 14, borderRadius: mobileTheme.radius.full, borderWidth: 1, borderColor: mobileTheme.colors.border },
  suggestionText: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));
