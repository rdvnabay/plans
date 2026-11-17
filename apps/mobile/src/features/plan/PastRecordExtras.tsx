import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Chip } from "@/components/ui/Chip";
import { InlineStepper } from "@/components/ui/InlineStepper";
import { mobileTheme, themedStyles } from "@/theme";

type ExamCounts = { correct: number; incorrect: number; empty: number };

type PastExamQuestionsCardProps = {
  counts: ExamCounts;
  onChange: (next: ExamCounts) => void;
};

/** Geçmiş sınav kaydı için isteğe bağlı hızlı soru sayısı girişi. */
export function PastExamQuestionsCard({ counts, onChange }: PastExamQuestionsCardProps) {
  const [expanded, setExpanded] = useState(false);
  const total = counts.correct + counts.incorrect + counts.empty;
  const summary = total > 0 ? `${counts.correct} D · ${counts.incorrect} Y · ${counts.empty} B` : "İsteğe bağlı · Ekle";

  const stepField = (field: keyof ExamCounts, delta: number) => {
    const nextValue = Math.max(0, Math.min(500, counts[field] + delta));
    onChange({ ...counts, [field]: nextValue });
  };

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Soru sayısı: ${summary}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(current => !current)}
        style={({ pressed }) => [styles.headerRow, pressed && styles.pressed]}
      >
        <View style={styles.headerCopy}>
          <Text style={styles.title}>Soru sayısı</Text>
          <Text style={styles.summary}>{summary}</Text>
        </View>
        <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={mobileTheme.colors.textSecondary} />
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          <View style={styles.chipsRow}>
            {[10, 20, 40].map(preset => (
              <Chip
                key={preset}
                label={`+${preset} Doğru`}
                selected={false}
                onPress={() => stepField("correct", preset)}
              />
            ))}
          </View>
          <View style={styles.stepperRow}>
            <InlineStepper
              label="Doğru"
              display={String(counts.correct)}
              canDecrease={counts.correct > 0}
              canIncrease={total < 500}
              onDecrease={() => stepField("correct", -1)}
              onIncrease={() => stepField("correct", 1)}
            />
            <InlineStepper
              label="Yanlış"
              display={String(counts.incorrect)}
              canDecrease={counts.incorrect > 0}
              canIncrease={total < 500}
              onDecrease={() => stepField("incorrect", -1)}
              onIncrease={() => stepField("incorrect", 1)}
            />
          </View>
          <View style={styles.singleStepperWrap}>
            <InlineStepper
              label="Boş"
              display={String(counts.empty)}
              canDecrease={counts.empty > 0}
              canIncrease={total < 500}
              onDecrease={() => stepField("empty", -1)}
              onIncrease={() => stepField("empty", 1)}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

type PastBookPagesCardProps = {
  book: BookDetailDto;
  startPage: number;
  endPage: number;
  onChangeStart: (page: number) => void;
  onChangeEnd: (page: number) => void;
};

/** Geçmiş kitap kaydı için sayfa aralığı seçici. */
export function PastBookPagesCard({ book, startPage, endPage, onChangeStart, onChangeEnd }: PastBookPagesCardProps) {
  const maxTotal = Math.max(1, book.totalPages);
  const readCount = Math.max(0, endPage - startPage);
  const pageJumps = [10, 20, 30]
    .map(jump => startPage + jump)
    .filter(target => target > startPage && target < maxTotal);

  return (
    <View style={styles.card}>
      <View style={styles.bookHeader}>
        <Text style={styles.title}>Okunan sayfa aralığı</Text>
        <Text style={styles.summary}>
          +{readCount} sayfa · güncel {book.currentPage}/{maxTotal}
        </Text>
      </View>

      <View style={styles.chipsRow}>
        {pageJumps.map(target => (
          <Chip
            key={target}
            label={`+${target - startPage}`}
            selected={endPage === target}
            onPress={() => onChangeEnd(target)}
          />
        ))}
        <Chip label="Kitap sonu" selected={endPage === maxTotal} onPress={() => onChangeEnd(maxTotal)} />
      </View>

      <View style={styles.stepperRow}>
        <InlineStepper
          label="Başlangıç"
          display={String(startPage)}
          canDecrease={startPage > 0}
          canIncrease={startPage < endPage}
          onDecrease={() => onChangeStart(Math.max(0, startPage - 1))}
          onIncrease={() => onChangeStart(Math.min(endPage, startPage + 1))}
        />
        <InlineStepper
          label="Bitiş"
          display={String(endPage)}
          canDecrease={endPage > startPage}
          canIncrease={endPage < maxTotal}
          onDecrease={() => onChangeEnd(Math.max(startPage, endPage - 1))}
          onIncrease={() => onChangeEnd(Math.min(maxTotal, endPage + 1))}
        />
      </View>
    </View>
  );
}

type PastSportDistanceCardProps = {
  distanceKm: number;
  onChange: (value: number) => void;
};

const DISTANCE_PRESETS = [0, 3, 5, 10] as const;

/** Mesafeli spor branşları için isteğe bağlı mesafe seçici. */
export function PastSportDistanceCard({ distanceKm, onChange }: PastSportDistanceCardProps) {
  const rounded = Math.round(distanceKm * 10) / 10;
  const display = rounded > 0 ? `${String(rounded).replace(".", ",")} km` : "Belirtilmedi";

  return (
    <View style={styles.card}>
      <View style={styles.bookHeader}>
        <Text style={styles.title}>Mesafe (isteğe bağlı)</Text>
        <Text style={styles.summary}>{display}</Text>
      </View>

      <View style={styles.chipsRow}>
        {DISTANCE_PRESETS.map(preset => (
          <Chip
            key={preset}
            label={preset === 0 ? "Belirtme" : `${preset} km`}
            selected={rounded === preset}
            onPress={() => onChange(preset)}
          />
        ))}
      </View>

      <View style={styles.singleStepperWrap}>
        <InlineStepper
          label="Mesafe"
          display={rounded > 0 ? `${String(rounded).replace(".", ",")} km` : "0 km"}
          canDecrease={rounded > 0}
          canIncrease={rounded < 300}
          onDecrease={() => onChange(Math.max(0, Math.round((rounded - 0.5) * 10) / 10))}
          onIncrease={() => onChange(Math.min(300, Math.round((rounded + 0.5) * 10) / 10))}
        />
      </View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: mobileTheme.spacing.sm,
    padding: mobileTheme.spacing.sm + mobileTheme.spacing.xs,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  headerRow: {
    minHeight: mobileTheme.touchTarget.min,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  bookHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: mobileTheme.spacing.sm,
    flexWrap: "wrap",
  },
  title: {
    ...mobileTheme.type.captionStrong,
    color: mobileTheme.colors.text,
  },
  summary: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  body: {
    gap: mobileTheme.spacing.sm,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: mobileTheme.spacing.sm,
  },
  stepperRow: {
    flexDirection: "row",
    gap: mobileTheme.spacing.sm,
  },
  singleStepperWrap: {
    flexDirection: "row",
  },
  pressed: {
    opacity: 0.72,
  },
}));
