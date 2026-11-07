import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import {
  TodayActiveFocusCard,
  TodayDailyQuoteCard,
  TodayEnergyMoodCard,
  TodayEveningReflectionCard,
  TodayHabitStreakCard,
  TodayProgressHeroCard,
  TodayQuickLoggerCard,
  TodaySmartAssistantCard,
  TodayStatTilesCard,
  TodayTimelineGlanceCard,
  TodayWaterTrackerCard,
} from "@/features/test/widgets";
import { mobileTheme, themedStyles } from "@/theme";

type FilterCategory = "all" | "focus" | "timeline" | "habits" | "insights";

/**
 * Test Ekranı: Ana Sayfa (Bugün) Sekmesi için 11 modern widget vitrini.
 */
export function TestScreen() {
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string) => {
    setFavorites(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const favoriteCount = Object.values(favorites).filter(Boolean).length;

  return (
    <Screen>
      <ScreenHeader
        title="Bugün Sekmesi Vitrini"
        subtitle="Ana sayfa Bugün deneyimi için 11 yeni modern widget prototipi."
      />

      {/* Bilgilendirme ve Favori Sayacı */}
      <View style={styles.infoBanner}>
        <View style={styles.infoLeft}>
          <Ionicons name="sparkles" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.infoText}>11 Prototip Vitrinde</Text>
        </View>
        <View style={styles.favoriteBadge}>
          <Ionicons name={favoriteCount > 0 ? "heart" : "heart-outline"} size={14} color={mobileTheme.colors.primary} />
          <Text style={styles.favoriteText}>{favoriteCount} Beğenildi</Text>
        </View>
      </View>

      {/* Kategori Filtresi */}
      <View style={styles.filterRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tüm widget'ları göster"
          onPress={() => setFilter("all")}
          style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "all" && styles.filterChipTextActive]}>Tümü (11)</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="İlerleme ve aktif odak"
          onPress={() => setFilter("focus")}
          style={[styles.filterChip, filter === "focus" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "focus" && styles.filterChipTextActive]}>
            İlerleme & Odak (3)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zaman çizelgesi ve hızlı kayıt"
          onPress={() => setFilter("timeline")}
          style={[styles.filterChip, filter === "timeline" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "timeline" && styles.filterChipTextActive]}>
            Zaman & Eylem (2)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Alışkanlıklar ve sağlık"
          onPress={() => setFilter("habits")}
          style={[styles.filterChip, filter === "habits" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "habits" && styles.filterChipTextActive]}>
            Alışkanlık & Sağlık (3)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="İçgörüler ve akşam muhasebesi"
          onPress={() => setFilter("insights")}
          style={[styles.filterChip, filter === "insights" && styles.filterChipActive]}
        >
          <Text style={[styles.filterChipText, filter === "insights" && styles.filterChipTextActive]}>
            İçgörü & Kapanış (3)
          </Text>
        </Pressable>
      </View>

      {/* Widget Listesi */}
      <View style={styles.widgetContainer}>
        {/* 1. İlerleme & Momentum Hero Kartı */}
        {(filter === "all" || filter === "focus") && (
          <WidgetWrapper
            tag="HERO #1"
            title="Günün İlerlemesi & Momentum"
            isFav={!!favorites.progressHero}
            onToggle={() => toggleFavorite("progressHero")}
          >
            <TodayProgressHeroCard />
          </WidgetWrapper>
        )}

        {/* 2. Günün Nabzı 3'lü KPI Karoları */}
        {(filter === "all" || filter === "focus") && (
          <WidgetWrapper
            tag="KPI #2"
            title="Günün Nabzı (Plan, Odak, Seri)"
            isFav={!!favorites.statTiles}
            onToggle={() => toggleFavorite("statTiles")}
          >
            <TodayStatTilesCard />
          </WidgetWrapper>
        )}

        {/* 3. Aktif Odaklanma Kartı */}
        {(filter === "all" || filter === "focus") && (
          <WidgetWrapper
            tag="ODAK #3"
            title="Aktif Derin Çalışma Seansı"
            isFav={!!favorites.activeFocus}
            onToggle={() => toggleFavorite("activeFocus")}
          >
            <TodayActiveFocusCard />
          </WidgetWrapper>
        )}

        {/* 4. Saatlik Zaman Çizelgesi */}
        {(filter === "all" || filter === "timeline") && (
          <WidgetWrapper
            tag="ZAMAN #4"
            title="Günün Saatlik Zaman Çizelgesi"
            isFav={!!favorites.timeline}
            onToggle={() => toggleFavorite("timeline")}
          >
            <TodayTimelineGlanceCard />
          </WidgetWrapper>
        )}

        {/* 5. Hızlı Kayıt Barı */}
        {(filter === "all" || filter === "timeline") && (
          <WidgetWrapper
            tag="EYLEM #5"
            title="Tek Dokunuşla Mikro Kayıt"
            isFav={!!favorites.quickLogger}
            onToggle={() => toggleFavorite("quickLogger")}
          >
            <TodayQuickLoggerCard />
          </WidgetWrapper>
        )}

        {/* 6. Günlük Alışkanlıklar & Seri */}
        {(filter === "all" || filter === "habits") && (
          <WidgetWrapper
            tag="ALIŞKANLIK #6"
            title="Günlük Mikro Alışkanlıklar Listesi"
            isFav={!!favorites.habits}
            onToggle={() => toggleFavorite("habits")}
          >
            <TodayHabitStreakCard />
          </WidgetWrapper>
        )}

        {/* 7. Enerji & Ruh Hali Takibi */}
        {(filter === "all" || filter === "habits") && (
          <WidgetWrapper
            tag="MOD #7"
            title="Enerji Seviyesi & Ruh Hali"
            isFav={!!favorites.energyMood}
            onToggle={() => toggleFavorite("energyMood")}
          >
            <TodayEnergyMoodCard />
          </WidgetWrapper>
        )}

        {/* 8. Su & Hidrasyon Takibi */}
        {(filter === "all" || filter === "habits") && (
          <WidgetWrapper
            tag="SAĞLIK #8"
            title="8 Bardaklık Hidrasyon Takibi"
            isFav={!!favorites.waterTracker}
            onToggle={() => toggleFavorite("waterTracker")}
          >
            <TodayWaterTrackerCard />
          </WidgetWrapper>
        )}

        {/* 9. Günün Sözü & Stoik İlham */}
        {(filter === "all" || filter === "insights") && (
          <WidgetWrapper
            tag="İLHAM #9"
            title="Günün Sözü & Farkındalık"
            isFav={!!favorites.quote}
            onToggle={() => toggleFavorite("quote")}
          >
            <TodayDailyQuoteCard />
          </WidgetWrapper>
        )}

        {/* 10. Akıllı Gün Asistanı */}
        {(filter === "all" || filter === "insights") && (
          <WidgetWrapper
            tag="YAPAY ZEKA #10"
            title="Günün Asistanı & Akıllı İçgörüler"
            isFav={!!favorites.assistant}
            onToggle={() => toggleFavorite("assistant")}
          >
            <TodaySmartAssistantCard />
          </WidgetWrapper>
        )}

        {/* 11. Akşam Muhasebesi & Günü Kapatma */}
        {(filter === "all" || filter === "insights") && (
          <WidgetWrapper
            tag="KAPANIŞ #11"
            title="Akşam Muhasebesi & Günü Kapatma"
            isFav={!!favorites.reflection}
            onToggle={() => toggleFavorite("reflection")}
          >
            <TodayEveningReflectionCard />
          </WidgetWrapper>
        )}
      </View>
    </Screen>
  );
}

function WidgetWrapper({
  tag,
  title,
  isFav,
  onToggle,
  children,
}: {
  tag: string;
  title: string;
  isFav: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapperHeader}>
        <View style={styles.wrapperHeaderLeft}>
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>{tag}</Text>
          </View>
          <Text style={styles.wrapperTitle} numberOfLines={1}>
            {title}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFav ? "Beğeniyi kaldır" : "Widget'ı beğen"}
          onPress={onToggle}
          style={[styles.favBtn, isFav && styles.favBtnActive]}
        >
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={16}
            color={isFav ? mobileTheme.colors.onPrimary : mobileTheme.colors.primary}
          />
        </Pressable>
      </View>

      {children}
    </View>
  );
}

const styles = themedStyles(() => ({
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  infoText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.text,
  },
  favoriteBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  favoriteText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
  filterChipText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  filterChipTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  widgetContainer: {
    gap: 20,
    paddingBottom: 40,
  },
  wrapper: {
    gap: 8,
  },
  wrapperHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  wrapperHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  tagBadge: {
    backgroundColor: mobileTheme.colors.primarySoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: mobileTheme.radius.sm,
  },
  tagText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  wrapperTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 13,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  favBtn: {
    minHeight: 48,
    minWidth: 48,
    padding: 6,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  favBtnActive: {
    backgroundColor: mobileTheme.colors.primary,
    borderColor: mobileTheme.colors.primary,
  },
}));
