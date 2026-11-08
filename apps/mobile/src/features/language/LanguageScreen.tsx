import { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { formatDuration, formatDurationCompact, toDateKey } from "@personalhub/shared";
import { Screen, TabBarScreenProvider } from "@/components/Screen";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { AddLanguageForm } from "@/features/language/AddLanguageForm";
import { useDeletePractice, useLanguagePractices, useLanguageProfiles } from "@/features/language/api";
import { LanguageBottomNav, type LanguageTab } from "@/features/language/LanguageBottomNav";
import { LanguageRecordHub } from "@/features/language/LanguageRecordHub";
import { ManageLanguageForm } from "@/features/language/ManageLanguageForm";
import { leastPracticed, recentDays, SKILLS, skillMeta, weekSkills, type Practice } from "@/features/language/practice";
import {
  LangCefrLevelProgressCard,
  LangDailyGoalCard,
  LangDailyPhraseCard,
  LangFlashcardPreviewCard,
  LangGrammarBiteCard,
  LangQuickQuizCard,
  LangSpeakingPronunciationCard,
  LangSrsReviewQueueCard,
  LangStatTilesCard,
  LangVocabularyVaultCard,
  LangWeeklyStudyHoursCard,
} from "@/features/language/widgets";
import { formatDayTitle } from "@/features/modules";
import { mobileTheme, themedStyles } from "@/theme";

/**
 * Dil Öğrenme Ekranı (Dil Atölyesi / Hub):
 *
 * 4 Sekmeli Bağlamsal Alt Gezinme & Tek Merkezli Kayıt Hub'ı:
 * 1. Genel (overview): Günlük Hedef, Beceri Dengesi, Çalışma Saati Dağılımı ve Son Pratikler
 * 2. Kelime & SRS (vocab): SRS Tekrar Sırası, Flaş Kartlar ve Kelime Deposu
 * 3. (+) Butonu: LanguageRecordHub (Pratik Kaydet & Yeni Dil Ekle)
 * 4. Alıştırma (practice): Hızlı Quiz, Telaffuz & Konuşma, Günün Cümlesi, Gramer İpucu
 * 5. Analiz (analytics): KPI Karoları, CEFR Seviye Detayı ve Çalışma Saatleri Grafiği
 */
export function LanguageScreen() {
  const profiles = useLanguageProfiles();
  const removePractice = useDeletePractice();
  const [toast, setToast] = useState<UndoToastState>(null);
  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <View style={styles.root}>
      <QueryState query={profiles} loadingText="Diller yükleniyor…">
        {data =>
          data.length ? (
            <LanguageContent
              profiles={data}
              onSaved={(message, sessionId) =>
                setToast({
                  id: sessionId ?? `practice-${Date.now()}`,
                  message,
                  ...(sessionId ? { onUndo: () => removePractice.mutate(sessionId) } : {}),
                })
              }
            />
          ) : (
            <Screen>
              <View style={styles.header}>
                <IconButton
                  icon="arrow-back"
                  label="Geri"
                  variant="plain"
                  onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
                />
                <Text accessibilityRole="header" style={styles.title}>
                  Dil öğrenme
                </Text>
              </View>
              <StartLanguage />
            </Screen>
          )
        }
      </QueryState>
      <UndoToast toast={toast} onDismiss={dismissToast} />
    </View>
  );
}

/** İlk açılış: öğrenilen dil ve seviye seçilir; diğer diller sonradan "Dil ekle" ile eklenir. */
function StartLanguage() {
  return (
    <>
      <View style={styles.intro}>
        <Text style={styles.introTitle}>Hangi dili öğreniyorsun?</Text>
        <Text style={styles.muted}>Birden çok dil ekleyebilir, aralarında geçiş yapabilirsin.</Text>
      </View>
      <AddLanguageForm existing={[]} onAdded={() => undefined} />
    </>
  );
}

function LanguageContent({
  profiles,
  onSaved,
}: {
  profiles: LanguageProfileDto[];
  onSaved: (message: string, sessionId: string | null) => void;
}) {
  const [selectedCode, setSelectedCode] = useState(profiles[0]?.languageCode ?? "en");
  const [tab, setTab] = useState<LanguageTab>("overview");
  const [recordHubOpen, setRecordHubOpen] = useState(false);
  const [managing, setManaging] = useState(false);

  const profile = profiles.find(item => item.languageCode === selectedCode) ?? profiles[0]!;
  const practices = useLanguagePractices(profile.languageCode);

  return (
    <TabBarScreenProvider value>
      <View style={styles.workspace}>
        <Screen>
          <View style={styles.header}>
            <IconButton
              icon="arrow-back"
              label="Geri"
              variant="plain"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            />
            <Text accessibilityRole="header" style={styles.title}>
              Dil öğrenme
            </Text>
          </View>

          {/* Dil değiştirici: her dil bir çip, sonda "Düzenle" */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.switcher}
            contentContainerStyle={styles.chips}
          >
            {profiles.map(item => (
              <Chip
                key={item.id}
                label={`${item.flag || "🌐"} ${item.languageName} · ${item.currentLevel || "A1"}`}
                selected={item.languageCode === profile.languageCode}
                onPress={() => setSelectedCode(item.languageCode)}
              />
            ))}
            <Chip icon="options-outline" label="Düzenle" onPress={() => setManaging(true)} />
          </ScrollView>

          {/* Sekme İçerikleri */}
          {tab === "overview" && (
            <View style={styles.tabContent}>
              <LangDailyGoalCard />
              <QueryState query={practices} loadingText="Pratiklerin yükleniyor…">
                {data => (
                  <>
                    <WeekBalance profile={profile} practices={data} />
                    <SkillTiles onPick={() => setRecordHubOpen(true)} />
                    <RecentPractices practices={data} onAdd={() => setRecordHubOpen(true)} />
                  </>
                )}
              </QueryState>
            </View>
          )}

          {tab === "vocab" && (
            <View style={styles.tabContent}>
              <LangSrsReviewQueueCard />
              <LangFlashcardPreviewCard />
              <LangVocabularyVaultCard />
            </View>
          )}

          {tab === "practice" && (
            <View style={styles.tabContent}>
              <LangQuickQuizCard />
              <LangSpeakingPronunciationCard />
              <LangDailyPhraseCard />
              <LangGrammarBiteCard />
            </View>
          )}

          {tab === "analytics" && (
            <View style={styles.tabContent}>
              <LangStatTilesCard />
              <LangWeeklyStudyHoursCard />
              <LangCefrLevelProgressCard />
            </View>
          )}
        </Screen>

        {/* Bağlamsal Alt Gezinme Barı */}
        <LanguageBottomNav activeTab={tab} onSelectTab={setTab} onQuickAdd={() => setRecordHubOpen(true)} />

        {/* Tek Merkezli Hızlı Kayıt Merkezi */}
        <Sheet visible={recordHubOpen} title="Pratik & Dil Kayıt Merkezi" onClose={() => setRecordHubOpen(false)}>
          <LanguageRecordHub
            profiles={profiles}
            activeCode={profile.languageCode}
            onSelectCode={setSelectedCode}
            onDone={(message, sessionId) => {
              setRecordHubOpen(false);
              onSaved(message, sessionId);
            }}
            onLanguageAdded={(code, name) => {
              setRecordHubOpen(false);
              setSelectedCode(code);
              onSaved(`${name} eklendi; ilk pratiğini kaydedebilirsin.`, null);
            }}
          />
        </Sheet>

        {/* Dil Yönetimi Paneli */}
        <Sheet
          visible={managing}
          title={`${profile.flag || "🌐"} ${profile.languageName}`}
          onClose={() => setManaging(false)}
        >
          {managing ? (
            <ManageLanguageForm
              key={profile.languageCode}
              profile={profile}
              onUpdated={message => {
                setManaging(false);
                onSaved(message, null);
              }}
              onRemoved={message => {
                setManaging(false);
                setSelectedCode(profiles.find(item => item.languageCode !== profile.languageCode)?.languageCode ?? "");
                onSaved(message, null);
              }}
            />
          ) : null}
        </Sheet>
      </View>
    </TabBarScreenProvider>
  );
}

/** Bu haftanın beceri dengesi: toplam süre, dört becerinin çubukları, en az çalışılana nazik bir öneri. */
function WeekBalance({ profile, practices }: { profile: LanguageProfileDto; practices: Practice[] }) {
  const week = weekSkills(practices, toDateKey(new Date()));
  const maximum = Math.max(1, ...Object.values(week.minutes));
  const least = leastPracticed(week.minutes);
  return (
    <Card>
      <View style={styles.weekHeader}>
        <View style={styles.weekCopy}>
          <Text style={styles.eyebrow}>
            Bu hafta · {profile.flag || "🌐"} {profile.languageName} {profile.currentLevel || "A1"}
          </Text>
          <Text style={styles.total}>{week.total ? formatDuration(week.total) : "Henüz pratik yok"}</Text>
        </View>
        {week.days ? <Text style={styles.days}>{week.days} gün</Text> : null}
      </View>
      {SKILLS.map(item => (
        <View
          key={item.key}
          style={styles.skillRow}
          accessible
          accessibilityLabel={`${item.label}: ${week.minutes[item.key]} dakika`}
        >
          <Ionicons name={item.icon} size={18} color={mobileTheme.colors.primaryDeep} />
          <Text style={styles.skillLabel}>{item.label}</Text>
          <View style={styles.skillTrack}>
            <View style={[styles.skillFill, { width: `${(week.minutes[item.key] / maximum) * 100}%` }]} />
          </View>
          <Text style={styles.skillValue}>
            {week.minutes[item.key] ? formatDurationCompact(week.minutes[item.key]) : "—"}
          </Text>
        </View>
      ))}
      <Text style={styles.muted}>
        {least
          ? `Bu hafta en az ${skillMeta(least).label.toLocaleLowerCase("tr-TR")} çalıştın; kısa bir pratik dengeyi iyileştirir.`
          : week.previousTotal
            ? `Geçen hafta ${formatDuration(week.previousTotal)} pratik yaptın.`
            : "Dört beceriyi de düzenli çalışmak dili daha hızlı oturtur."}
      </Text>
    </Card>
  );
}

/** Dört büyük döşeme: dokununca hızlı kayıt açılır; altında bu haftanın süresi. */
function SkillTiles({ onPick }: { onPick: () => void }) {
  return (
    <View style={styles.tiles}>
      {SKILLS.map(item => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          accessibilityLabel={`${item.label} pratiği kaydet`}
          onPress={onPick}
          style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
        >
          <View style={styles.tileIcon}>
            <Ionicons name={item.icon} size={22} color={mobileTheme.colors.onPrimary} />
          </View>
          <Text style={styles.tileLabel}>{item.label}</Text>
          <Text style={styles.muted}>Hızlı Kayıt</Text>
        </Pressable>
      ))}
    </View>
  );
}

function RecentPractices({ practices, onAdd }: { practices: Practice[]; onAdd: () => void }) {
  const todayKey = toDateKey(new Date());
  const days = recentDays(practices);
  if (days.length === 0) {
    return (
      <EmptyState
        icon="chatbubbles-outline"
        title="İlk pratiğini kaydet"
        message="Okuduğun, yazdığın, dinlediğin ya da konuştuğun her pratik burada birikir."
        actionLabel="Pratik kaydet"
        onAction={onAdd}
      />
    );
  }
  return (
    <>
      <SectionHeader title="Son pratikler" />
      {days.map(day => (
        <View key={day.key} style={styles.dayGroup}>
          <View style={styles.dayHeader}>
            <Text style={styles.dayTitle}>{day.key === todayKey ? "Bugün" : formatDayTitle(day.key)}</Text>
            <Text style={styles.muted}>{formatDuration(day.minutes)}</Text>
          </View>
          <Card style={styles.dayCard}>
            {day.practices.map((practice, index) => {
              const meta = skillMeta(practice.skill);
              return (
                <View key={practice.id} style={[styles.practiceRow, index > 0 && styles.divided]}>
                  <View style={styles.practiceIcon}>
                    <Ionicons name={meta.icon} size={20} color={mobileTheme.colors.primaryDeep} />
                  </View>
                  <View style={styles.practiceCopy}>
                    <Text style={styles.practiceTitle}>{meta.label}</Text>
                    {practice.notes ? (
                      <Text numberOfLines={2} style={styles.muted}>
                        {practice.notes}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={styles.practiceValue}>{formatDuration(practice.minutes)}</Text>
                </View>
              );
            })}
          </Card>
        </View>
      ))}
    </>
  );
}

const styles = themedStyles(() => ({
  root: { flex: 1 },
  workspace: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: -12, marginBottom: -8 },
  title: { flex: 1, ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  switcher: { flexGrow: 0, marginHorizontal: -20 },
  chips: { alignItems: "center", gap: 8, paddingHorizontal: 20 },
  intro: { gap: 4 },
  introTitle: { ...mobileTheme.type.title, color: mobileTheme.colors.text },
  tabContent: { gap: 16, paddingBottom: 32 },
  weekHeader: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  weekCopy: { flex: 1, gap: 2 },
  eyebrow: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  total: { ...mobileTheme.type.title, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  days: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  skillRow: { minHeight: 28, flexDirection: "row", alignItems: "center", gap: 8 },
  skillLabel: { width: 72, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  skillTrack: {
    flex: 1,
    height: 8,
    overflow: "hidden",
    borderRadius: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  skillFill: { height: "100%", borderRadius: 4, backgroundColor: mobileTheme.colors.primary },
  skillValue: {
    width: 56,
    textAlign: "right",
    ...mobileTheme.type.label,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 112,
    gap: 4,
    padding: 14,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  tileIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.primaryDeep,
    marginBottom: 4,
  },
  tileLabel: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  pressed: { opacity: 0.8 },
  dayGroup: { gap: 8 },
  dayHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 4,
  },
  dayTitle: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, textTransform: "capitalize" },
  dayCard: { gap: 0, paddingVertical: 4 },
  practiceRow: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: mobileTheme.colors.border },
  practiceIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  practiceCopy: { flex: 1, gap: 2 },
  practiceTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  practiceValue: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
