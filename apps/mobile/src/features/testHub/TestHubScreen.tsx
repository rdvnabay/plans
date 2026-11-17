import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { mobileTheme, themedStyles } from "@/theme";
import { AreaBentoCockpit } from "./prototypes/AreaBentoCockpit";
import { AreaQuickSwitcher } from "./prototypes/AreaQuickSwitcher";

type AreaModelId = "cockpit" | "switcher";

/**
 * Tasarım Laboratuvarı:
 * Alanlar (Gelişim Odakları) Deneyimi İçin 2 Temel Yaklaşım:
 *
 * 1. Seçenek A (Bento Kokpit):
 *    Alt menüde "Alanlar" sekmesi kalır, 7 alanın canlı verileri,
 *    anlık sayaçları ve tek dokunuşla işlem butonlarıyla donatılmış
 *    yüksek veri yoğunluklu bir yaşam kokpitine dönüşür.
 *
 * 2. Seçenek B (Global Quick Switcher):
 *    Alanlar sekmesi alt menüden çıkarılır; Bugün ve diğer ekranlardayken
 *    üstteki hızlı erişim butonundan alttan açılan zarif bir Bottom Sheet
 *    ile bağlam kaybolmadan alanlara doğrudan zıplanır.
 */
export function TestHubScreen() {
  const [activeModel, setActiveModel] = useState<AreaModelId>("cockpit");
  const [showRationale, setShowRationale] = useState<boolean>(false);

  return (
    <Screen scrollable={false} horizontalPadding={0} verticalPadding={0}>
      <View style={styles.container}>
        {/* Üst Seçici ve Kontrol Başlığı */}
        <View style={styles.topBar}>
          <View style={styles.headerTitleRow}>
            <View style={styles.badgeRow}>
              <Ionicons name="flask-outline" size={13} color={mobileTheme.colors.primary} />
              <Text style={styles.badgeText}>ALANLAR DENEYİMİ</Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showRationale ? "Karşılaştırma notunu gizle" : "Karşılaştırma notunu aç"}
              onPress={() => setShowRationale(p => !p)}
              style={({ pressed }) => [
                styles.rationaleToggle,
                showRationale && styles.rationaleToggleActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={showRationale ? "information-circle" : "information-circle-outline"}
                size={16}
                color={showRationale ? mobileTheme.colors.background : mobileTheme.colors.primary}
              />
              <Text style={[styles.rationaleToggleText, showRationale && styles.rationaleToggleTextActive]}>
                {showRationale ? "Kapat" : "Karşılaştır"}
              </Text>
            </Pressable>
          </View>

          {/* Model Seçim Segmentleri (Seçenek A vs Seçenek B) */}
          <View style={styles.segmentsRow}>
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel="Seçenek A: Bento Kokpit Sayfası"
              accessibilityState={{ selected: activeModel === "cockpit" }}
              onPress={() => setActiveModel("cockpit")}
              style={({ pressed }) => [
                styles.segmentTab,
                activeModel === "cockpit" && styles.segmentTabActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="grid-outline"
                size={15}
                color={activeModel === "cockpit" ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.segmentLabel, activeModel === "cockpit" && styles.segmentLabelActive]}>
                Seçenek A: Bento Kokpit
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="tab"
              accessibilityLabel="Seçenek B: Global Quick Switcher"
              accessibilityState={{ selected: activeModel === "switcher" }}
              onPress={() => setActiveModel("switcher")}
              style={({ pressed }) => [
                styles.segmentTab,
                activeModel === "switcher" && styles.segmentTabActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="flash-outline"
                size={15}
                color={activeModel === "switcher" ? mobileTheme.colors.primary : mobileTheme.colors.textSecondary}
              />
              <Text style={[styles.segmentLabel, activeModel === "switcher" && styles.segmentLabelActive]}>
                Seçenek B: Quick Switcher
              </Text>
            </Pressable>
          </View>

          {/* Açılır / Kapanır Karşılaştırma Notu */}
          {showRationale ? (
            <View style={styles.rationaleCard}>
              <Text style={styles.rationaleTitle}>
                {activeModel === "cockpit"
                  ? "Seçenek A: Neden Sayfa Olarak Kalmalı?"
                  : "Seçenek B: Neden Hızlı Erişim Sheet'i Olmalı?"}
              </Text>
              <Text style={styles.rationaleBody}>
                {activeModel === "cockpit"
                  ? "Alanlar alt sekmede kalır; 7 farklı hayat alanının anlık ilerleme çubukları, kalan günleri ve kart üzerinden tek dokunuşla hızlı işlem (+10 sf, namaz kılındı) butonlarıyla güçlü bir kişisel yaşam merkezine evrilir."
                  : "Alt gezinme çubuğu yalnızca ana omurga ekranlara (Bugün, Ajanda, İlerleme, Profil) kalır. Alanlar'a Bugün ekranındaki zarif bir butonla alttan açılan panelden sayfa terk edilmeden anında zıplanır."}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Gövde: Aktif Seçeneğin Canlı Prototipi */}
        <View style={styles.bodyStage}>{activeModel === "cockpit" ? <AreaBentoCockpit /> : <AreaQuickSwitcher />}</View>
      </View>
    </Screen>
  );
}

const styles = themedStyles(() => ({
  container: {
    flex: 1,
    backgroundColor: mobileTheme.colors.background,
  },
  topBar: {
    backgroundColor: mobileTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: mobileTheme.colors.border,
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 16,
    gap: 10,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  badgeText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
    letterSpacing: 0.5,
  },
  rationaleToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: mobileTheme.radius.full,
    borderWidth: 1,
    borderColor: mobileTheme.colors.primary,
  },
  rationaleToggleActive: {
    backgroundColor: mobileTheme.colors.primary,
  },
  rationaleToggleText: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  rationaleToggleTextActive: {
    color: mobileTheme.colors.background,
  },
  segmentsRow: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    padding: 3,
    borderRadius: mobileTheme.radius.md,
  },
  segmentTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: mobileTheme.radius.sm,
  },
  segmentTabActive: {
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.shadow.card,
  },
  segmentLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  segmentLabelActive: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.primary,
  },
  rationaleCard: {
    padding: 10,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderLeftWidth: 3,
    borderLeftColor: mobileTheme.colors.primary,
    gap: 4,
  },
  rationaleTitle: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  rationaleBody: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
  bodyStage: {
    flex: 1,
  },
  pressed: {
    opacity: 0.82,
  },
}));
