import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

interface ThoughtItem {
  id: string;
  text: string;
  tag: "Fikir" | "Görev" | "Hatırlatıcı";
  timestamp: string;
}

const INITIAL_THOUGHTS: ThoughtItem[] = [
  {
    id: "1",
    text: "Mobil push bildirimlerinde sessiz saatler ayarı eklenmeli mi?",
    tag: "Fikir",
    timestamp: "11:42",
  },
  {
    id: "2",
    text: "Kütüphane kitabını perşembe günü teslim etmeyi unutma",
    tag: "Hatırlatıcı",
    timestamp: "09:15",
  },
];

export function TodayQuickVoiceThoughtCard() {
  const [thoughts, setThoughts] = useState<ThoughtItem[]>(INITIAL_THOUGHTS);
  const [inputText, setInputText] = useState("");
  const [selectedTag, setSelectedTag] = useState<"Fikir" | "Görev" | "Hatırlatıcı">("Fikir");

  const handleAddThought = () => {
    if (!inputText.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const newThought: ThoughtItem = {
      id: Date.now().toString(),
      text: inputText.trim(),
      tag: selectedTag,
      timestamp: timeStr,
    };
    setThoughts([newThought, ...thoughts]);
    setInputText("");
  };

  const handleDeleteThought = (id: string) => {
    setThoughts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="bulb-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Zihin Boşaltma & Hızlı Not (Braindump)</Text>
            <Text style={styles.cardSubtitle}>Odağını bölmeden aklına gelenleri kaydet</Text>
          </View>
        </View>
      </View>

      {/* Giriş Alanı */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Aklına ne geldi? Hızlıca yaz..."
          placeholderTextColor={mobileTheme.colors.textMuted}
          value={inputText}
          onChangeText={setInputText}
          returnKeyType="done"
          onSubmitEditing={handleAddThought}
        />
        <Pressable
          style={styles.addBtn}
          onPress={handleAddThought}
          accessibilityRole="button"
          accessibilityLabel="Düşünceyi ekle"
        >
          <Ionicons name="add" size={20} color={mobileTheme.colors.primary} />
        </Pressable>
      </View>

      {/* Kategori Etiketleri */}
      <View style={styles.tagSelector}>
        {(["Fikir", "Görev", "Hatırlatıcı"] as const).map(tag => {
          const isSelected = selectedTag === tag;
          return (
            <Pressable
              key={tag}
              style={[styles.tagPill, isSelected && styles.tagPillSelected]}
              onPress={() => setSelectedTag(tag)}
              accessibilityRole="button"
              accessibilityLabel={`${tag} kategorisi`}
            >
              <Text style={[styles.tagPillText, isSelected && styles.tagPillTextSelected]}>#{tag}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Kaydedilen Düşünceler */}
      <View style={styles.list}>
        {thoughts.map(item => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemContent}>
              <View style={styles.itemMetaRow}>
                <View style={styles.tagBadge}>
                  <Text style={styles.tagBadgeText}>{item.tag}</Text>
                </View>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
              </View>
              <Text style={styles.itemText}>{item.text}</Text>
            </View>

            <Pressable
              style={styles.deleteBtn}
              onPress={() => handleDeleteThought(item.id)}
              accessibilityRole="button"
              accessibilityLabel="Düşünceyi sil"
            >
              <Ionicons name="close" size={16} color={mobileTheme.colors.textMuted} />
            </Pressable>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    paddingLeft: 12,
    paddingRight: 4,
    marginBottom: 8,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: mobileTheme.colors.text,
    paddingVertical: 10,
  },
  addBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  tagSelector: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  tagPillSelected: {
    borderColor: mobileTheme.colors.primary,
    backgroundColor: mobileTheme.colors.surface,
  },
  tagPillText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  tagPillTextSelected: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  list: {
    gap: 8,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  itemContent: {
    flex: 1,
  },
  itemMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  tagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  timestamp: {
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  itemText: {
    fontSize: 12,
    lineHeight: 16,
    color: mobileTheme.colors.text,
  },
  deleteBtn: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
}));
