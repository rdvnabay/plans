import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { createEmptyDayPlan, suggestBlockStart, toDateKey } from "@personalhub/shared";
import { SegmentedControl } from "@/components/ui/Chip";
import { ListRow } from "@/components/ui/ListRow";
import { Sheet } from "@/components/ui/Sheet";
import { getVisibleModules } from "@/features/modules/moduleCatalog";
import { BlockForm } from "@/features/plan/BlockForm";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { usePlanCategories } from "@/features/plan/usePlanCategories";
import { useMobilePreferences } from "@/state/MobilePreferences";
import { mobileTheme } from "@/theme";

type QuickAddMode = "plan" | "log";

type QuickAddContextValue = {
  /** Hızlı ekle panelini açar; `mode` verilmezse "Plana ekle" sekmesiyle açılır. */
  openQuickAdd: (mode?: QuickAddMode) => void;
};

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

const modeOptions = [
  { value: "plan", label: "Plana ekle" },
  { value: "log", label: "Kayıt gir" },
] as const;

export function QuickAddProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<QuickAddMode>("plan");
  const [session, setSession] = useState(0);

  const openQuickAdd = useCallback((nextMode: QuickAddMode = "plan") => {
    setMode(nextMode);
    setSession(value => value + 1);
    setVisible(true);
  }, []);
  const close = useCallback(() => setVisible(false), []);
  const value = useMemo(() => ({ openQuickAdd }), [openQuickAdd]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title="Hızlı ekle" onClose={close}>
        <SegmentedControl options={modeOptions} value={mode} onChange={setMode} />
        {mode === "plan" ? <PlanQuickAdd key={session} onDone={close} /> : <LogQuickAdd onDone={close} />}
      </Sheet>
    </QuickAddContext.Provider>
  );
}

export function useQuickAdd(): QuickAddContextValue {
  const context = useContext(QuickAddContext);
  if (!context) throw new Error("useQuickAdd must be used inside QuickAddProvider.");
  return context;
}

function PlanQuickAdd({ onDone }: { onDone: () => void }) {
  const todayKey = toDateKey(new Date());
  const plan = useDayPlan(todayKey) ?? createEmptyDayPlan();
  const categories = usePlanCategories();
  const now = new Date();
  const initialStart = suggestBlockStart(plan, now.getHours() * 60 + now.getMinutes());

  return (
    <View style={styles.section}>
      <Text style={styles.hint}>Bugünün planına eklenir. Başka bir gün için Plan sekmesini kullan.</Text>
      <BlockForm
        initialStart={initialStart}
        categories={categories}
        existingBlocks={plan.activities}
        submitLabel="Bugüne ekle"
        autoFocus
        onSubmit={draft => {
          void planActions.addBlock(todayKey, draft);
          onDone();
        }}
      />
    </View>
  );
}

function LogQuickAdd({ onDone }: { onDone: () => void }) {
  const { enabledModules } = useMobilePreferences();
  const modules = getVisibleModules(enabledModules);

  if (modules.length === 0) {
    return <Text style={styles.hint}>Açık bir alan yok. Profil ekranından alanlarını seçebilirsin.</Text>;
  }

  return (
    <View>
      <Text style={styles.hint}>Tamamladığın bir şeyi ilgili alana kaydet.</Text>
      {modules.map(entry => (
        <ListRow
          key={entry.key}
          icon={entry.icon}
          iconColor={entry.color}
          iconTint={entry.tint}
          title={entry.actionLabel}
          subtitle={entry.title}
          onPress={() => {
            onDone();
            router.push(entry.route);
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, marginBottom: 4 },
});
