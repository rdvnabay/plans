import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { moduleCatalog } from "@/features/modules/moduleCatalog";
import { mobileTheme, themedStyles } from "@/theme";

type AreaQuickSwitcherProps = {
  onNavigateToModule?: (key: string) => void;
};

/**
 * Seçenek B: Global Quick Switcher (Sayfa Harici Bottom Sheet)
 *
 * Alanlar'ı alt menüden çıkarır; Bugün veya Ajanda ekranındayken
 * tek dokunuşla açılan zarif bir Bottom Sheet üzerinden
 * tüm alanlara doğrudan zıplamayı ve hızlı durum görmeyi sağlar.
 */
export function AreaQuickSwitcher({ onNavigateToModule }: AreaQuickSwitcherProps) {
  const [sheetVisible, setSheetVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const coursesModule = moduleCatalog.find(m => m.key === "courses");
  const libraryModule = moduleCatalog.find(m => m.key === "library");
  const islamModule = moduleCatalog.find(m => m.key === "islam");
  const sportsModule = moduleCatalog.find(m => m.key === "sports");

  const showFeedback = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleSelectArea = (title: string, key: string) => {
    setSheetVisible(false);
    showFeedback(`${title} alanına geçildi ⚡`);
    onNavigateToModule?.(key);
  };

  return (
    <View style={styles.outerContainer}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Simüle Edilen Bugün Ekranı Başlığı */}
        <View style={styles.todayHeaderRow}>
          <View>
            <Text style={styles.todayDateText}>17 KASIM SALI</Text>
            <Text style={styles.todayTitle}>Bugün</Text>
          </View>

          {/* Global Quick Switcher Butonu (Ekranın Üstünde / Header'da) */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Alanlar hızlı erişim menüsünü aç"
            onPress={() => setSheetVisible(true)}
            style={({ pressed }) => [styles.globalTriggerBtn, pressed && styles.pressed]}
          >
            <Ionicons name="flash" size={14} color={mobileTheme.colors.primary} />
            <Text style={styles.globalTriggerText}>Alanlar</Text>
            <View style={styles.triggerBadge}>
              <Text style={styles.triggerBadgeText}>7</Text>
            </View>
          </Pressable>
        </View>

        {/* Bilgilendirme Notu */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={16} color={mobileTheme.colors.primary} />
          <Text style={styles.infoBannerText}>
            Bu modelde Alanlar sekmesi alt menüde yer kaplamaz. Yukarıdaki &ldquo;Alanlar&rdquo; butonuna dokunarak
            bağlamı kaybetmeden alttan açılan paneli deneyimleyin.
          </Text>
        </View>

        {/* Toast Geribildirimi */}
        {toastMessage ? (
          <View style={styles.toastCard}>
            <Ionicons name="flash" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        ) : null}

        {/* Günlük Akış Kartları (Bugün Sayfası Bağlamı) */}
        <View style={styles.timelineSection}>
          <Text style={styles.timelineHeading}>GÜNLÜK AKIŞ</Text>

          <View style={[styles.timelineCard, { borderLeftColor: coursesModule?.color ?? mobileTheme.colors.primary }]}>
            <Text style={styles.timeBadge}>09:00</Text>
            <View style={styles.timelineInfo}>
              <Text style={styles.slotTitle}>Fizik · Kuvvet ve Hareket</Text>
              <Text style={styles.slotSubtitle}>Dersler · 45 dk</Text>
            </View>
          </View>

          <View style={[styles.timelineCard, { borderLeftColor: libraryModule?.color ?? mobileTheme.colors.primary }]}>
            <Text style={styles.timeBadge}>14:00</Text>
            <View style={styles.timelineInfo}>
              <Text style={styles.slotTitle}>Atomik Alışkanlıklar (20 sf)</Text>
              <Text style={styles.slotSubtitle}>Kitaplar · 25 dk</Text>
            </View>
          </View>

          <View style={[styles.timelineCard, { borderLeftColor: islamModule?.color ?? mobileTheme.colors.primary }]}>
            <Text style={styles.timeBadge}>15:15</Text>
            <View style={styles.timelineInfo}>
              <Text style={styles.slotTitle}>İkindi Namazı</Text>
              <Text style={styles.slotSubtitle}>İslam · Vakit 15:12</Text>
            </View>
          </View>

          <View style={[styles.timelineCard, { borderLeftColor: sportsModule?.color ?? mobileTheme.colors.primary }]}>
            <Text style={styles.timeBadge}>18:30</Text>
            <View style={styles.timelineInfo}>
              <Text style={styles.slotTitle}>Kardiyo & Koşu</Text>
              <Text style={styles.slotSubtitle}>Spor · 40 dk</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Alttan Açılan Quick Switcher Modal (Bottom Sheet) */}
      <Modal visible={sheetVisible} transparent animationType="slide" onRequestClose={() => setSheetVisible(false)}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Paneli kapat"
          onPress={() => setSheetVisible(false)}
          style={styles.modalBackdrop}
        >
          <Pressable accessibilityRole="none" onPress={e => e.stopPropagation()} style={styles.bottomSheetCard}>
            {/* Tutamaç */}
            <View style={styles.sheetHandle} />

            {/* Başlık Çubuğu */}
            <View style={styles.sheetHeaderRow}>
              <View>
                <Text style={styles.sheetTitle}>Gelişim Alanları</Text>
                <Text style={styles.sheetSubtitle}>Doğrudan o alana geç veya durumunu incele</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Kapat"
                onPress={() => setSheetVisible(false)}
                style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
              >
                <Ionicons name="close" size={18} color={mobileTheme.colors.textSecondary} />
              </Pressable>
            </View>

            {/* 4 Sütunlu Kompakt Modül Izgarası */}
            <View style={styles.modulesGrid}>
              {moduleCatalog.map(item => {
                const badgeText =
                  item.key === "library"
                    ? "20 sf"
                    : item.key === "exams"
                      ? "142 g"
                      : item.key === "islam"
                        ? "Vakit"
                        : null;

                return (
                  <Pressable
                    key={item.key}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.title} alanına geç`}
                    onPress={() => handleSelectArea(item.title, item.key)}
                    style={({ pressed }) => [styles.moduleItem, pressed && styles.pressed]}
                  >
                    <View style={[styles.iconBox, { backgroundColor: item.tint }]}>
                      <Ionicons name={item.icon} size={22} color={item.color} />
                      {badgeText ? (
                        <View style={[styles.moduleBadge, { backgroundColor: item.color }]}>
                          <Text style={styles.moduleBadgeText}>{badgeText}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.moduleLabel} numberOfLines={1}>
                      {item.title}
                    </Text>
                  </Pressable>
                );
              })}

              {/* Yönet / Ayarlar Butonu */}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Alanları yönet"
                onPress={() => {
                  setSheetVisible(false);
                  showFeedback("Alan ayarları açıldı");
                }}
                style={({ pressed }) => [styles.moduleItem, pressed && styles.pressed]}
              >
                <View style={[styles.iconBox, { backgroundColor: mobileTheme.colors.surfaceSoft }]}>
                  <Ionicons name="settings-outline" size={20} color={mobileTheme.colors.textMuted} />
                </View>
                <Text style={styles.moduleLabel}>Yönet</Text>
              </Pressable>
            </View>

            {/* Hızlı Bilgi & Son Aktif Şerit */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Son aktif kitaplara dön"
              onPress={() => handleSelectArea("Kitaplar", "library")}
              style={({ pressed }) => [styles.recentStrip, pressed && styles.pressed]}
            >
              <View style={styles.recentStripLeft}>
                <Ionicons name="time-outline" size={15} color={mobileTheme.colors.textMuted} />
                <Text style={styles.recentStripText}>Son aktif: Kitaplar (Atomik Alışkanlıklar)</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color={mobileTheme.colors.primary} />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = themedStyles(() => ({
  outerContainer: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 14,
  },
  todayHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  todayDateText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  todayTitle: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.text,
  },
  globalTriggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  globalTriggerText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  triggerBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.primary,
  },
  triggerBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.surface,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.primary,
  },
  infoBannerText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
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
    borderColor: mobileTheme.colors.primary,
  },
  toastText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  timelineSection: {
    gap: 10,
    marginTop: 4,
  },
  timelineHeading: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    letterSpacing: 0.5,
  },
  timelineCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    borderLeftWidth: 4,
    gap: 12,
  },
  timeBadge: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.textMuted,
    width: 44,
  },
  timelineInfo: {
    flex: 1,
    gap: 2,
  },
  slotTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  slotSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: mobileTheme.colors.scrim,
    justifyContent: "flex-end",
  },
  bottomSheetCard: {
    backgroundColor: mobileTheme.colors.surface,
    borderTopLeftRadius: mobileTheme.radius.xl,
    borderTopRightRadius: mobileTheme.radius.xl,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 14,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: mobileTheme.colors.border,
    alignSelf: "center",
  },
  sheetHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    ...mobileTheme.type.titleSm,
    color: mobileTheme.colors.text,
  },
  sheetSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  modulesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
    paddingVertical: 6,
  },
  moduleItem: {
    width: "23%",
    alignItems: "center",
    gap: 6,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  moduleBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: mobileTheme.radius.full,
  },
  moduleBadgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.surface,
  },
  moduleLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.text,
    textAlign: "center",
  },
  recentStrip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  recentStripLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  recentStripText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
}));
