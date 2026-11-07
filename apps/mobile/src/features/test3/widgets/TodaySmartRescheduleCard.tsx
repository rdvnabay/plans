import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

interface DelayedTask {
  id: string;
  title: string;
  originalTime: string;
  suggestedTime: string;
  delayOffset: string;
}

const INITIAL_DELAYED_TASKS: DelayedTask[] = [
  {
    id: "1",
    title: "Mobil Tasarım Bileşenleri",
    originalTime: "15:00 - 15:45",
    suggestedTime: "15:35 - 16:20",
    delayOffset: "+35 dk",
  },
  {
    id: "2",
    title: "İngilizce Kelime Tekrarı",
    originalTime: "16:00 - 16:30",
    suggestedTime: "16:30 - 17:00",
    delayOffset: "+30 dk",
  },
  {
    id: "3",
    title: "Akşam Yürüyüşü & Podcast",
    originalTime: "18:00 - 18:45",
    suggestedTime: "18:15 - 19:00",
    delayOffset: "+15 dk (Akşam tamponu korundu)",
  },
];

export function TodaySmartRescheduleCard() {
  const [isOptimized, setIsOptimized] = useState(false);

  const handleOptimize = () => {
    setIsOptimized(true);
  };

  const handleReset = () => {
    setIsOptimized(false);
  };

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="git-branch-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Akıllı Akış Kaydırma & Telafi</Text>
            <Text style={styles.cardSubtitle}>Geciken planları otomatik yeniden hizalama</Text>
          </View>
        </View>
      </View>

      {/* Uyarı & Durum Şeridi */}
      <View
        style={[
          styles.statusBanner,
          {
            borderColor: isOptimized ? mobileTheme.colors.success : mobileTheme.colors.warning,
          },
        ]}
      >
        <Ionicons
          name={isOptimized ? "checkmark-done-circle" : "alert-circle-outline"}
          size={20}
          color={isOptimized ? mobileTheme.colors.success : mobileTheme.colors.warning}
        />
        <View style={styles.statusTextGroup}>
          <Text
            style={[
              styles.statusTitle,
              { color: isOptimized ? mobileTheme.colors.success : mobileTheme.colors.warning },
            ]}
          >
            {isOptimized ? "Akış Optimize Edildi" : "35 Dakika Gecikme Saptandı"}
          </Text>
          <Text style={styles.statusSubtitle}>
            {isOptimized
              ? "Tüm kalan bloklar tampon süreler korunarak yeni saatlere çekildi."
              : "Önceki derin çalışma uzadı. Kalan 3 görev için akıllı telafi önerisi hazır."}
          </Text>
        </View>
      </View>

      {/* Görev Kaydırma Listesi */}
      <View style={styles.taskList}>
        {INITIAL_DELAYED_TASKS.map(task => (
          <View key={task.id} style={styles.taskItem}>
            <View style={styles.taskMeta}>
              <Text style={styles.taskTitle}>{task.title}</Text>
              <View style={styles.timeRow}>
                <Text style={[styles.timeText, isOptimized && styles.timeTextStrikethrough]}>{task.originalTime}</Text>
                <Ionicons name="arrow-forward" size={14} color={mobileTheme.colors.textMuted} />
                <Text
                  style={[
                    styles.timeTextBold,
                    { color: isOptimized ? mobileTheme.colors.success : mobileTheme.colors.primary },
                  ]}
                >
                  {task.suggestedTime}
                </Text>
              </View>
            </View>

            <View style={styles.offsetBadge}>
              <Text style={styles.offsetText}>{task.delayOffset}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Aksiyon */}
      <View style={styles.actionContainer}>
        {isOptimized ? (
          <Pressable
            style={[styles.mainBtn, styles.mainBtnOutline]}
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="Orijinal programa dön"
          >
            <Text style={[styles.mainBtnText, { color: mobileTheme.colors.text }]}>Orijinal Programa Dön</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.mainBtn}
            onPress={handleOptimize}
            accessibilityRole="button"
            accessibilityLabel="Kalan günü otomatik kaydır ve onayla"
          >
            <Text style={styles.mainBtnText}>Kalan Günü Otomatik Kaydır ve Onayla</Text>
          </Pressable>
        )}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    marginBottom: 12,
    gap: 10,
  },
  statusTextGroup: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
  },
  statusSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    color: mobileTheme.colors.textMuted,
  },
  taskList: {
    gap: 8,
    marginBottom: 14,
  },
  taskItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  taskMeta: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
    marginBottom: 4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  timeTextStrikethrough: {
    textDecorationLine: "line-through",
  },
  timeTextBold: {
    fontSize: 11,
    fontWeight: "700",
  },
  offsetBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  offsetText: {
    fontSize: 10,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  actionContainer: {
    marginTop: 2,
  },
  mainBtn: {
    minHeight: 48,
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  mainBtnOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  mainBtnText: {
    color: mobileTheme.colors.onPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
}));
