import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SpeakingCardProps = {
  sentence?: string;
  translation?: string;
  phoneticFocus?: string;
};

/**
 * Konuşma, akıcılık ve telaffuz doğruluğu mikro pratik kartı.
 */
export function LangSpeakingPronunciationCard({
  sentence = "I would rather schedule this meeting for tomorrow afternoon.",
  translation = "Bu toplantıyı yarın öğleden sonraya planlamayı tercih ederim.",
  phoneticFocus = "Vurgu: schedule /ˈskɛdʒ.uːl/ & afternoon /ˌɑːf.təˈnuːn/",
}: SpeakingCardProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecorded, setHasRecorded] = useState(false);

  const handleRecordToggle = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasRecorded(true);
    } else {
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setHasRecorded(true);
      }, 2500);
    }
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Skor */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="mic-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün Telaffuz Pratiği</Text>
            <Text style={styles.cardSubtitle}>Akıcılık ve tonlama çalışması</Text>
          </View>
        </View>

        <View style={styles.scoreBadge}>
          <Ionicons name="checkmark-circle" size={13} color={mobileTheme.colors.success} />
          <Text style={styles.scoreText}>%92 Doğruluk</Text>
        </View>
      </View>

      {/* Cümle Kutusu */}
      <View style={styles.sentenceBox}>
        <Text style={styles.sentenceText}>&ldquo;{sentence}&rdquo;</Text>
        <Text style={styles.translationText}>{translation}</Text>
      </View>

      {/* Fonetik İpucu */}
      <View style={styles.phoneticRow}>
        <Ionicons name="volume-medium-outline" size={14} color={mobileTheme.colors.accent} />
        <Text style={styles.phoneticFocusText}>{phoneticFocus}</Text>
      </View>

      {/* Ses Kayıt Eylemi */}
      <View style={styles.actionRow}>
        <Pressable
          accessibilityLabel={isRecording ? "Kaydı durdur" : "Mikrofonla konuşmayı başlat"}
          accessibilityRole="button"
          style={({ pressed }) => [styles.micBtn, isRecording && styles.micBtnRecording, pressed && styles.btnPressed]}
          onPress={handleRecordToggle}
        >
          <Ionicons name={isRecording ? "stop" : "mic"} size={18} color={mobileTheme.colors.surface} />
          <Text style={styles.micBtnText}>
            {isRecording ? "Dinleniyor… (Durdur)" : hasRecorded ? "Tekrar Seslendir" : "Cümleyi Seslendir"}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  scoreText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.success,
    fontWeight: "600",
  },
  sentenceBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 14,
    gap: 6,
  },
  sentenceText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  translationText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    lineHeight: 18,
    color: mobileTheme.colors.textMuted,
    fontStyle: "italic",
  },
  phoneticRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 4,
  },
  phoneticFocusText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  actionRow: {
    paddingTop: 4,
  },
  micBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.primary,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
  },
  micBtnRecording: {
    backgroundColor: mobileTheme.colors.danger,
  },
  btnPressed: {
    opacity: 0.8,
  },
  micBtnText: {
    ...mobileTheme.type.label,
    fontSize: 13,
    color: mobileTheme.colors.surface,
  },
}));
