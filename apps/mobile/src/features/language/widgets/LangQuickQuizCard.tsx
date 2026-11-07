import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type QuizOption = {
  id: string;
  label: string;
  text: string;
};

const OPTIONS: QuizOption[] = [
  { id: "A", label: "A", text: "at" },
  { id: "B", label: "B", text: "in" },
  { id: "C", label: "C", text: "on" },
  { id: "D", label: "D", text: "with" },
];

const CORRECT_ID = "B";

/**
 * İnteraktif hızlı tek soruluk dil bilgisi & kelime mini testi.
 */
export function LangQuickQuizCard() {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === CORRECT_ID;

  const handleSelect = (id: string) => {
    if (!isAnswered) {
      setSelectedOption(id);
    }
  };

  const handleReset = () => {
    setSelectedOption(null);
  };

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Skor */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="help-circle-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Hızlı Sınav</Text>
            <Text style={styles.cardSubtitle}>Edat & Kalıp Kullanımı</Text>
          </View>
        </View>

        {isAnswered && (
          <Pressable
            accessibilityLabel="Soruyu sıfırla"
            accessibilityRole="button"
            style={styles.resetBtn}
            onPress={handleReset}
          >
            <Ionicons name="refresh-outline" size={14} color={mobileTheme.colors.textMuted} />
            <Text style={styles.resetText}>Tekrar</Text>
          </Pressable>
        )}
      </View>

      {/* Soru Cümlesi */}
      <View style={styles.questionBox}>
        <Text style={styles.questionText}>
          &ldquo;She has always been proficient <Text style={styles.blankLine}>_____</Text> resolving conflicts.&rdquo;
        </Text>
      </View>

      {/* Şıklar */}
      <View style={styles.optionsGrid}>
        {OPTIONS.map(opt => {
          const isSelected = selectedOption === opt.id;
          const isOptionCorrect = opt.id === CORRECT_ID;

          let btnStyle = styles.optionBtn;
          let textStyle = styles.optionText;

          if (isAnswered) {
            if (isOptionCorrect) {
              btnStyle = styles.optionBtnCorrect;
              textStyle = styles.optionTextCorrect;
            } else if (isSelected) {
              btnStyle = styles.optionBtnWrong;
              textStyle = styles.optionTextWrong;
            }
          }

          return (
            <Pressable
              key={opt.id}
              accessibilityLabel={`Şık ${opt.label}: ${opt.text}`}
              accessibilityRole="button"
              disabled={isAnswered}
              style={[btnStyle, !isAnswered && styles.btnInteractive]}
              onPress={() => handleSelect(opt.id)}
            >
              <Text style={styles.optionLetter}>{opt.label}</Text>
              <Text style={textStyle}>{opt.text}</Text>
              {isAnswered && isOptionCorrect && (
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={mobileTheme.colors.success}
                  style={styles.feedbackIcon}
                />
              )}
              {isAnswered && isSelected && !isCorrect && (
                <Ionicons name="close-circle" size={16} color={mobileTheme.colors.danger} style={styles.feedbackIcon} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Açıklama / Geri Bildirim */}
      {isAnswered && (
        <View style={[styles.feedbackBox, isCorrect ? styles.feedbackBoxCorrect : styles.feedbackBoxWrong]}>
          <Text style={[styles.feedbackTitle, isCorrect ? styles.feedbackTextCorrect : styles.feedbackTextWrong]}>
            {isCorrect ? "Tebrikler! Doğru cevap (in)" : "Yanlış! Doğru cevap (in)"}
          </Text>
          <Text style={styles.feedbackDesc}>
            &apos;Proficient&apos; sıfatı bir alandaki yetkinliği belirtirken daima &apos;in&apos; edatıyla kullanılır
            (Proficient in Spanish / in coding).
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    padding: 16,
    gap: 12,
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
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.full,
  },
  resetText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
    fontWeight: "600",
  },
  questionBox: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    padding: 14,
    borderRadius: mobileTheme.radius.md,
  },
  questionText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    lineHeight: 22,
    color: mobileTheme.colors.text,
  },
  blankLine: {
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  optionsGrid: {
    gap: 8,
  },
  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  btnInteractive: {
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  optionBtnCorrect: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.success,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  optionBtnWrong: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.danger,
    borderRadius: mobileTheme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  optionLetter: {
    ...mobileTheme.type.label,
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    width: 18,
  },
  optionText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
    flex: 1,
  },
  optionTextCorrect: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.success,
    flex: 1,
  },
  optionTextWrong: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.danger,
    flex: 1,
  },
  feedbackIcon: {
    marginLeft: "auto",
  },
  feedbackBox: {
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: mobileTheme.colors.border,
  },
  feedbackBoxCorrect: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  feedbackBoxWrong: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  feedbackTitle: {
    ...mobileTheme.type.label,
    fontSize: 12,
  },
  feedbackTextCorrect: {
    color: mobileTheme.colors.success,
  },
  feedbackTextWrong: {
    color: mobileTheme.colors.danger,
  },
  feedbackDesc: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    lineHeight: 16,
    color: mobileTheme.colors.textMuted,
  },
}));
