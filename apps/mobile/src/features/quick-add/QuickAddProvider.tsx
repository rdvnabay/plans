import { createContext, useCallback, useContext, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { AccessibilityInfo, Pressable, Text, View } from "react-native";
import { createEmptyDayPlan, fromDateKey, logicalDayKey, logicalMinutesOfDay, suggestBlockStart } from "@personalhub/shared";
import { Sheet } from "@/components/ui/Sheet";
import { UndoToast, type UndoToastState } from "@/components/ui/UndoToast";
import { quickModules } from "@/features/modules";
import { PlanForm, planActions, useDayPlan } from "@/features/plan";
import { mobileTheme, themedStyles } from "@/theme";

export type QuickAddMode = "log" | "plan";

export type QuickAddOptions = {
  mode?: QuickAddMode;
  dateKey?: string;
};

type QuickAddContextValue = {
  /** Ortadaki + panelini açar: bugüne veya seçili tarihe plan ekleme ve modüllere hızlı geçiş konsolunu gösterir. */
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
    let explicitDate: string | undefined;
    if (typeof options === "object" && options !== null) {
      explicitDate = options.dateKey;
    }
    setTargetDateKey(explicitDate ?? activeDateKeyRef.current ?? null);
    setSession(value => value + 1);
    setVisible(true);
  }, []);

  const close = useCallback(() => setVisible(false), []);
  const finish = useCallback((message: string) => {
    setVisible(false);
    setToast({ id: `${Date.now()}`, message });
    AccessibilityInfo.announceForAccessibility(message);
  }, []);
  const value = useMemo(() => ({ openQuickAdd, setActiveDateKey }), [openQuickAdd, setActiveDateKey]);

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <Sheet visible={visible} title="Plan ekle" onClose={close}>
        <View style={styles.section}>
          {/* Bugün sayfasındaki 6'lı modül hızlı geçiş dock'u */}
          <View style={styles.moduleDockBar}>
            {quickModules.map(m => (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                accessibilityLabel={m.name}
                accessibilityHint={`${m.name} modülünü açar`}
                onPress={() => {
                  close();
                  router.push(m.route);
                }}
                style={({ pressed }) => [styles.moduleDockBtn, pressed && styles.pressed]}
              >
                <Ionicons name={m.icon} size={22} color={mobileTheme.colors.text} />
              </Pressable>
            ))}
          </View>

          <PlanQuickAdd key={`plan-${session}`} dateKey={targetDateKey ?? undefined} onDone={finish} />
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

function PlanQuickAdd({ dateKey, onDone }: { dateKey?: string; onDone: (message: string) => void }) {
  const now = new Date();
  const todayKey = logicalDayKey(now);
  const effectiveDateKey = dateKey ?? todayKey;
  const isToday = effectiveDateKey === todayKey;

  const plan = useDayPlan(effectiveDateKey) ?? createEmptyDayPlan();
  const initialStart = isToday
    ? suggestBlockStart(plan, logicalMinutesOfDay(now))
    : suggestBlockStart(plan, 9 * 60);

  const formattedDate = useMemo(() => {
    if (isToday) return null;
    const d = fromDateKey(effectiveDateKey);
    return d.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
    });
  }, [effectiveDateKey, isToday]);

  const hintText = isToday
    ? "Bugünün planına eklenir. Başka bir gün için Takvim sekmesini kullan."
    : `${formattedDate} tarihindeki plana eklenir.`;

  const submitLabel = isToday ? "Bugüne ekle" : `${formattedDate} gününe ekle`;

  return (
    <View style={styles.planContainer}>
      <Text style={styles.hint}>{hintText}</Text>
      <PlanForm
        defaultStart={initialStart}
        existingBlocks={plan.activities}
        submitLabel={submitLabel}
        onSubmit={draft => {
          void planActions.addBlock(effectiveDateKey, draft);
          onDone(
            isToday
              ? `“${draft.title}” bugünün planına eklendi.`
              : `“${draft.title}” ${formattedDate} planına eklendi.`
          );
        }}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  section: { gap: 16 },
  moduleDockBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  moduleDockBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  pressed: { opacity: 0.75 },
  planContainer: { gap: 12 },
  hint: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));
