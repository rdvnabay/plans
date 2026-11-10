import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Sheet } from "@/components/ui/Sheet";
import { mobileTheme, themedStyles } from "@/theme";

export type CourseOptionItem = {
  id: string;
  name: string;
};

type CourseRecordHubProps = {
  visible: boolean;
  courses: readonly CourseOptionItem[];
  onClose: () => void;
  onOpenAddExam: () => void;
  onOpenCreateCourse: () => void;
  onStartFocus: () => void;
  onOpenSettings: () => void;
};

export function CourseRecordHub({
  visible,
  courses: _courses,
  onClose,
  onOpenAddExam,
  onOpenCreateCourse,
  onStartFocus,
  onOpenSettings,
}: CourseRecordHubProps) {
  return (
    <Sheet visible={visible} title="Dersler Eylem Merkezi" onClose={onClose}>
      <View style={styles.hubContainer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni sınav tarihi ekle"
          onPress={() => {
            onClose();
            onOpenAddExam();
          }}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.iconWrap, { backgroundColor: mobileTheme.colors.accentSoft }]}>
            <Ionicons name="alarm-outline" size={24} color={mobileTheme.colors.accent} />
          </View>
          <View style={styles.cardTextGroup}>
            <Text style={styles.cardTitle}>Sınav Tarihi Ekle</Text>
            <Text style={styles.cardSubtitle}>Vize, final, yazılı veya quiz tarihi belirle</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni ders tanımla"
          onPress={() => {
            onClose();
            onOpenCreateCourse();
          }}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.iconWrap, { backgroundColor: mobileTheme.colors.primarySoft }]}>
            <Ionicons name="book-outline" size={24} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.cardTextGroup}>
            <Text style={styles.cardTitle}>Yeni Ders Ekle</Text>
            <Text style={styles.cardSubtitle}>Ders adı, öğretmen ve derslik bilgilerini tanımla</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ders odaklanma sayacı başlat"
          onPress={() => {
            onClose();
            onStartFocus();
          }}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.iconWrap, { backgroundColor: mobileTheme.colors.primarySoft }]}>
            <Ionicons name="timer-outline" size={24} color={mobileTheme.colors.primary} />
          </View>
          <View style={styles.cardTextGroup}>
            <Text style={styles.cardTitle}>Çalışma / Odak Sayacı</Text>
            <Text style={styles.cardSubtitle}>Çalış → Dinlen → Tekrar Başla döngüsü başlat</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Zil ve teneffüs saatlerini düzenle"
          onPress={() => {
            onClose();
            onOpenSettings();
          }}
          style={({ pressed }) => [styles.actionCard, pressed && styles.pressed]}
        >
          <View style={[styles.iconWrap, { backgroundColor: mobileTheme.colors.surfaceRaised }]}>
            <Ionicons name="options-outline" size={24} color={mobileTheme.colors.textSecondary} />
          </View>
          <View style={styles.cardTextGroup}>
            <Text style={styles.cardTitle}>Zil ve Teneffüs Saatleri</Text>
            <Text style={styles.cardSubtitle}>Ders süresi, teneffüs ve öğle arasını ayarla</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={mobileTheme.colors.textMuted} />
        </Pressable>
      </View>
    </Sheet>
  );
}

const styles = themedStyles(() => ({
  hubContainer: {
    gap: 12,
    paddingBottom: 20,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: mobileTheme.radius.lg,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: mobileTheme.radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTextGroup: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
  },
}));
