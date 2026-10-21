import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AccessibilityInfo, Text, View } from "react-native";
import { createEmptyDayPlan, logicalDayKey, logicalMinutesOfDay, suggestBlockStart } from "@personalhub/shared";
import { SegmentedControl } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { PlanForm } from "@/features/plan/PlanForm";
import { planActions, useDayPlan } from "@/features/plan/planStore";
import { mobileTheme, themedStyles } from "@/theme";
import { LogQuickAdd } from "./LogQuickAdd";

type QuickAddMode = "log" | "plan";

type QuickAddContextValue = {
  /** Ortadaki + panelini açar: "Yaptım" (kayıt) ya da "Planla" (bugüne plan); son kullanılan mod seçili gelir. */
  openQuickAdd: (mode?: QuickAddMode) => void;
};

const MODE_OPTIONS: { value: QuickAddMode; label: string }[] = [
  { value: "log", label: "Yaptım" },
  { value: "plan", label: "Planla" },
];

const modeStorageKey = "personalhub.mobile.quick-add-mode.v1";

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function QuickAddProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [session, setSession] = useState(0);
  const [mode, setMode] = useState<QuickAddMode>("log");
  const [toast, setToast] = useState<UndoToastState>(null);

  useEffect(() => {
    // İlk açılışta "Yaptım"; sonrasında son kullanılan mod.
    AsyncStorage.getItem(modeStorageKey)
      .then(saved => {
        if (saved === "log" || saved === "plan") setMode(saved);
      })
      .catch(() => undefined);
  }, []);

  const changeMode = useCallback((next: QuickAddMode) => {
    setMode(next);
    void AsyncStorage.setItem(modeStorageKey, next).catch(() => undefined);
  }, []);

  const openQuickAdd = useCallback(
    (requested?: QuickAddMode) => {
      if (requested) changeMode(requested);
      setSession(value => value + 1);
      setVisible(true);
    },
    [changeMode]
  );
  const close = useCallback(() => setVisible(false), []);
  const finish = useCallback((message: string) => {
    setVisible(false);
    setToast({ id: `${Date.now()}`, message });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);
  const value = useMemo(() => ({ openQuickAdd }), [openQuickAdd]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title={mode === "log" ? "Kayıt ekle" : "Plan ekle"} onClose={close}>
        <View style={styles.section}>
          <SegmentedControl options={MODE_OPTIONS} value={mode} onChange={changeMode} />
          {mode === "log" ? (
            <LogQuickAdd key={`log-${session}`} onDone={finish} />
          ) : (
            <PlanQuickAdd key={`plan-${session}`} onDone={finish} />
          )}
        </View>
      </Sheet>
      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </QuickAddContext.Provider>
  );
}

export function useQuickAdd(): QuickAddContextValue {
  const context = useContext(QuickAddContext);
  if (!context) throw new Error("useQuickAdd must be used inside QuickAddProvider.");
  return context;
}

function PlanQuickAdd({ onDone }: { onDone: (message: string) => void }) {
  const now = new Date();
  const todayKey = logicalDayKey(now);
  const plan = useDayPlan(todayKey) ?? createEmptyDayPlan();
  // Gün ve dakika aynı mantıksal günden: 01:30 önceki günün 25:30'udur, o güne geçmiş saat önerilmez.
  const initialStart = suggestBlockStart(plan, logicalMinutesOfDay(now));

  return (
    <View style={styles.section}>
      <Text style={styles.hint}>Bugünün planına eklenir. Başka bir gün için Plan sekmesini kullan.</Text>
      <PlanForm
        defaultStart={initialStart}
        existingBlocks={plan.activities}
        submitLabel="Bugüne ekle"
        onSubmit={draft => {
          void planActions.addBlock(todayKey, draft);
          onDone(`“${draft.title}” bugünün planına eklendi.`);
        }}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  section: { gap: 16 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted, marginBottom: 4 },
}));
