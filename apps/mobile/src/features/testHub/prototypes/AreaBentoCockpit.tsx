import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type AreaBentoCockpitProps = {
  onNavigateToModule?: (key: string) => void;
};

/**
 * Seçenek A: Bento Kokpit Sayfası (Alt Sekmede Kalıp Zenginleşme)
 *
 * Alanlar ekranını statik bağlantı listesinden çıkarıp;
 * 7 gelişim alanının canlı verilerini, anlık metriklerini ve
 * kart üzerinden tek dokunuşla hızlı işlem yapmayı sağlayan
 * 2 sütunlu Bento ızgarasına dönüştürür.
 */
export function AreaBentoCockpit({ onNavigateToModule }: AreaBentoCockpitProps) {
  const [bookPages, setBookPages] = useState(218);
  const [prayerDone, setPrayerDone] = useState(false);
  const [workoutLogged, setWorkoutLogged] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const libraryModule = moduleCatalog.find(m => m.key === "library");
  const examsModule = moduleCatalog.find(m => m.key === "exams");
  const islamModule = moduleCatalog.find(m => m.key === "islam");
  const coursesModule = moduleCatalog.find(m => m.key === "courses");
  const sportsModule = moduleCatalog.find(m => m.key === "sports");
  const languageModule = moduleCatalog.find(m => m.key === "language");
  const budgetModule = moduleCatalog.find(m => m.key === "budget");

  const totalPages = 340;
  const bookPercent = Math.min(100, Math.round((bookPages / totalPages) * 100));

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* 1. Üst Başlık & Kokpit Kimliği */}
      <View style={styles.headerSection}>
        <View style={styles.badgeRow}>
          <View style={styles.liveDot} />
          <Text style={styles.badgeText}>GELİŞİM MERKEZİ · CANLI KOKPİT</Text>
        </View>
        <Text style={styles.headerTitle}>Alanlar</Text>
        <Text style={styles.headerSubtitle}>Tüm gelişim ve takip odakların tek bakışta</Text>
      </View>

      {/* 2. Toast Geribildirimi */}
      {toastMessage ? (
        <View style={styles.toastCard}>
          <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      ) : null}

      {/* 3. Haftalık Alan Dengesi (Cockpit Banner) */}
      <View style={styles.rhythmBanner}>
        <View style={styles.rhythmInfo}>
          <Text style={styles.rhythmHeading}>Haftalık Alan Dengesi</Text>
          <Text style={styles.rhythmCaption}>5/7 aktif odak · %78 tempo</Text>
        </View>
        <View style={styles.rhythmBarGroup}>
          <View
            style={[
              styles.rhythmBar,
              { height: 18, backgroundColor: libraryModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 26, backgroundColor: examsModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 14, backgroundColor: coursesModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 22, backgroundColor: islamModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 16, backgroundColor: sportsModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 10, backgroundColor: languageModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
          <View
            style={[
              styles.rhythmBar,
              { height: 24, backgroundColor: budgetModule?.color ?? mobileTheme.colors.primary },
            ]}
          />
        </View>
      </View>

      {/* 4. Bento Grid (2 Sütunlu Modüler Karolar) */}
      <View style={styles.bentoGrid}>
        {/* Kitaplar (Full-Width Hero Karo) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kitaplar alanını aç"
          onPress={() => onNavigateToModule?.("library")}
          style={({ pressed }) => [styles.bentoHeroCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: libraryModule?.tint }]}>
              <Ionicons name="book-outline" size={15} color={libraryModule?.color} />
              <Text style={[styles.iconPillText, { color: libraryModule?.color }]}>Kitaplar</Text>
            </View>
            <Text style={[styles.percentBadge, { color: libraryModule?.color }]}>%{bookPercent} BİTTİ</Text>
          </View>

          <Text style={styles.heroBookTitle}>Atomik Alışkanlıklar</Text>
          <Text style={styles.heroBookMeta}>
            James Clear · {bookPages} / {totalPages} sf
          </Text>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${bookPercent}%`, backgroundColor: libraryModule?.color ?? mobileTheme.colors.primary },
              ]}
            />
          </View>

          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>Tahmini: 7 gün kaldı</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="10 sayfa oku ve kaydet"
              onPress={() => {
                setBookPages(p => Math.min(totalPages, p + 10));
                showFeedback("Kitaplar: +10 sf kaydedildi!");
              }}
              style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.actionButtonText}>+10 sf Ekle</Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Sınavlar (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sınav hazırlığı alanını aç"
          onPress={() => onNavigateToModule?.("exams")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: examsModule?.tint }]}>
              <Ionicons name="school-outline" size={15} color={examsModule?.color} />
              <Text style={[styles.iconPillText, { color: examsModule?.color }]}>Sınav</Text>
            </View>
          </View>
          <Text style={styles.tileTitle}>YKS 2027</Text>
          <Text style={[styles.highlightMetric, { color: examsModule?.color }]}>142 gün</Text>
          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>Son: 86.5 Net</Text>
            <View style={styles.chevronPill}>
              <Ionicons name="chevron-forward" size={12} color={mobileTheme.colors.textMuted} />
            </View>
          </View>
        </Pressable>

        {/* İslam (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="İslami gelişim alanını aç"
          onPress={() => onNavigateToModule?.("islam")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: islamModule?.tint }]}>
              <Ionicons name="moon-outline" size={15} color={islamModule?.color} />
              <Text style={[styles.iconPillText, { color: islamModule?.color }]}>İslam</Text>
            </View>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: prayerDone ? mobileTheme.colors.success : islamModule?.color },
              ]}
            />
          </View>
          <Text style={styles.tileTitle}>İkindi Vakti</Text>
          <Text style={[styles.highlightMetric, { color: islamModule?.color }]}>42 dk kaldı</Text>
          <View style={styles.cardQuickRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={prayerDone ? "İkindi namazı kılındı" : "İkindi namazını kılındı olarak işaretle"}
              onPress={() => {
                setPrayerDone(prev => !prev);
                showFeedback(!prayerDone ? "İkindi namazı kılındı olarak işaretlendi ✓" : "Namaz durumu geri alındı");
              }}
              style={({ pressed }) => [
                styles.actionButton,
                prayerDone && styles.actionButtonSuccess,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={prayerDone ? "checkmark-circle" : "ellipse-outline"}
                size={13}
                color={prayerDone ? mobileTheme.colors.background : mobileTheme.colors.primary}
              />
              <Text style={[styles.actionButtonText, prayerDone && styles.actionButtonTextSuccess]}>
                {prayerDone ? "Kılındı ✓" : "Kılındı"}
              </Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Dersler (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dersler alanını aç"
          onPress={() => onNavigateToModule?.("courses")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: coursesModule?.tint }]}>
              <Ionicons name="calendar-outline" size={15} color={coursesModule?.color} />
              <Text style={[styles.iconPillText, { color: coursesModule?.color }]}>Dersler</Text>
            </View>
          </View>
          <Text style={styles.tileTitle}>Yarın Programı</Text>
          <Text style={styles.tileMeta}>09:00 Fizik · 3 ders</Text>
          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>Haftalık</Text>
            <View style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Program</Text>
            </View>
          </View>
        </Pressable>

        {/* Spor (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Spor alanını aç"
          onPress={() => onNavigateToModule?.("sports")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: sportsModule?.tint }]}>
              <Ionicons name="fitness-outline" size={15} color={sportsModule?.color} />
              <Text style={[styles.iconPillText, { color: sportsModule?.color }]}>Spor</Text>
            </View>
          </View>
          <Text style={styles.tileTitle}>Kardiyo & Güç</Text>
          <Text style={styles.tileMeta}>{workoutLogged ? "Bugün: 40 dk Koşu ✓" : "Bugün: Dinlenme"}</Text>
          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>3/4 gün</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Egzersiz kaydet"
              onPress={() => {
                setWorkoutLogged(p => !p);
                showFeedback(!workoutLogged ? "Bugünkü antrenman kaydedildi! 🏃" : "Antrenman kaydı geri alındı");
              }}
              style={({ pressed }) => [
                styles.actionButton,
                workoutLogged && styles.actionButtonSuccess,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.actionButtonText, workoutLogged && styles.actionButtonTextSuccess]}>
                {workoutLogged ? "Tamam ✓" : "Kaydet"}
              </Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Dil (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dil öğrenme alanını aç"
          onPress={() => onNavigateToModule?.("language")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: languageModule?.tint }]}>
              <Ionicons name="language-outline" size={15} color={languageModule?.color} />
              <Text style={[styles.iconPillText, { color: languageModule?.color }]}>Dil</Text>
            </View>
          </View>
          <Text style={styles.tileTitle}>İngilizce B2</Text>
          <Text style={styles.tileMeta}>15 yeni kelime</Text>
          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>Aralıklı Tekrar</Text>
            <View style={styles.chevronPill}>
              <Ionicons name="chevron-forward" size={12} color={mobileTheme.colors.textMuted} />
            </View>
          </View>
        </Pressable>

        {/* Bütçe (Bento Tile) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bütçe alanını aç"
          onPress={() => onNavigateToModule?.("budget")}
          style={({ pressed }) => [styles.bentoHalfCard, pressed && styles.pressed]}
        >
          <View style={styles.cardHeaderRow}>
            <View style={[styles.iconPill, { backgroundColor: budgetModule?.tint }]}>
              <Ionicons name="wallet-outline" size={15} color={budgetModule?.color} />
              <Text style={[styles.iconPillText, { color: budgetModule?.color }]}>Bütçe</Text>
            </View>
          </View>
          <Text style={styles.tileTitle}>Kasım Gideri</Text>
          <Text style={[styles.tileMeta, { color: mobileTheme.colors.success }]}>Bütçe içi</Text>
          <View style={styles.cardQuickRow}>
            <Text style={styles.quickHint}>₺14.250 / ₺20.000</Text>
            <View style={styles.chevronPill}>
              <Ionicons name="chevron-forward" size={12} color={mobileTheme.colors.textMuted} />
            </View>
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = themedStyles(() => ({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 14,
  },
  headerSection: {
    gap: 4,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.success,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  headerTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  headerSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  toastCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.success,
  },
  toastText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  rhythmBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  rhythmInfo: {
    gap: 2,
  },
  rhythmHeading: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  rhythmCaption: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  rhythmBarGroup: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
    height: 28,
  },
  rhythmBar: {
    width: 6,
    borderRadius: 3,
  },
  bentoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  bentoHeroCard: {
    width: "100%",
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 8,
  },
  bentoHalfCard: {
    width: "48.5%",
    padding: 12,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    justifyContent: "space-between",
    minHeight: 128,
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  iconPillText: {
    ...mobileTheme.type.captionStrong,
  },
  percentBadge: {
    ...mobileTheme.type.captionStrong,
    fontVariant: ["tabular-nums"],
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  heroBookTitle: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  heroBookMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  tileTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  tileMeta: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  highlightMetric: {
    ...mobileTheme.type.titleSm,
    fontVariant: ["tabular-nums"],
  },
  cardQuickRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.surfaceSoft,
  },
  quickHint: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  actionButtonSuccess: {
    backgroundColor: mobileTheme.colors.success,
  },
  actionButtonText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  actionButtonTextSuccess: {
    color: mobileTheme.colors.background,
  },
  chevronPill: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
}));
