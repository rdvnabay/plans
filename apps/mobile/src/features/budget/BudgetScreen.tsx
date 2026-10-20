import { useState } from "react";
import { Text, View } from "react-native";
import type { BudgetEntryDto } from "@personalhub/api-client";
import { toDateKey } from "@personalhub/shared";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { MonthlyCalendar } from "@/components/MonthlyCalendar";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { ListRow } from "@/components/ui/ListRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getMutationError, QueryState } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatRow, StatTile } from "@/components/ui/StatTile";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import {
  formatMoney,
  parseAmount,
  useBudgetEntries,
  useCreateBudgetEntry,
  useDeleteBudgetEntry,
} from "@/features/budget/api";
import { dayKeyOf, formatDayTitle, useMonthSelection, type ModuleSection } from "@/features/modules/shared";
import { mobileTheme, themedStyles } from "@/theme";

const INCOME = 1;
const EXPENSE = 2;

const sections = [
  { value: "log", label: "Ekle" },
  { value: "history", label: "Geçmiş" },
  { value: "stats", label: "Dağılım" },
] as const;

const scopes = [
  { value: "1", label: "Kişisel" },
  { value: "2", label: "Aile" },
] as const;

const entryTypes = [
  { value: "2", label: "Gider" },
  { value: "1", label: "Gelir" },
] as const;

const categoriesByType: Record<number, readonly string[]> = {
  [EXPENSE]: ["Market", "Yemek", "Ulaşım", "Fatura", "Eğitim", "Sağlık", "Giyim", "Eğlence"],
  [INCOME]: ["Maaş", "Ek gelir", "Burs", "Hediye"],
};

const amountPresets = [50, 100, 250, 500];

export function BudgetScreen() {
  const [section, setSection] = useState<ModuleSection>("log");
  const [scope, setScope] = useState<"1" | "2">("1");
  const selection = useMonthSelection();
  const entries = useBudgetEntries(Number(scope), selection.month);

  return (
    <Screen>
      <ScreenHeader
        showBack
        title="Bütçe"
        subtitle={`${selection.month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} gelir ve giderlerin.`}
      />
      <SegmentedControl options={scopes} value={scope} onChange={setScope} />
      <QueryState query={entries} loadingText="Kayıtlar yükleniyor…">
        {data => {
          const income = sum(data, INCOME);
          const expense = sum(data, EXPENSE);
          return (
            <StatRow>
              <StatTile label="Gelir" value={formatMoney(income)} />
              <StatTile label="Gider" value={formatMoney(expense)} />
              <StatTile label="Kalan" value={formatMoney(income - expense)} />
            </StatRow>
          );
        }}
      </QueryState>
      <SegmentedControl options={sections} value={section} onChange={setSection} />
      {section === "log" ? (
        <AddEntrySection scope={Number(scope)} />
      ) : section === "history" ? (
        <HistorySection entries={entries.data ?? []} selection={selection} />
      ) : (
        <BreakdownSection entries={entries.data ?? []} />
      )}
    </Screen>
  );
}

function sum(entries: readonly BudgetEntryDto[], type: number): number {
  return entries.filter(entry => entry.type === type).reduce((total, entry) => total + entry.amount, 0);
}

function AddEntrySection({ scope }: { scope: number }) {
  const create = useCreateBudgetEntry();
  const [type, setType] = useState<"1" | "2">("2");
  const [amountText, setAmountText] = useState("");
  const [category, setCategory] = useState("Market");
  const [customCategory, setCustomCategory] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [submitted, setSubmitted] = useState(false);

  const amount = parseAmount(amountText);
  const amountInvalid = !Number.isFinite(amount) || amount <= 0;
  const finalCategory = category === "Diğer" ? customCategory.trim() : category;
  const categoryOptions = [...(categoriesByType[Number(type)] ?? []), "Diğer"];

  const changeType = (next: "1" | "2") => {
    setType(next);
    setCategory(categoriesByType[Number(next)]?.[0] ?? "Diğer");
  };

  const save = () => {
    setSubmitted(true);
    setStatus(null);
    if (amountInvalid || !finalCategory) return;
    create.mutate(
      {
        scope,
        type: Number(type),
        amount,
        category: finalCategory,
        description: note.trim() || undefined,
        entryDate: toDateKey(new Date()),
      },
      {
        onSuccess: () => {
          setStatus({ tone: "success", text: `${finalCategory} · ${formatMoney(amount)} kaydedildi.` });
          setAmountText("");
          setNote("");
          setSubmitted(false);
        },
        onError: error => setStatus({ tone: "error", text: getMutationError(error, "Kayıt eklenemedi.") }),
      }
    );
  };

  return (
    <Card>
      <SegmentedControl options={entryTypes} value={type} onChange={changeType} />
      <TextField
        label="Tutar (₺)"
        emphasized
        value={amountText}
        onChangeText={setAmountText}
        keyboardType="decimal-pad"
        placeholder="0"
        error={submitted && amountInvalid ? "Sıfırdan büyük bir tutar gir." : undefined}
      />
      <View style={styles.chips}>
        {amountPresets.map(preset => (
          <Chip
            key={preset}
            label={formatMoney(preset)}
            selected={amount === preset}
            onPress={() => setAmountText(String(preset))}
          />
        ))}
      </View>
      <Text style={styles.label}>Kategori</Text>
      <View style={styles.chips}>
        {categoryOptions.map(option => (
          <Chip key={option} label={option} selected={category === option} onPress={() => setCategory(option)} />
        ))}
      </View>
      {category === "Diğer" ? (
        <TextField
          label="Kategori adı"
          value={customCategory}
          onChangeText={setCustomCategory}
          placeholder="Örn. Kırtasiye"
          error={submitted && !finalCategory ? "Kategori adı yaz." : undefined}
        />
      ) : null}
      <TextField label="Not (isteğe bağlı)" value={note} onChangeText={setNote} placeholder="Kısa bir açıklama" />
      <StatusMessage status={status} />
      <Button label={type === "2" ? "Gideri kaydet" : "Geliri kaydet"} loading={create.isPending} onPress={save} />
    </Card>
  );
}

type HistoryProps = {
  entries: readonly BudgetEntryDto[];
  selection: ReturnType<typeof useMonthSelection>;
};

function HistorySection({ entries, selection }: HistoryProps) {
  const remove = useDeleteBudgetEntry();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const values = entries.reduce<Record<string, number>>((map, entry) => {
    const key = dayKeyOf(entry.entryDate);
    map[key] = (map[key] ?? 0) + entry.amount;
    return map;
  }, {});
  const dayEntries = entries.filter(entry => dayKeyOf(entry.entryDate) === selection.selectedDate);

  return (
    <>
      <MonthlyCalendar
        month={selection.month}
        values={values}
        selectedDate={selection.selectedDate}
        onSelect={selection.setSelectedDate}
        onMonthChange={selection.setMonth}
        valueLabel="lira hareket"
      />
      <Card>
        <SectionHeader title={formatDayTitle(selection.selectedDate)} />
        {dayEntries.length ? (
          dayEntries.map(entry => {
            const confirming = pendingDelete === entry.id;
            return (
              <ListRow
                key={entry.id}
                icon={entry.type === INCOME ? "arrow-down-circle-outline" : "arrow-up-circle-outline"}
                iconColor={entry.type === INCOME ? mobileTheme.colors.success : mobileTheme.colors.danger}
                iconTint={mobileTheme.colors.surfaceRaised}
                title={entry.category}
                subtitle={`${entry.type === INCOME ? "+" : "−"}${formatMoney(entry.amount)}${entry.description ? ` · ${entry.description}` : ""}`}
                trailing={
                  confirming ? (
                    <Button
                      label="Sil"
                      variant="danger"
                      block={false}
                      loading={remove.isPending}
                      onPress={() => remove.mutate(entry.id, { onSettled: () => setPendingDelete(null) })}
                    />
                  ) : (
                    <IconButton
                      icon="trash-outline"
                      label={`${entry.category} kaydını sil`}
                      variant="plain"
                      onPress={() => setPendingDelete(entry.id)}
                    />
                  )
                }
              />
            );
          })
        ) : (
          <Text style={styles.muted}>Bu gün gelir veya gider kaydı yok.</Text>
        )}
      </Card>
    </>
  );
}

function BreakdownSection({ entries }: { entries: readonly BudgetEntryDto[] }) {
  const expenses = entries.filter(entry => entry.type === EXPENSE);
  const total = expenses.reduce((sumValue, entry) => sumValue + entry.amount, 0);
  const byCategory = Object.entries(
    expenses.reduce<Record<string, number>>((map, entry) => {
      map[entry.category] = (map[entry.category] ?? 0) + entry.amount;
      return map;
    }, {})
  ).sort((first, second) => second[1] - first[1]);

  return (
    <Card>
      <SectionHeader title="Giderler nereye gitti?" />
      {byCategory.length ? (
        byCategory.map(([name, value]) => (
          <View key={name} style={styles.breakdown}>
            <View style={styles.breakdownHeading}>
              <Text style={styles.breakdownName}>{name}</Text>
              <Text style={styles.value}>{formatMoney(value)}</Text>
            </View>
            <ProgressBar
              value={total ? value / total : 0}
              color={mobileTheme.colors.warning}
              label={`${name} giderlerin yüzde ${total ? Math.round((value / total) * 100) : 0}`}
            />
          </View>
        ))
      ) : (
        <Text style={styles.muted}>Bu ay için gider kaydı yok.</Text>
      )}
    </Card>
  );
}

const styles = themedStyles(() => ({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  value: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary, fontVariant: ["tabular-nums"] },
  muted: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  breakdown: { gap: 6 },
  breakdownHeading: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  breakdownName: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
}));
