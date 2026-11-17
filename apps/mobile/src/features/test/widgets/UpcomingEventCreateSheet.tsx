import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { mobileTheme, themedStyles } from "@/theme";
import type { UpcomingEventItem, UpcomingEventType } from "../types";
import { computeEventTiming } from "../useUpcomingEvents";

type UpcomingEventCreateSheetProps = {
  visible: boolean;
  onClose: () => void;
  onAdd: (event: UpcomingEventItem) => void;
  onLoadSamples: () => void;
  onClearAll: () => void;
};

const TYPE_OPTIONS: {
  type: UpcomingEventType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  module: "budget" | "courses" | "calendar" | "general";
}[] = [
  { type: "bill", label: "Fatura", icon: "receipt-outline", module: "budget" },
  { type: "exam", label: "Sınav", icon: "school-outline", module: "courses" },
  { type: "homework", label: "Ödev", icon: "document-text-outline", module: "courses" },
  { type: "calendar", label: "Takvim", icon: "calendar-outline", module: "calendar" },
  { type: "general", label: "Genel", icon: "sparkles-outline", module: "general" },
];

export function UpcomingEventCreateSheet({
  visible,
  onClose,
  onAdd,
  onLoadSamples,
  onClearAll,
}: UpcomingEventCreateSheetProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [selectedType, setSelectedType] = useState<UpcomingEventType>("bill");
  const [daysAhead, setDaysAhead] = useState("2");
  const [amount, setAmount] = useState("");

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      Alert.alert("Eksik Bilgi", "Lütfen etkinlik için bir başlık girin.");
      return;
    }

    const days = Math.max(1, parseInt(daysAhead, 10) || 1);
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const dueTimestamp = now + days * dayMs;

    const typeConfig = TYPE_OPTIONS.find(t => t.type === selectedType) ?? TYPE_OPTIONS[0];
    const timing = computeEventTiming(dueTimestamp);

    const parsedAmount = amount.trim() ? parseFloat(amount.replace(",", ".")) : undefined;

    const newEvent: UpcomingEventItem = {
      id: `custom-${Date.now()}`,
      module: typeConfig.module,
      type: selectedType,
      title: trimmedTitle,
      subtitle: subtitle.trim() || undefined,
      categoryLabel: typeConfig.label,
      dateLabel: timing.dateLabel,
      timeLabel: "12:00",
      dueTimestamp,
      remainingText: timing.remainingText,
      urgency: timing.urgency,
      icon: typeConfig.icon,
      amount: selectedType === "bill" ? parsedAmount : undefined,
      isCustom: true,
      isCompleted: false,
    };

    onAdd(newEvent);
    setTitle("");
    setSubtitle("");
    setAmount("");
    onClose();
  };

  const handleResetToSamples = () => {
    Alert.alert(
      "Örnek Verileri Yükle",
      "Mevcut liste yerine varsayılan örnek test verileri yüklenecek. Onaylıyor musunuz?",
      [
        { text: "Vazgeç", style: "cancel" },
        {
          text: "Yükle",
          onPress: () => {
            onLoadSamples();
            onClose();
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert("Tüm Verileri Temizle", "Ajandadaki tüm test etkinlikleri silinecek. Onaylıyor musunuz?", [
      { text: "Vazgeç", style: "cancel" },
      {
        text: "Temizle",
        style: "destructive",
        onPress: () => {
          onClearAll();
          onClose();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="none">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboardContainer}>
          <Pressable style={styles.sheet} onPress={e => e.stopPropagation()} accessibilityRole="none">
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleGroup}>
                <View style={styles.headerIconCircle}>
                  <Ionicons name="flask-outline" size={16} color={mobileTheme.colors.primary} />
                </View>
                <View>
                  <Text style={styles.headerTitle}>Test Amaçlı Etkinlik Ekle</Text>
                  <Text style={styles.headerSubtitle}>Ajanda akışına manuel test verisi girişi</Text>
                </View>
              </View>
              <Pressable
                hitSlop={8}
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Kapat"
              >
                <Ionicons name="close" size={20} color={mobileTheme.colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {/* Tür Seçimi */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Etkinlik Türü & Alanı</Text>
                <View style={styles.typeRow}>
                  {TYPE_OPTIONS.map(opt => {
                    const isSelected = selectedType === opt.type;
                    return (
                      <Pressable
                        key={opt.type}
                        onPress={() => setSelectedType(opt.type)}
                        style={[styles.typePill, isSelected && styles.typePillSelected]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={opt.label}
                      >
                        <Ionicons
                          name={opt.icon}
                          size={14}
                          color={isSelected ? mobileTheme.colors.onPrimary : mobileTheme.colors.textMuted}
                        />
                        <Text style={[styles.typeText, isSelected && styles.typeTextSelected]}>{opt.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Başlık Girişi */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Başlık *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Örn: Elektrik Faturası, Algoritma Vizesi, Dönem Ödevi"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                  value={title}
                  onChangeText={setTitle}
                  autoCapitalize="sentences"
                />
              </View>

              {/* Alt Başlık / Not */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Açıklama / Alt Başlık</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Örn: Enerjisa, 3. Ünite Özeti, Derslik D-204"
                  placeholderTextColor={mobileTheme.colors.textMuted}
                  value={subtitle}
                  onChangeText={setSubtitle}
                />
              </View>

              {/* Kalan Gün & Tutar */}
              <View style={styles.inlineRow}>
                <View style={[styles.section, styles.inlineCol]}>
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
                  <View style={[styles.section, styles.inlineCol]}>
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
              <Pressable
                style={styles.submitBtn}
                onPress={handleSave}
                accessibilityRole="button"
                accessibilityLabel="Etkinliği ajandaya kaydet"
              >
                <Ionicons name="checkmark-circle-outline" size={18} color={mobileTheme.colors.onPrimary} />
                <Text style={styles.submitBtnText}>Ajandaya Ekle</Text>
              </Pressable>

              {/* Hızlı Test Eylemleri */}
              <View style={styles.quickActionsContainer}>
                <Text style={styles.quickActionsTitle}>Hızlı Test Verisi Yönetimi</Text>
                <View style={styles.quickActionsRow}>
                  <Pressable
                    style={styles.quickBtnSecondary}
                    onPress={handleResetToSamples}
                    accessibilityRole="button"
                    accessibilityLabel="Varsayılan örnek verileri yükle"
                  >
                    <Ionicons name="refresh-outline" size={15} color={mobileTheme.colors.primary} />
                    <Text style={styles.quickBtnText}>Örnek Verileri Yükle</Text>
                  </Pressable>

                  <Pressable
                    style={styles.quickBtnDanger}
                    onPress={handleClearAll}
                    accessibilityRole="button"
                    accessibilityLabel="Tüm test verilerini temizle"
                  >
                    <Ionicons name="trash-outline" size={15} color={mobileTheme.colors.danger} />
                    <Text style={styles.quickBtnDangerText}>Tümünü Temizle</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = themedStyles(() => ({
  backdrop: {
    flex: 1,
    backgroundColor: mobileTheme.colors.scrim,
    justifyContent: "flex-end",
  },
  keyboardContainer: {
    width: "100%",
  },
  sheet: {
    backgroundColor: mobileTheme.colors.surface,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    paddingTop: mobileTheme.spacing.md,
    paddingHorizontal: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.xl,
    maxHeight: 620,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
  },
  headerTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.sm,
    flex: 1,
  },
  headerIconCircle: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  closeBtn: {
    minWidth: mobileTheme.touchTarget.min,
    minHeight: mobileTheme.touchTarget.min,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    gap: mobileTheme.spacing.md,
    paddingBottom: mobileTheme.spacing.md,
  },
  section: {
    gap: mobileTheme.spacing.xs,
  },
  sectionLabel: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textSecondary,
  },
  typeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.xs,
  },
  typePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: mobileTheme.spacing.xxs,
    paddingHorizontal: 12,
    minHeight: 38,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  typePillSelected: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  typeText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  typeTextSelected: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.onPrimary,
  },
  input: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    paddingHorizontal: mobileTheme.spacing.sm,
    minHeight: mobileTheme.touchTarget.min,
    ...mobileTheme.type.body,
    color: mobileTheme.colors.text,
  },
  inlineRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  inlineCol: {
    flex: 1,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xs,
    backgroundColor: mobileTheme.colors.primary,
    minHeight: mobileTheme.touchTarget.min,
    borderRadius: mobileTheme.radius.md,
    marginTop: mobileTheme.spacing.xs,
  },
  submitBtnText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.onPrimary,
  },
  quickActionsContainer: {
    marginTop: mobileTheme.spacing.sm,
    paddingTop: mobileTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    gap: mobileTheme.spacing.xs,
  },
  quickActionsTitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  quickBtnSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xxs,
    backgroundColor: mobileTheme.colors.primarySoft,
    minHeight: 40,
    borderRadius: mobileTheme.radius.sm,
  },
  quickBtnText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  quickBtnDanger: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: mobileTheme.spacing.xxs,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    minHeight: 40,
    borderRadius: mobileTheme.radius.sm,
  },
  quickBtnDangerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.danger,
  },
}));
