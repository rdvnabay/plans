import { createContext, useCallback, useContext, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { PlanQuickAddLabScreen } from "@/features/plan";

export type QuickAddMode = "log" | "plan";

export type QuickAddOptions = {
  mode?: QuickAddMode;
  dateKey?: string;
};

type QuickAddContextValue = {
  /** Bugüne veya seçili tarihe adım adım plan oluşturma panelini açar. */
  openQuickAdd: (options?: QuickAddMode | QuickAddOptions) => void;
  /** Takvim gibi aktif ekranların seçili tarihini alt bara bildirmesi için. */
  setActiveDateKey: (dateKey: string | null) => void;
};

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function QuickAddProvider({ children }: PropsWithChildren) {
  const [visible, setVisible] = useState(false);
  const [session, setSession] = useState(0);
  const [targetDateKey, setTargetDateKey] = useState<string | null>(null);
  const [toast, setToast] = useState<UndoToastState>(null);
  const activeDateKeyRef = useRef<string | null>(null);

  const setActiveDateKey = useCallback((dateKey: string | null) => {
    activeDateKeyRef.current = dateKey;
  }, []);

  const openQuickAdd = useCallback((options?: QuickAddMode | QuickAddOptions) => {
    const explicitDate = typeof options === "object" && options !== null ? options.dateKey : undefined;
    setTargetDateKey(explicitDate ?? activeDateKeyRef.current ?? null);
    setSession(value => value + 1);
    setVisible(true);
  }, []);

  const close = useCallback(() => setVisible(false), []);
  const finish = useCallback((message: string) => {
    setVisible(false);
    setToast({ id: `${Date.now()}`, message });
  }, []);
  const value = useMemo(() => ({ openQuickAdd, setActiveDateKey }), [openQuickAdd, setActiveDateKey]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title="Plan ekle" onClose={close}>
        {visible ? (
          <PlanQuickAddLabScreen
            key={`plan-${session}`}
            dateKey={targetDateKey ?? undefined}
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
