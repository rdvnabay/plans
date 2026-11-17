import { createContext, useCallback, useContext, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { logicalDayKey } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { PlanQuickAddLabScreen } from "@/features/plan";

export type QuickAddMode = "log" | "plan";

export type QuickAddOptions = {
  mode?: QuickAddMode;
  dateKey?: string;
  initialStartMinutes?: number;
  initialDurationMinutes?: number;
};

type QuickAddContextValue = {
  /** Bugüne veya seçili tarihe adım adım plan / geçmiş kayıt ekleme panelini açar. */
  openQuickAdd: (options?: QuickAddMode | QuickAddOptions) => void;
  /** Takvim gibi aktif ekranların seçili tarihini alt bara bildirmesi için. */
  setActiveDateKey: (dateKey: string | null) => void;
};

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function QuickAddProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [session, setSession] = useState(0);
  const [targetDateKey, setTargetDateKey] = useState<string | null>(null);
  const [initialSlot, setInitialSlot] = useState<{ startMinutes?: number; durationMinutes?: number }>({});
  const [toast, setToast] = useState<UndoToastState>(null);
  const activeDateKeyRef = useRef<string | null>(null);

  const setActiveDateKey = useCallback((dateKey: string | null) => {
    activeDateKeyRef.current = dateKey;
  }, []);

  const openQuickAdd = useCallback((options?: QuickAddMode | QuickAddOptions) => {
    const explicitDate = typeof options === "object" && options !== null ? options.dateKey : undefined;
    const startMinutes = typeof options === "object" && options !== null ? options.initialStartMinutes : undefined;
    const durationMinutes =
      typeof options === "object" && options !== null ? options.initialDurationMinutes : undefined;
    setTargetDateKey(explicitDate ?? activeDateKeyRef.current ?? null);
    setInitialSlot({
      ...(startMinutes !== undefined ? { startMinutes } : {}),
      ...(durationMinutes !== undefined ? { durationMinutes } : {}),
    });
    setSession(value => value + 1);
    setVisible(true);
  }, []);

  const close = useCallback(() => setVisible(false), []);
  const finish = useCallback((message: string) => {
    setVisible(false);
    setToast({ id: `${Date.now()}`, message });
  }, []);
  const value = useMemo(() => ({ openQuickAdd, setActiveDateKey }), [openQuickAdd, setActiveDateKey]);

  const effectiveDateKey = targetDateKey ?? logicalDayKey(new Date());
  const isPastTarget = effectiveDateKey < logicalDayKey(new Date());

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title={isPastTarget ? "Kayıt ekle" : "Plan ekle"} onClose={close}>
        {visible ? (
          <PlanQuickAddLabScreen
            key={`plan-${session}`}
            dateKey={targetDateKey ?? undefined}
            initialStartMinutes={initialSlot.startMinutes}
            initialDurationMinutes={initialSlot.durationMinutes}
            embedded
            onDone={finish}
          />
        ) : null}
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
