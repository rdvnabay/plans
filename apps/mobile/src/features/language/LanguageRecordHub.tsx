import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { formatDuration } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { AddLanguageForm } from "@/features/language/AddLanguageForm";
import { useRecordPractice } from "@/features/language/api";
import { SKILLS, skillMeta, type Skill } from "@/features/language/practice";
import { mobileTheme, themedStyles } from "@/theme";

type LanguageRecordHubProps = {
  profiles: LanguageProfileDto[];
  activeCode: string;
  onSelectCode: (code: string) => void;
  onDone: (message: string, sessionId: string | null) => void;
  onLanguageAdded: (code: string, name: string) => void;
};

type Mode = "practice" | "language";

const DURATION_PRESETS = [15, 30, 45, 60] as const;

/**
 * Dil Öğrenme Hızlı Kayıt Merkezi:
 * Modülün tekil kayıt giriş kapısı. 4 temel beceri için (Okuma, Dinleme, Konuşma, Yazma)
 * tek tıkla pratik kaydı ekleme ve kütüphaneye yeni dil ekleme akışlarını tekil bir merkezde sunar.
 */
export function LanguageRecordHub({
  profiles,
  activeCode,
  onSelectCode,
  onDone,
  onLanguageAdded,
}: LanguageRecordHubProps) {
  const [mode, setMode] = useState<Mode>("practice");
  const [skill, setSkill] = useState<Skill>("reading");
  const [minutes, setMinutes] = useState(25);
  const [notes, setNotes] = useState("");
  const record = useRecordPractice();

  const currentProfile = profiles.find(p => p.languageCode === activeCode) ?? profiles[0]!;
  const meta = skillMeta(skill);

  const savePractice = () => {
    record.mutate(
      {
        languageCode: currentProfile.languageCode,
        skill,
        minutes,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      },
      {
        onSuccess: id => {
          onDone(`${currentProfile.languageName} · ${meta.label} · ${formatDuration(minutes)} kaydedildi.`, id);
        },
      }
    );
  };

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: Pratik Kaydet vs. Yeni Dil */}
      <View style={styles.modeTabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "practice" }}
          onPress={() => setMode("practice")}
          style={[styles.modeTab, mode === "practice" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "practice" ? "flash" : "flash-outline"}
            size={18}
            color={mode === "practice" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "practice" && styles.modeTabTextActive]}>Pratik Kaydet</Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "language" }}
          onPress={() => setMode("language")}
          style={[styles.modeTab, mode === "language" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "language" ? "add-circle" : "add-circle-outline"}
            size={18}
            color={mode === "language" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "language" && styles.modeTabTextActive]}>Yeni Dil</Text>
        </Pressable>
      </View>

      {mode === "practice" ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Aktif Dil Seçici (Eğer birden çok dil varsa) */}
          {profiles.length > 1 ? (
            <View style={styles.sectionGroup}>
              <Text style={styles.sectionTitle}>Dil Seçimi</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.langRow}>
                {profiles.map(p => {
                  const selected = p.languageCode === currentProfile.languageCode;
                  return (
                    <Pressable
                      key={p.languageCode}
                      accessibilityRole="button"
                      accessibilityLabel={p.languageName}
                      onPress={() => onSelectCode(p.languageCode)}
                      style={[styles.langChip, selected && styles.langChipActive]}
                    >
                      <Text style={styles.langFlag}>{p.flag || "🌐"}</Text>
                      <Text style={[styles.langName, selected && styles.langNameActive]}>{p.languageName}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* Beceri Döşemeleri */}
          <View style={styles.sectionGroup}>
            <Text style={styles.sectionTitle}>Hangi Beceriyi Çalıştın?</Text>
            <View style={styles.skillsGrid}>
              {SKILLS.map(item => {
                const isSelected = item.key === skill;
                return (
                  <Pressable
                    key={item.key}
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                    onPress={() => setSkill(item.key)}
                    style={[styles.skillCard, isSelected && styles.skillCardActive]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={22}
                      color={isSelected ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                    />
                    <Text style={[styles.skillLabel, isSelected && styles.skillLabelActive]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Hızlı Süre Çipleri */}
          <View style={styles.sectionGroup}>
            <Text style={styles.sectionTitle}>Çalışma Süresi</Text>
            <View style={styles.presetsRow}>
              {DURATION_PRESETS.map(step => {
                const isSelected = minutes === step;
                return (
                  <Pressable
                    key={step}
                    accessibilityRole="button"
                    accessibilityLabel={`${step} dakika`}
                    onPress={() => setMinutes(step)}
                    style={[styles.presetChip, isSelected && styles.presetChipActive]}
                  >
                    <Text style={[styles.presetChipText, isSelected && styles.presetChipTextActive]}>{step} dk</Text>
                  </Pressable>
                );
              })}
            </View>
            <NumberStepper
              label="Özel Süre"
              value={minutes}
              min={5}
              max={240}
              step={5}
              unit="dakika"
              onChange={setMinutes}
            />
          </View>

          {/* İsteğe Bağlı Not */}
          <View style={styles.sectionGroup}>
            <Text style={styles.sectionTitle}>Ne Yaptın? (İsteğe bağlı not)</Text>
            <TextInput
              accessibilityLabel="Pratik notu"
              placeholder="Örn. Podcast dinledim, 20 yeni kelime tekrarı..."
              placeholderTextColor={mobileTheme.colors.textMuted}
              value={notes}
              onChangeText={setNotes}
              style={styles.notesInput}
              maxLength={200}
            />
          </View>

          <Button
            label={`${currentProfile.languageName} · ${meta.label} Kaydet`}
            variant="primary"
            onPress={savePractice}
          />
        </ScrollView>
      ) : (
        <View style={styles.addLangContainer}>
          <AddLanguageForm
            existing={profiles}
            onAdded={(code, name) => {
              onLanguageAdded(code, name);
              setMode("practice");
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = themedStyles(() => ({
  root: {
    gap: 16,
    paddingBottom: 16,
  },
  modeTabs: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.lg,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  modeTabActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  modeTabText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  modeTabTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 12,
  },
  sectionGroup: {
    gap: 8,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  langRow: {
    gap: 8,
    paddingVertical: 2,
  },
  langChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  langChipActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  langFlag: {
    fontSize: 16,
  },
  langName: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  langNameActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  skillsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  skillCardActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  skillLabel: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  skillLabelActive: {
    color: mobileTheme.colors.primary,
  },
  presetsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  presetChip: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  presetChipActive: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  presetChipText: {
    ...mobileTheme.type.caption,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    fontSize: 12,
  },
  presetChipTextActive: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  notesInput: {
    ...mobileTheme.type.body,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  addLangContainer: {
    paddingTop: 4,
  },
}));
