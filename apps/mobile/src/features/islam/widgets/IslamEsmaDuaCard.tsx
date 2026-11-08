import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type ViewMode = "esma" | "dua";

/**
 * Esmaü'l Hüsna (Günün İsmi Şerifi) ve Günün Duası kartı.
 */
export function IslamEsmaDuaCard() {
  const [activeTab, setActiveTab] = useState<ViewMode>("esma");

  return (
    <Card style={styles.card}>
      {/* Sekme Seçici */}
      <View style={styles.segmentContainer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Esmaü'l Hüsna sekmesi"
          accessibilityState={{ selected: activeTab === "esma" }}
          style={[styles.segmentBtn, activeTab === "esma" && styles.segmentBtnActive]}
          onPress={() => setActiveTab("esma")}
        >
          <Ionicons
            name="sparkles"
            size={14}
            color={activeTab === "esma" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.segmentText, activeTab === "esma" && styles.segmentTextActive]}>Esmaü&apos;l Hüsna</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Günün Duası sekmesi"
          accessibilityState={{ selected: activeTab === "dua" }}
          style={[styles.segmentBtn, activeTab === "dua" && styles.segmentBtnActive]}
          onPress={() => setActiveTab("dua")}
        >
          <Ionicons
            name="heart-outline"
            size={14}
            color={activeTab === "dua" ? mobileTheme.colors.primary : mobileTheme.colors.textMuted}
          />
          <Text style={[styles.segmentText, activeTab === "dua" && styles.segmentTextActive]}>Günün Duası</Text>
        </Pressable>
      </View>

      {/* İçerik */}
      {activeTab === "esma" ? (
        <View style={styles.contentBox}>
          <View style={styles.centerBadge}>
            <Text style={styles.arabicEsma}>الْوَدُودُ</Text>
            <Text style={styles.esmaName}>El-Vedûd</Text>
            <Text style={styles.esmaMeaning}>
              İtaatkar kullarını çok seven, onları rahmet ve rızasına erdiren, sevilmeye en layık olan.
            </Text>
          </View>

          <View style={styles.footerRow}>
            <View style={styles.metaItem}>
              <Ionicons name="finger-print-outline" size={14} color={mobileTheme.colors.primary} />
              <Text style={styles.metaLabel}>
                Ebced Adedi: <Text style={styles.metaBold}>20</Text>
              </Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Ionicons name="sunny-outline" size={14} color={mobileTheme.colors.accent} />
              <Text style={styles.metaLabel}>
                Vakti: <Text style={styles.metaBold}>Güneş Doğarken</Text>
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.contentBox}>
          <View style={styles.duaHeader}>
            <Ionicons name="chatbubbles-outline" size={16} color={mobileTheme.colors.primary} />
            <Text style={styles.duaSource}>Tirmizî, Daavât, 73</Text>
          </View>

          <View style={styles.duaArabicContainer}>
            <Text style={styles.duaArabic}>اللَّهُمَّ إِنِّي أَسْأَلُكَ حُبَّكَ وَحُبَّ مَنْ يُحِبُّكَ</Text>
          </View>

          <Text style={styles.duaTranslation}>
            &ldquo;Allah&apos;ım! Senden sevgini, Seni sevenlerin sevgisini ve beni Senin sevgine ulaştıracak ameli
            isterim.&rdquo;
          </Text>

          <View style={styles.footerRow}>
            <View style={styles.metaItem}>
              <Ionicons name="star-outline" size={14} color={mobileTheme.colors.accent} />
              <Text style={styles.metaLabel}>
                Tavsiye: <Text style={styles.metaBold}>Sabah namazı sonrası</Text>
              </Text>
            </View>
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  segmentContainer: {
    flexDirection: "row",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.full,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 7,
    borderRadius: mobileTheme.radius.full,
  },
  segmentBtnActive: {
    backgroundColor: mobileTheme.colors.surface,
    ...mobileTheme.shadow.card,
  },
  segmentText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    fontWeight: "500",
  },
  segmentTextActive: {
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  contentBox: {
    gap: 12,
  },
  centerBadge: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  arabicEsma: {
    fontSize: 32,
    lineHeight: 44,
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  esmaName: {
    ...mobileTheme.type.heading,
    fontSize: 18,
    color: mobileTheme.colors.text,
    fontWeight: "700",
  },
  esmaMeaning: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.textMuted,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaLabel: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  metaBold: {
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  metaDivider: {
    width: 1,
    height: 12,
    backgroundColor: mobileTheme.colors.border,
  },
  duaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  duaSource: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.primary,
  },
  duaArabicContainer: {
    padding: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
  },
  duaArabic: {
    fontSize: 17,
    lineHeight: 30,
    color: mobileTheme.colors.text,
    textAlign: "center",
    fontWeight: "600",
  },
  duaTranslation: {
    ...mobileTheme.type.body,
    fontSize: 13,
    lineHeight: 20,
    color: mobileTheme.colors.text,
    fontStyle: "italic",
  },
}));
