import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { mobileTheme, themedStyles } from "@/theme";

type SubjectItem = {
  id: string;
  name: string;
  category: "sayisal" | "sozel";
  masteryPercent: number;
  totalTopics: number;
  completedTopics: number;
  needsReviewTopic?: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const SUBJECTS_DATA: SubjectItem[] = [
  {
    id: "mat",
    name: "Matematik",
    category: "sayisal",
    masteryPercent: 82,
    totalTopics: 28,
    completedTopics: 23,
    needsReviewTopic: "İntegral ve Uygulamaları",
    icon: "calculator-outline",
  },
  {
    id: "tur",
    name: "Türkçe",
    category: "sozel",
    masteryPercent: 90,
    totalTopics: 18,
    completedTopics: 16,
    needsReviewTopic: "Anlatım Bozuklukları",
    icon: "book-outline",
  },
  {
    id: "fiz",
    name: "Fizik",
    category: "sayisal",
    masteryPercent: 68,
    totalTopics: 22,
    completedTopics: 15,
    needsReviewTopic: "Optik & Kırılma",
    icon: "flash-outline",
  },
  {
    id: "kim",
    name: "Kimya",
    category: "sayisal",
    masteryPercent: 76,
    totalTopics: 16,
    completedTopics: 12,
    needsReviewTopic: "Organik Kimya Giriş",
    icon: "flask-outline",
  },
  {
    id: "biyo",
    name: "Biyoloji",
    category: "sayisal",
    masteryPercent: 84,
    totalTopics: 20,
    completedTopics: 17,
    needsReviewTopic: "Bitki Biyolojisi",
    icon: "leaf-outline",
  },
  {
    id: "tar",
    name: "Tarih & Coğrafya",
    category: "sozel",
    masteryPercent: 78,
    totalTopics: 24,
    completedTopics: 19,
    needsReviewTopic: "İklim Tipleri ve Harita",
    icon: "earth-outline",
  },
];

/**
 * Ders ve Konu Hakimiyeti: Ders bazında ilerleme yüzdeleri,
 * kritik tekrar uyarıları ve kategori filtresi.
 */
export function ExamSubjectMasteryCard() {
  const [filter, setFilter] = useState<"all" | "sayisal" | "sozel">("all");
  const [expandedId, setExpandedId] = useState<string | null>("mat");

  const filteredSubjects = SUBJECTS_DATA.filter(item => {
    if (filter === "all") return true;
    return item.category === filter;
  });

  const averageMastery = Math.round(SUBJECTS_DATA.reduce((sum, s) => sum + s.masteryPercent, 0) / SUBJECTS_DATA.length);

  return (
    <Card style={styles.card}>
      {/* Üst Başlık & Ortalama Hakimiyet Rozeti */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="pie-chart-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Ders & Konu Hakimiyeti</Text>
            <Text style={styles.cardSubtitle}>Genel müfredat tamamlama</Text>
          </View>
        </View>

        <View style={styles.avgBadge}>
          <Text style={styles.avgLabel}>Ortalama</Text>
          <Text style={styles.avgValue}>%{averageMastery}</Text>
        </View>
      </View>

      {/* Kategori Filtresi */}
      <View style={styles.filterRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tüm Dersler"
          onPress={() => setFilter("all")}
          style={[styles.filterChip, filter === "all" && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === "all" && styles.filterTextActive]}>
            Tümü ({SUBJECTS_DATA.length})
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sayısal Dersler"
          onPress={() => setFilter("sayisal")}
          style={[styles.filterChip, filter === "sayisal" && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === "sayisal" && styles.filterTextActive]}>Sayısal (4)</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sözel Dersler"
          onPress={() => setFilter("sozel")}
          style={[styles.filterChip, filter === "sozel" && styles.filterChipActive]}
        >
          <Text style={[styles.filterText, filter === "sozel" && styles.filterTextActive]}>Sözel (2)</Text>
        </Pressable>
      </View>

      {/* Ders Listesi */}
      <View style={styles.listContainer}>
        {filteredSubjects.map(subject => {
          const isExpanded = expandedId === subject.id;
          const isHigh = subject.masteryPercent >= 80;
          const isMedium = subject.masteryPercent >= 70 && subject.masteryPercent < 80;

          return (
            <Pressable
              key={subject.id}
              accessibilityRole="button"
              accessibilityLabel={`${subject.name}: %${subject.masteryPercent} hakimiyet`}
              onPress={() => setExpandedId(isExpanded ? null : subject.id)}
              style={[styles.subjectItem, isExpanded && styles.subjectItemExpanded]}
            >
              <View style={styles.subjectRow}>
                <View style={styles.subjectLeft}>
                  <View style={styles.subjectIconWrap}>
                    <Ionicons name={subject.icon} size={16} color={mobileTheme.colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    <Text style={styles.subjectTopics}>
                      {subject.completedTopics}/{subject.totalTopics} Konu Tamamlandı
                    </Text>
                  </View>
                </View>

                <View style={styles.subjectRight}>
                  <Text
                    style={[
                      styles.percentText,
                      {
                        color: isHigh
                          ? mobileTheme.colors.success
                          : isMedium
                            ? mobileTheme.colors.warning
                            : mobileTheme.colors.danger,
                      },
                    ]}
                  >
                    %{subject.masteryPercent}
                  </Text>
                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={16}
                    color={mobileTheme.colors.textMuted}
                  />
                </View>
              </View>

              {/* İlerleme Çubuğu */}
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${subject.masteryPercent}%`,
                      backgroundColor: isHigh
                        ? mobileTheme.colors.success
                        : isMedium
                          ? mobileTheme.colors.accent
                          : mobileTheme.colors.danger,
                    },
                  ]}
                />
              </View>

              {/* Genişletilmiş Detay: Tekrar Uyarısı */}
              {isExpanded && subject.needsReviewTopic && (
                <View style={styles.reviewCallout}>
                  <Ionicons name="alert-circle-outline" size={14} color={mobileTheme.colors.warning} />
                  <View style={styles.reviewContent}>
                    <Text style={styles.reviewTitle}>Acil Tekrar Önerisi:</Text>
                    <Text style={styles.reviewTopic}>{subject.needsReviewTopic}</Text>
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 14,
    padding: 16,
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
    flex: 1,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: mobileTheme.radius.md,
    backgroundColor: mobileTheme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...mobileTheme.type.heading,
    fontSize: 16,
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    color: mobileTheme.colors.textSecondary,
  },
  avgBadge: {
    alignItems: "flex-end",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  avgLabel: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    color: mobileTheme.colors.textMuted,
  },
  avgValue: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
    color: mobileTheme.colors.primary,
  },
  filterRow: {
    flexDirection: "row",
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
  filterText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
  },
  filterTextActive: {
    color: mobileTheme.colors.onPrimary,
  },
  listContainer: {
    gap: 10,
  },
  subjectItem: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: mobileTheme.radius.md,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  subjectItemExpanded: {
    borderColor: mobileTheme.colors.primary,
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subjectLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  subjectIconWrap: {
    width: 32,
    height: 32,
    borderRadius: mobileTheme.radius.sm,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectName: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 14,
    color: mobileTheme.colors.text,
  },
  subjectTopics: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  subjectRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  percentText: {
    ...mobileTheme.type.bodyStrong,
    fontSize: 15,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  reviewCallout: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: mobileTheme.colors.accentSoft,
    padding: 8,
    borderRadius: mobileTheme.radius.sm,
    marginTop: 2,
  },
  reviewContent: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  reviewTitle: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.onAccent,
  },
  reviewTopic: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    color: mobileTheme.colors.onAccent,
  },
}));
