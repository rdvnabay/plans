import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import type { CalendarDomain } from "@/features/calendar/widgets/CalendarCategoryFilterCard";
import { mobileTheme, themedStyles } from "@/theme";

type AgendaItem = {
  id: string;
  time: string;
  title: string;
  domain: CalendarDomain;
  domainLabel: string;
  isDone: boolean;
};

function getDomainColor(domain: CalendarDomain) {
  switch (domain) {
    case "exam":
      return mobileTheme.colors.primary;
    case "sports":
      return mobileTheme.colors.success;
    case "books":
      return mobileTheme.colors.accent;
    case "work":
      return mobileTheme.colors.warning;
    default:
      return mobileTheme.colors.textSecondary;
  }
}

type CalendarAgendaStreamCardProps = {
  dateLabel: string;
  filterDomain: CalendarDomain;
  onAddPlan: () => void;
};

const MOCK_AGENDA: AgendaItem[] = [
  {
    id: "a1",
    time: "08:30 - 10:00",
    title: "TYT Matematik Problem Çözüm Bloğu",
    domain: "exam",
    domainLabel: "Sınav",
    isDone: true,
  },
  {
    id: "a2",
    time: "10:30 - 11:30",
    title: "İngilizce B2 Listening & Kelime Kartları",
    domain: "work",
    domainLabel: "Çalışma",
    isDone: true,
  },
  {
    id: "a3",
    time: "14:00 - 15:00",
    title: "Dune - 35 Sayfa Okuma Seansı",
    domain: "books",
    domainLabel: "Kitap",
    isDone: false,
  },
  {
    id: "a4",
    time: "16:30 - 17:30",
    title: "5K Tempolu Koşu & Esneme",
    domain: "sports",
    domainLabel: "Spor",
    isDone: false,
  },
  {
    id: "a5",
    time: "20:00 - 20:45",
    title: "Haftalık Finansal Gözden Geçirme",
    domain: "work",
    domainLabel: "Çalışma",
    isDone: false,
  },
];

export function CalendarAgendaStreamCard({
  dateLabel,
  filterDomain,
  onAddPlan: _onAddPlan,
}: CalendarAgendaStreamCardProps) {
  const filteredItems = filterDomain === "all" ? MOCK_AGENDA : MOCK_AGENDA.filter(item => item.domain === filterDomain);

  return (
    <Card style={styles.card}>
      {/* Başlık Satırı */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={styles.iconBadge}>
            <Ionicons name="list-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Günün Ajandası</Text>
            <Text style={styles.cardSubtitle}>{dateLabel}</Text>
          </View>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filteredItems.length} Etkinlik</Text>
        </View>
      </View>

      {/* Ajanda Listesi */}
      <View style={styles.agendaList}>
        {filteredItems.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={32} color={mobileTheme.colors.textMuted} />
            <Text style={styles.emptyText}>Bu filtreye uygun etkinlik bulunamadı.</Text>
          </View>
        ) : (
          filteredItems.map(item => {
            const domainColor = getDomainColor(item.domain);
            return (
              <View key={item.id} style={styles.agendaItemRow}>
                {/* Sol Zaman Çizgisi */}
                <View style={styles.timelineCol}>
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: item.isDone ? mobileTheme.colors.success : domainColor },
                    ]}
                  />
                  <View style={styles.timelineLine} />
                </View>

                {/* Etkinlik Detayı */}
                <View style={styles.contentCol}>
                  <View style={styles.metaRow}>
                    <Text style={styles.timeText}>{item.time}</Text>
                    <View style={styles.domainBadge}>
                      <Text style={[styles.domainText, { color: domainColor }]}>{item.domainLabel}</Text>
                    </View>
                  </View>

                  <Text numberOfLines={2} style={[styles.itemTitle, item.isDone && styles.itemTitleDone]}>
                    {item.title}
                  </Text>
                </View>

                {/* Tamamlandı İkonu */}
                <View style={styles.checkCol}>
                  <Ionicons
                    name={item.isDone ? "checkmark-circle" : "ellipse-outline"}
                    size={20}
                    color={item.isDone ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
                  />
                </View>
              </View>
            );
          })
        )}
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
  countBadge: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: mobileTheme.radius.sm,
  },
  countText: {
    ...mobileTheme.type.caption,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
  },
  agendaList: {
    gap: 10,
  },
  agendaItemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  timelineCol: {
    alignItems: "center",
    paddingTop: 3,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: mobileTheme.colors.border,
    marginTop: 4,
  },
  contentCol: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  timeText: {
    ...mobileTheme.type.caption,
    fontSize: 11,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  domainBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  domainText: {
    ...mobileTheme.type.caption,
    fontSize: 10,
    fontWeight: "700",
  },
  itemTitle: {
    ...mobileTheme.type.body,
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  itemTitleDone: {
    textDecorationLine: "line-through",
    color: mobileTheme.colors.textMuted,
  },
  checkCol: {
    paddingTop: 2,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
  },
}));
