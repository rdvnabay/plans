import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Modal, Pressable, Text, TextInput, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { EventUrgency, UpcomingEventItem, UpcomingEventType } from "../types";

type UpcomingEventCreateSheetProps = {
  visible: boolean;
  onClose: () => void;
  onAdd: (event: UpcomingEventItem) => void;
};

const TYPE_OPTIONS: { type: UpcomingEventType; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { type: "general", label: "Genel Olay", icon: "sparkles-outline" },
  { type: "bill", label: "Fatura", icon: "receipt-outline" },
  { type: "homework", label: "Ödev", icon: "document-text-outline" },
  { type: "exam", label: "Sınav", icon: "school-outline" },
  { type: "calendar", label: "Takvim", icon: "calendar-outline" },
];

export function UpcomingEventCreateSheet({ visible, onClose, onAdd }: UpcomingEventCreateSheetProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [selectedType, setSelectedType] = useState<UpcomingEventType>("general");
  const [daysAhead, setDaysAhead] = useState("2");
  const [amount, setAmount] = useState("");

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert("Eksik Bilgi", "Lütfen etkinlik için bir başlık girin.");
      return;
    }

    const days = Math.max(1, parseInt(daysAhead, 10) || 1);
    const now = new Date();
    const dueDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12, 0);

    const typeConfig = TYPE_OPTIONS.find(t => t.type === selectedType) || TYPE_OPTIONS[0];

    const urgency: EventUrgency = days <= 1 ? "critical" : days <= 3 ? "warning" : "normal";

    const newEvent: UpcomingEventItem = {
      id: `custom-${Date.now()}`,
      module:
        selectedType === "bill"
          ? "budget"
          : selectedType === "exam" || selectedType === "homework"
            ? "courses"
            : "calendar",
      type: selectedType,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      categoryLabel: typeConfig.label,
      dateLabel: `${days} gün sonra`,
      dueTimestamp: dueDate.getTime(),
      remainingText: `${days} gün kaldı`,
      urgency,
      icon: typeConfig.icon,
      amount: amount.trim() ? parseFloat(amount) : undefined,
      isCustom: true,
      isCompleted: false,
    };

    onAdd(newEvent);
    setTitle("");
    setSubtitle("");
    setAmount("");
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Yeni Yaklaşan Etkinlik Simüle Et</Text>
              <Text style={styles.headerSubtitle}>Laboratuvar ortak olay akışına deneme verisi ekle</Text>
            </View>
            <Pressable hitSlop={8} onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={mobileTheme.colors.textMuted} />
            </Pressable>
          </View>

          {/* Tür Seçimi */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Modül & Tür</Text>
            <View style={styles.typeRow}>
              {TYPE_OPTIONS.map(opt => {
                const isSelected = selectedType === opt.type;
                return (
                  <Pressable
                    key={opt.type}
                    onPress={() => setSelectedType(opt.type)}
                    style={[styles.typePill, isSelected && styles.typePillSelected]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={14}
                      color={isSelected ? mobileTheme.colors.surface : mobileTheme.colors.textMuted}
                    />
                    <Text style={[styles.typeText, isSelected && styles.typeTextSelected]}>{opt.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Başlık Girişi */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Başlık</Text>
            <TextInput
              style={styles.input}
              placeholder="Örn: Elektrik Faturası, Tarih Ödevi, Proje Teslimi"
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Alt Başlık / Açıklama */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Açıklama / Modül Notu</Text>
            <TextInput
              style={styles.input}
              placeholder="Örn: Enerjisa, 3. Ünite Özeti, Dr. Ahmet Hoca"
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={subtitle}
              onChangeText={setSubtitle}
            />
          </View>

          {/* Kalan Gün & Tutar */}
          <View style={styles.inlineRow}>
            <View style={[styles.section, { flex: 1 }]}>
              <Text style={styles.sectionLabel}>Kaç Gün Sonra?</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={daysAhead}
                onChangeText={setDaysAhead}
                placeholder="2"
                placeholderTextColor={mobileTheme.colors.textMuted}
              />
            </View>

            {selectedType === "bill" && (
              <View style={[styles.section, { flex: 1 }]}>
                <Text style={styles.sectionLabel}>Tutar (₺)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="350"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                />
              </View>
            )}
          </View>

          {/* Kaydet Butonu */}
          <Pressable style={styles.submitBtn} onPress={handleSave}>
            <Ionicons name="checkmark" size={18} color={mobileTheme.colors.surface} />
            <Text style={styles.submitBtnText}>Akışa Ekle</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: mobileTheme.colors.surface,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    padding: mobileTheme.spacing.md,
    gap: 14,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  closeBtn: {
    padding: 4,
  },
  section: {
    gap: 6,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  typePillSelected: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  typeText: {
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  typeTextSelected: {
    color: mobileTheme.colors.surface,
  },
  input: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  inlineRow: {
    flexDirection: "row",
    gap: 12,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primary,
    paddingVertical: 12,
    borderRadius: mobileTheme.radius.md,
    marginTop: 4,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: mobileTheme.colors.surface,
  },
}));
