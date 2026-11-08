import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

interface BreakProtocol {
  id: string;
  title: string;
  duration: string;
  benefit: string;
  icon: IconName;
  completed: boolean;
}

const INITIAL_BREAKS: BreakProtocol[] = [
  {
    id: "eye-rest",
    title: "20-20-20 Göz Molası",
    duration: "2 dk",
    benefit: "Göz kaslarını gevşetme ve retina yorgunluğu önleme",
    icon: "eye-outline",
    completed: true,
  },
  {
    id: "spine-stretch",
    title: "Omurga & Boyun Esnetme",
    duration: "5 dk",
    benefit: "Duruş bozukluğu ve sırt kas spazmını engeller",
    icon: "body-outline",
    completed: true,
  },
  {
    id: "box-breathing",
    title: "Kutu Nefesi (4-4-4-4)",
    duration: "3 dk",
    benefit: "Kortizol düşürme ve parasempatik aktivasyon",
    icon: "cloudy-night-outline",
    completed: false,
  },
  {
    id: "water-walk",
    title: "Su & 500 Adım Turu",
    duration: "5 dk",
    benefit: "Kan dolaşımını ve bacak venöz dönüşünü hızlandırır",
    icon: "water-outline",
    completed: false,
  },
];

export function TodayMicroBreaksRegenCard() {
  const [breaks, setBreaks] = useState<BreakProtocol[]>(INITIAL_BREAKS);

  const toggleBreak = (id: string) => {
    setBreaks(prev => prev.map(item => (item.id === id ? { ...item, completed: !item.completed } : item)));
  };

  const completedCount = breaks.filter(b => b.completed).length;

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="refresh-circle-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Mikro Mola & Yenilenme Çizelgesi</Text>
            <Text style={styles.cardSubtitle}>
              {breaks.length} moladan {completedCount} tanesi yapıldı
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.listContainer}>
        {breaks.map(item => {
          const isDone = item.completed;
          return (
            <Pressable
              key={item.id}
              style={[styles.breakRow, isDone && styles.breakRowDone]}
              onPress={() => toggleBreak(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              accessibilityLabel={`${item.title}, ${item.duration}, ${isDone ? "tamamlandı" : "yapılmadı"}`}
            >
              <View style={styles.iconBadge}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={isDone ? mobileTheme.colors.success : mobileTheme.colors.primary}
                />
              </View>

              <View style={styles.breakInfo}>
                <View style={styles.titleLine}>
                  <Text style={[styles.breakTitle, isDone && styles.breakTitleDone]}>{item.title}</Text>
                  <Text style={styles.durationBadge}>{item.duration}</Text>
                </View>
                <Text style={styles.benefitText} numberOfLines={1}>
                  {item.benefit}
                </Text>
              </View>

              <View style={[styles.checkCircle, isDone && styles.checkCircleDone]}>
                {isDone && <Ionicons name="checkmark" size={14} color={mobileTheme.colors.onPrimary} />}
              </View>
            </Pressable>
          );
        })}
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
  listContainer: {
    gap: 8,
  },
  breakRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    minHeight: 52,
    gap: 12,
  },
  breakRowDone: {
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderColor: mobileTheme.colors.border,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  breakInfo: {
    flex: 1,
  },
  titleLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  breakTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  breakTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  durationBadge: {
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textMuted,
  },
  benefitText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: mobileTheme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleDone: {
    borderColor: mobileTheme.colors.success,
    backgroundColor: mobileTheme.colors.success,
  },
}));
