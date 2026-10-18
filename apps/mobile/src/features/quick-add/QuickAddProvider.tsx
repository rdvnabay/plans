import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { createEmptyDayPlan, suggestBlockStart, toDateKey } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { PlanForm } from "@/features/plan/PlanForm";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";

type QuickAddContextValue = {
  /** Ortadaki + düğmesinin açtığı "Plan ekle" panelini açar (bugüne plan ekler). */
  openQuickAdd: () => void;
};

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function QuickAddProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [session, setSession] = useState(0);

  const openQuickAdd = useCallback(() => {
    setSession(value => value + 1);
    setVisible(true);
  }, []);
  const close = useCallback(() => setVisible(false), []);
  const value = useMemo(() => ({ openQuickAdd }), [openQuickAdd]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title="Plan ekle" onClose={close}>
        <PlanQuickAdd key={session} onDone={close} />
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
  const now = new Date();
  const initialStart = suggestBlockStart(plan, now.getHours() * 60 + now.getMinutes());

  return (
    <View style={styles.section}>
      <Text style={styles.hint}>Bugünün planına eklenir. Başka bir gün için Plan sekmesini kullan.</Text>
      <PlanForm
        defaultStart={initialStart}
        existingBlocks={plan.activities}
        submitLabel="Bugüne ekle"
        onSubmit={draft => {
          void planActions.addBlock(todayKey, draft);
          onDone();
        }}
      />
    </View>
  );
}


const styles = themedStyles(() => ({
  section: { gap: 12 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, marginBottom: 4 },
}));
