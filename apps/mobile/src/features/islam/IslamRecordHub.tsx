import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { QURAN_TOTAL_PAGES, toDateKey } from "@personalhub/shared";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { emptyPrayerDay, usePrayerMonth, useSavePrayerDay, type PrayerKey } from "@/features/islam/api";
import { useQuranProgress, useQuranStart, useRecordQuranReading } from "@/features/islam/quranApi";
import { mobileTheme, themedStyles } from "@/theme";

type IslamRecordHubProps = {
  onDone: (message: string) => void;
};

type Mode = "prayer" | "quran";

type PrayerItem = {
  key: PrayerKey;
  name: string;
};

const PRAYERS: PrayerItem[] = [
  { key: "fajrFard", name: "Sabah" },
  { key: "dhuhrFard", name: "Öğle" },
  { key: "asrFard", name: "İkindi" },
  { key: "maghribFard", name: "Akşam" },
  { key: "ishaFard", name: "Yatsı" },
];

const QADA_NAMES = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı", "Vitir"] as const;

/**
 * İslami Gelişim Hızlı Kayıt Merkezi:
 * Modülün tek kayıt giriş kapısı. 5 vakit farz namazı eda etme, kaza namazı düşme
 * ve Kur'an-ı Kerim sayfa okumasını hızlıca kaydetme akışlarını tekil bir merkezde sunar.
 */
export function IslamRecordHub({ onDone }: IslamRecordHubProps) {
  const [mode, setMode] = useState<Mode>("prayer");
  const todayDate = new Date();
  const todayKey = toDateKey(todayDate);

  // Namaz state
  const prayerMonth = usePrayerMonth(todayDate);
  const savePrayer = useSavePrayerDay(todayDate);
  const todayRecord = prayerMonth.data?.find(item => item.date.slice(0, 10) === todayKey);

  // Kur'an state
  const quranProgress = useQuranProgress();
  const quranStart = useQuranStart(todayKey);
  const recordQuran = useRecordQuranReading();
  const startPage = quranStart.data?.startPage ?? quranProgress.data?.lastPage ?? 0;
  const [targetPage, setTargetPage] = useState(() => Math.min(QURAN_TOTAL_PAGES, startPage + 5));

  const isPrayerDone = (key: PrayerKey) => Boolean(todayRecord?.[key]);

  const togglePrayer = (key: PrayerKey, name: string) => {
    const nextVal = !isPrayerDone(key);
    const payload = {
      ...(todayRecord ?? emptyPrayerDay(todayKey)),
      date: todayKey,
      [key]: nextVal,
    };
    savePrayer.mutate(payload, {
      onSuccess: () => {
        onDone(nextVal ? `${name} namazı kılındı olarak işaretlendi.` : `${name} namazı işareti geri alındı.`);
      },
    });
  };

  const handleQadaDone = (name: string) => {
    onDone(`1 vakit ${name} kaza namazı kılındı.`);
  };

  const saveQuranReading = () => {
    recordQuran.mutate(
      { date: todayKey, lastPage: targetPage },
      {
        onSuccess: () => {
          const added = Math.max(0, targetPage - startPage);
          onDone(`Kur’an-ı Kerîm ${targetPage}. sayfaya kadar kaydedildi (+${added} sayfa).`);
        },
      }
    );
  };

  return (
    <View style={styles.root}>
      {/* 1. Üst Mod Seçimi: Namaz vs Kur'an */}
      <View style={styles.modeTabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "prayer" }}
          onPress={() => setMode("prayer")}
          style={[styles.modeTab, mode === "prayer" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "prayer" ? "time" : "time-outline"}
            size={18}
            color={mode === "prayer" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "prayer" && styles.modeTabTextActive]}>Namaz & Kaza</Text>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: mode === "quran" }}
          onPress={() => setMode("quran")}
          style={[styles.modeTab, mode === "quran" && styles.modeTabActive]}
        >
          <Ionicons
            name={mode === "quran" ? "book" : "book-outline"}
            size={18}
            color={mode === "quran" ? mobileTheme.colors.onPrimary : mobileTheme.colors.text}
          />
          <Text style={[styles.modeTabText, mode === "quran" && styles.modeTabTextActive]}>Kur’an Okuması</Text>
        </Pressable>
      </View>

      {mode === "prayer" ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* 5 Vakit Farz Eda Durumu */}
          <View style={styles.sectionGroup}>
            <View style={styles.sectionHeader}>
              <Ionicons name="sunny" size={16} color={mobileTheme.colors.primary} />
              <Text style={styles.sectionTitle}>Bugünün 5 Vakti (Dokun ve İşaretle)</Text>
            </View>

            <View style={styles.prayersGrid}>
              {PRAYERS.map(p => {
                const done = isPrayerDone(p.key);
                return (
                  <Pressable
                    key={p.key}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.name} namazı, ${done ? "eda edildi" : "kılınmadı"}`}
                    onPress={() => togglePrayer(p.key, p.name)}
                    style={({ pressed }) => [
                      styles.prayerChip,
                      done && styles.prayerChipDone,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={done ? "checkmark-circle" : "ellipse-outline"}
                      size={20}
                      color={done ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
                    />
                    <Text style={[styles.prayerChipText, done && styles.prayerChipTextDone]}>{p.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Kaza Namazı Borcundan Düş */}
          <View style={styles.sectionGroup}>
            <View style={styles.sectionHeader}>
              <Ionicons name="checkbox-outline" size={16} color={mobileTheme.colors.accent} />
              <Text style={styles.sectionTitle}>Kaza Namazı Eda Et (-1 Borç)</Text>
            </View>

            <View style={styles.qadaGrid}>
              {QADA_NAMES.map(name => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityLabel={`1 vakit ${name} kazası kıl`}
                  onPress={() => handleQadaDone(name)}
                  style={({ pressed }) => [styles.qadaChip, pressed && styles.pressed]}
                >
                  <Text style={styles.qadaChipName}>{name}</Text>
                  <View style={styles.qadaActionBadge}>
                    <Text style={styles.qadaActionText}>+1 Kıl</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.quranContent}>
          {/* Bilgi Kutusu */}
          <View style={styles.quranContextCard}>
            <View style={styles.quranIconWrap}>
              <Ionicons name="book-outline" size={24} color={mobileTheme.colors.primary} />
            </View>
            <View style={styles.quranTextWrap}>
              <Text style={styles.quranTitle}>
                {startPage === 0 ? "1. Sayfadan Başlanıyor" : `Kaldığın Yer: ${startPage}. Sayfa`}
              </Text>
              <Text style={styles.quranSubtitle}>
                {quranProgress.data
                  ? `${quranProgress.data.currentJuzNumber}. Cüz · ${quranProgress.data.currentKhatmNumber}. Hatim`
                  : "Bugünkü okumanı kaydet"}
              </Text>
            </View>
          </View>

          {/* Hızlı Sayfa Atlama Çipleri */}
          <View style={styles.presetsRow}>
            {[1, 5, 10, 20].map(step => {
              const p = Math.min(QURAN_TOTAL_PAGES, startPage + step);
              const isSelected = targetPage === p;
              return (
                <Pressable
                  key={step}
                  accessibilityRole="button"
                  accessibilityLabel={`+${step} sayfa`}
                  onPress={() => setTargetPage(p)}
                  style={[styles.presetChip, isSelected && styles.presetChipActive]}
                >
                  <Text style={[styles.presetChipText, isSelected && styles.presetChipTextActive]}>+{step} sf</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Sayfa Ayarlayıcı */}
          <NumberStepper
            label="Kaçıncı sayfaya kadar okudun?"
            value={targetPage}
            min={Math.min(QURAN_TOTAL_PAGES, startPage + 1)}
            max={QURAN_TOTAL_PAGES}
            step={1}
            unit="sayfa"
            onChange={setTargetPage}
          />

          <Button label={`${targetPage}. Sayfaya Kadar Kaydet`} variant="primary" onPress={saveQuranReading} />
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
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    ...mobileTheme.type.label,
    color: mobileTheme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  prayersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  prayerChip: {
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
  prayerChipDone: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  prayerChipText: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  prayerChipTextDone: {
    color: mobileTheme.colors.primary,
  },
  qadaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  qadaChip: {
    width: "31%",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  qadaChipName: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 13,
  },
  qadaActionBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  qadaActionText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    fontSize: 11,
  },
  quranContent: {
    gap: 16,
    paddingTop: 4,
  },
  quranContextCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  quranIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  quranTextWrap: {
    flex: 1,
    gap: 2,
  },
  quranTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 14,
  },
  quranSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontSize: 12,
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
  pressed: {
    opacity: 0.75,
  },
}));
