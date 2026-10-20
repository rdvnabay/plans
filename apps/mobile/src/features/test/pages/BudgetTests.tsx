import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { FeatureCard } from "@/features/test/FeatureCard";
import { formatMoney, PreviewLabel } from "@/features/test/testKit";
import { mobileTheme, themedStyles } from "@/theme";

/** Bütçe için özellik önerileri; mevcut gelir/gider kaydı ve dağılımında olmayan limit ve planlama tarafı. */
export function BudgetTests() {
  return (
    <View style={styles.stack}>
      <CategoryLimits />
      <SafeToSpend />
      <Recurring />
      <SavingsGoal />
    </View>
  );
}

const limits = [
  { label: "Market", icon: "cart-outline", spent: 4200, limit: 6000 },
  { label: "Yemek", icon: "restaurant-outline", spent: 2850, limit: 3000 },
  { label: "Ulaşım", icon: "bus-outline", spent: 1900, limit: 1500 },
  { label: "Eğlence", icon: "film-outline", spent: 600, limit: 1500 },
] as const;

function CategoryLimits() {
  return (
    <FeatureCard
      code="B1"
      kind="must"
      title="Kategori limitleri"
      why="Her kategoriye aylık limit; kalan tutar ve ayın hangi noktasında olunduğu birlikte. %80'de uyarı, aşımda yargısız bilgi."
    >
      {limits.map(item => {
        const ratio = item.spent / item.limit;
        const color =
          ratio > 1
            ? mobileTheme.colors.danger
            : ratio >= 0.8
              ? mobileTheme.colors.warning
              : mobileTheme.colors.success;
        const left = item.limit - item.spent;
        return (
          <View key={item.label} style={styles.limit}>
            <View style={styles.limitHead}>
              <Ionicons name={item.icon} size={18} color={mobileTheme.colors.textSecondary} />
              <Text style={styles.limitLabel}>{item.label}</Text>
              <Text style={[styles.limitLeft, { color }]}>
                {left >= 0 ? `${formatMoney(left)} kaldı` : `${formatMoney(-left)} aşıldı`}
              </Text>
            </View>
            <ProgressBar
              value={ratio}
              color={color}
              label={`${item.label}: ${formatMoney(item.spent)} / ${formatMoney(item.limit)}`}
            />
          </View>
        );
      })}
      <Text style={styles.caption}>Ayın 19’u · ayın %61’i geçti</Text>
    </FeatureCard>
  );
}

const INCOME = 32000;
const FIXED = 14500;
const SPENT = 11200;
const DAYS_LEFT = 12;

function SafeToSpend() {
  const [saving, setSaving] = useState(3000);
  const daily = (INCOME - FIXED - SPENT - saving) / DAYS_LEFT;
  return (
    <FeatureCard
      code="B2"
      kind="must"
      title="Bugün harcayabileceğin"
      why="Tüm bütçe tek sayıya iner: sabit giderler ve birikim ayrıldıktan sonra ay sonuna kadar günlük güvenli tutar."
    >
      <View style={styles.safe} accessible accessibilityLabel={`Bugün güvenle harcayabileceğin ${formatMoney(daily)}`}>
        <Text style={styles.caption}>Bugün güvenle harcayabileceğin</Text>
        <Text style={[styles.safeValue, daily < 0 && styles.negative]}>{formatMoney(daily)}</Text>
        <Text style={styles.caption}>Ay sonuna {DAYS_LEFT} gün</Text>
      </View>
      <PreviewLabel>BU AY BİRİKİME AYIR</PreviewLabel>
      <View style={styles.chips}>
        {[0, 3000, 5000].map(value => (
          <Chip
            key={value}
            label={value === 0 ? "Ayırma" : formatMoney(value)}
            selected={saving === value}
            onPress={() => setSaving(value)}
          />
        ))}
      </View>
      <View style={styles.equation}>
        <Text style={styles.equationText}>
          {formatMoney(INCOME)} gelir − {formatMoney(FIXED)} sabit − {formatMoney(SPENT)} harcanan −{" "}
          {formatMoney(saving)} birikim
        </Text>
      </View>
    </FeatureCard>
  );
}

const bills = [
  { label: "Kira", day: 1, amount: 12000, icon: "home-outline" },
  { label: "İnternet", day: 22, amount: 450, icon: "wifi-outline" },
  { label: "Müzik aboneliği", day: 24, amount: 60, icon: "musical-notes-outline" },
  { label: "Telefon", day: 28, amount: 390, icon: "phone-portrait-outline" },
] as const;

function Recurring() {
  const [paid, setPaid] = useState<string[]>(["Kira"]);
  const upcoming = bills.filter(bill => !paid.includes(bill.label)).reduce((sum, bill) => sum + bill.amount, 0);

  return (
    <FeatureCard
      code="B3"
      kind="must"
      title="Düzenli ödemeler ve abonelikler"
      why="Kira, fatura ve abonelikler bir kez girilir; her ay kendiliğinden gelir, yaklaşan ödeme önceden görünür."
    >
      <Text style={styles.body}>
        Ay sonuna kadar <Text style={styles.strong}>{formatMoney(upcoming)}</Text> ödeme var
      </Text>
      {bills.map(bill => {
        const isPaid = paid.includes(bill.label);
        return (
          <Pressable
            key={bill.label}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isPaid }}
            accessibilityLabel={`${bill.label}, her ayın ${bill.day}. günü, ${formatMoney(bill.amount)}`}
            onPress={() =>
              setPaid(previous => (isPaid ? previous.filter(label => label !== bill.label) : [...previous, bill.label]))
            }
            style={styles.bill}
          >
            <View style={styles.billDay}>
              <Text style={styles.billDayText}>{bill.day}</Text>
            </View>
            <Ionicons name={bill.icon} size={20} color={mobileTheme.colors.textSecondary} />
            <Text style={[styles.billLabel, isPaid && styles.paid]}>{bill.label}</Text>
            <Text style={[styles.billAmount, isPaid && styles.paid]}>{formatMoney(bill.amount)}</Text>
            <Ionicons
              name={isPaid ? "checkmark-circle" : "ellipse-outline"}
              size={22}
              color={isPaid ? mobileTheme.colors.success : mobileTheme.colors.textMuted}
            />
          </Pressable>
        );
      })}
    </FeatureCard>
  );
}

function SavingsGoal() {
  const [saved, setSaved] = useState(18500);
  const goal = 40000;
  const monthly = 3000;
  const monthsLeft = Math.ceil(Math.max(goal - saved, 0) / monthly);

  return (
    <FeatureCard
      code="B4"
      kind="plus"
      title="Birikim hedefi (kumbara)"
      why="Somut bir hedef (tatil, bilgisayar) için biriktirmek, harcamayı kısmaktan daha motive edicidir; ne zaman ulaşılacağı hesaplanır."
    >
      <View style={styles.goalHead}>
        <View style={styles.goalIcon}>
          <Ionicons name="airplane-outline" size={22} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.goalTitle}>Yaz tatili</Text>
          <Text style={styles.caption}>
            {formatMoney(saved)} / {formatMoney(goal)}
          </Text>
        </View>
        <Text style={styles.goalPercent}>%{Math.round((saved / goal) * 100)}</Text>
      </View>
      <ProgressBar value={saved / goal} label={`Yaz tatili birikimi yüzde ${Math.round((saved / goal) * 100)}`} />
      <Text style={styles.body}>
        {monthsLeft === 0 ? "Hedefe ulaştın." : `Ayda ${formatMoney(monthly)} ile ${monthsLeft} ayda tamam.`}
      </Text>
      <View style={styles.chips}>
        {[500, 1000, 2500].map(value => (
          <Chip
            key={value}
            label={`+${formatMoney(value)}`}
            onPress={() => setSaved(previous => Math.min(goal, previous + value))}
          />
        ))}
      </View>
    </FeatureCard>
  );
}

const styles = themedStyles(() => ({
  stack: { gap: 16 },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
  strong: { fontWeight: "800" },
  flex: { flex: 1 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  limit: { gap: 6 },
  limitHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  limitLabel: { ...mobileTheme.type.bodyStrong, flex: 1, color: mobileTheme.colors.text },
  limitLeft: { ...mobileTheme.type.label },
  safe: { alignItems: "center", gap: 2, paddingVertical: 8 },
  safeValue: { fontSize: 44, lineHeight: 50, fontWeight: "800", color: mobileTheme.colors.success },
  negative: { color: mobileTheme.colors.danger },
  equation: { padding: 10, borderRadius: mobileTheme.radius.sm, backgroundColor: mobileTheme.colors.surfaceRaised },
  equationText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  bill: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: mobileTheme.touchTarget.min },
  billDay: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  billDayText: { ...mobileTheme.type.label, color: mobileTheme.colors.text },
  billLabel: { ...mobileTheme.type.body, flex: 1, color: mobileTheme.colors.text },
  billAmount: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  paid: { color: mobileTheme.colors.textMuted, textDecorationLine: "line-through" },
  goalHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  goalIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  goalTitle: { ...mobileTheme.type.heading, color: mobileTheme.colors.text },
  goalPercent: { ...mobileTheme.type.heading, color: mobileTheme.colors.primaryDeep },
}));
