import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiClient,
  type CreateGoalRequest,
  type GoalDto,
} from "@personalhub/api-client";
import {
  CheckCircle2,
  Clock3,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Input, Select } from "../../shared/ui";
import { confirmWithToast } from "../../shared/confirmWithToast";

const moduleNames: Record<string, string> = {
  exam: "Sınav Hazırlık",
  library: "Kitap Rafı",
  language: "Dil Öğrenme",
  sports: "Spor Takibi",
  islam: "İslami Gelişim",
  tech: "Yazılım & YZ",
};
const goalsQueryKey = ["goals"];

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes
    ? `${hours} sa ${remainingMinutes} dk`
    : `${hours} sa`;
}

export function ModuleGoalsSection({
  moduleKey,
  selected,
  onSelect,
}: {
  moduleKey: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const { data } = useQuery({
    queryKey: goalsQueryKey,
    queryFn: () => apiClient.getGoals().then((response) => response.data),
  });
  const count =
    data?.goals.filter((goal) => goal.moduleKey === moduleKey).length ?? 0;
  return (
    <button
      type="button"
      aria-current={selected ? "page" : undefined}
      onClick={onSelect}
      className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-xs transition-colors ${selected ? "bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}
    >
      <Target className="h-4 w-4" />
      Hedefler
      {count > 0 && (
        <span className="ml-auto rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
          {count}
        </span>
      )}
    </button>
  );
}

export function ModuleGoalsPanel({ moduleKey }: { moduleKey: string }) {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [periodType, setPeriodType] = useState<"weekly" | "monthly">("weekly");
  const [targetHours, setTargetHours] = useState(5);
  const { data, isLoading, isError } = useQuery({
    queryKey: goalsQueryKey,
    queryFn: () => apiClient.getGoals().then((response) => response.data),
  });
  const refreshGoals = async () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: goalsQueryKey }),
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] }),
    ]);
  const createMutation = useMutation({
    mutationFn: (request: CreateGoalRequest) => apiClient.createGoal(request),
    onSuccess: async () => {
      await refreshGoals();
      setTitle("");
      setTargetHours(5);
      setEditingGoalId(null);
      setIsCreateOpen(false);
      toast.success("Hedef kaydedildi.");
    },
    onError: () => toast.error("Hedef kaydedilemedi."),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteGoal(id),
    onSuccess: async () => {
      await refreshGoals();
      toast.success("Hedef silindi.");
    },
    onError: () => toast.error("Hedef silinemedi."),
  });
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: {
        title: string;
        periodType: "weekly" | "monthly";
        targetMinutes: number;
      };
    }) => apiClient.updateGoal(id, request),
    onSuccess: async () => {
      await refreshGoals();
      setTitle("");
      setTargetHours(5);
      setEditingGoalId(null);
      setIsCreateOpen(false);
      toast.success("Hedef güncellendi.");
    },
    onError: () => toast.error("Hedef güncellenemedi."),
  });
  const goals =
    data?.goals.filter((goal) => goal.moduleKey === moduleKey) ?? [];
  const isLibraryGoal = moduleKey === "library";
  const isSportsGoal = moduleKey === "sports";
  const applyReadingPreset = (period: "weekly" | "monthly", hours: number) => {
    setPeriodType(period);
    setTargetHours(hours);
    setTitle(
      period === "weekly"
        ? `Haftada ${hours} saat okuma`
        : `Ayda ${hours} saat okuma`,
    );
    setEditingGoalId(null);
    setIsCreateOpen(true);
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || targetHours <= 0) return;
    const request = {
      title: title.trim(),
      periodType,
      targetMinutes: Math.round(targetHours * 60),
    };
    if (editingGoalId) updateMutation.mutate({ id: editingGoalId, request });
    else createMutation.mutate({ moduleKey, ...request });
  };
  const isSaving = createMutation.isPending || updateMutation.isPending;
  const canSave = Boolean(title.trim()) && targetHours > 0 && !isSaving;

  return (
    <section
      className="min-h-0 space-y-5"
      aria-labelledby={`module-goals-${moduleKey}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-300">
            <Target className="h-5 w-5" />
          </span>
          <div>
            <h3
              id={`module-goals-${moduleKey}`}
              className="text-lg font-semibold text-zinc-100"
            >
              {isLibraryGoal
                ? "Okuma hedefleri"
                : `${moduleNames[moduleKey] ?? "Modül"} hedefleri`}
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              {isLibraryGoal
                ? "Okuma seanslarında kaydettiğiniz süreye göre ilerlemenizi izleyin."
                : isSportsGoal
                  ? "Kaydettiğiniz antrenman sürelerine göre haftalık ve aylık hedeflerinizi takip edin."
                  : "Haftalık ve aylık çalışma süresi hedeflerinizi belirleyin, ilerlemenizi takip edin."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (isCreateOpen) {
              setIsCreateOpen(false);
              setEditingGoalId(null);
              setTitle("");
              setTargetHours(5);
            } else {
              setEditingGoalId(null);
              setTitle("");
              setTargetHours(5);
              setPeriodType("weekly");
              setIsCreateOpen(true);
            }
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-teal-500 px-3.5 text-xs font-semibold text-zinc-950 transition hover:bg-teal-400"
        >
          <Plus className="h-4 w-4" />
          {isCreateOpen ? "Formu kapat" : "Hedef ekle"}
        </button>
      </header>
      {isCreateOpen && (
        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-medium text-zinc-300 sm:col-span-2">
              <span className="block">Hedef adı</span>
              <Input
                required
                maxLength={100}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={
                  isLibraryGoal
                    ? "Örn. Her hafta düzenli okuma"
                    : isSportsGoal
                      ? "Örn. Haftada 3 koşu antrenmanı"
                    : "Örn. Haftalık matematik çalışması"
                }
                className="h-10 text-sm"
              />
            </label>

            <fieldset className="space-y-1.5">
              <legend className="text-xs font-medium text-zinc-300">
                Dönem
              </legend>
              <div
                role="radiogroup"
                aria-label="Hedef dönemi"
                className="flex h-10 rounded-lg border border-zinc-800 bg-zinc-950/50 p-1"
              >
                {(
                  [
                    ["weekly", "Haftalık"],
                    ["monthly", "Aylık"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={periodType === value}
                    onClick={() => setPeriodType(value)}
                    className={`flex-1 rounded-md px-3 text-xs font-medium transition ${periodType === value ? "bg-zinc-700 text-zinc-100 shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="space-y-1.5 text-xs font-medium text-zinc-300">
              <span className="block">
                Süre <span className="font-normal text-zinc-500">(saat)</span>
              </span>
              <span className="relative block">
                <Input
                  type="number"
                  min="0.5"
                  max="200"
                  step="0.5"
                  inputMode="decimal"
                  required
                  value={targetHours}
                  onChange={(event) =>
                    setTargetHours(Number(event.target.value) || 0)
                  }
                  className="h-10 pr-14 text-sm"
                  aria-label={`${isLibraryGoal ? "Okuma" : isSportsGoal ? "Antrenman" : "Çalışma"} hedef süresi, saat`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-zinc-500">
                  saat
                </span>
              </span>
              <span className="block font-normal text-zinc-500">
                {periodType === "weekly" ? "Her hafta için" : "Her ay için"}{" "}
                toplam süre
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 text-xs text-zinc-400" aria-live="polite">
              {periodType === "weekly" ? "Haftalık" : "Aylık"} toplam:{" "}
              {targetHours || 0} saat
            </p>
            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex h-9 shrink-0 items-center rounded-lg bg-teal-500 px-3 text-xs font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Kaydediliyor…"
                : editingGoalId
                  ? "Kaydet"
                  : "Hedefi kaydet"}
            </button>
          </div>
        </form>
      )}
      {isLoading ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-500">
          Hedefler yükleniyor…
        </div>
      ) : isError ? (
        <div
          role="status"
          className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-300"
        >
          Hedefler yüklenemedi. Bağlantıyı kontrol edip tekrar deneyin.
        </div>
      ) : goals.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 px-5 py-12 text-center">
          <Target className="mx-auto h-7 w-7 text-zinc-600" />
          <h4 className="mt-3 text-sm font-medium text-zinc-200">
            Bu modül için henüz hedef yok
          </h4>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            {isLibraryGoal
              ? "Bir okuma süresi hedefi ekleyin. İlerleme, kaydettiğiniz okuma seanslarından hesaplanır."
              : isSportsGoal
                ? "Bir antrenman süresi hedefi ekleyin. İlerleme, kaydettiğiniz spor antrenmanlarının süresinden hesaplanır."
                : "Bir çalışma süresi hedefi ekleyin. İlerleme, bu modülde kaydettiğiniz seanslardan otomatik hesaplanır."}
          </p>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-2 text-xs font-medium text-teal-200 hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" />
            İlk hedefi ekle
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {goals.map((goal: GoalDto) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              isLibraryGoal={isLibraryGoal}
              isSportsGoal={isSportsGoal}
              onDelete={async () => {
                if (
                  await confirmWithToast(`“${goal.title}” hedefi silinsin mi?`)
                ) {
                  deleteMutation.mutate(goal.id);
                }
              }}
              onEdit={() => {
                setEditingGoalId(goal.id);
                setTitle(goal.title);
                setPeriodType(goal.periodType);
                setTargetHours(goal.targetMinutes / 60);
                setIsCreateOpen(true);
              }}
              deleting={deleteMutation.isPending}
            />
          ))}
        </div>
      )}
      {isLibraryGoal && !isLoading && !isError && (
        <section aria-label="Okuma hedefi önerileri" className="space-y-3">
          <div>
            <h4 className="text-sm font-semibold text-zinc-200">
              Hızlı başlangıç
            </h4>
            <p className="mt-1 text-xs text-zinc-500">
              Bir tempo seçin; hedef ayrıntılarını kaydetmeden önce
              düzenleyebilirsiniz.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                period: "weekly" as const,
                hours: 3,
                title: "Düzenli başlangıç",
                description: "Haftada 3 saat · yaklaşık 25 dk/gün",
                hint: "Yeni alışkanlık için",
              },
              {
                period: "weekly" as const,
                hours: 5,
                title: "Dengeli tempo",
                description: "Haftada 5 saat · yaklaşık 40 dk/gün",
                hint: "Düzenli okur için",
              },
              {
                period: "monthly" as const,
                hours: 12,
                title: "Aylık hedef",
                description: "Ayda 12 saat · kendi ritminde",
                hint: "Aylık toplam süre",
              },
            ].map((preset) => (
              <button
                key={`${preset.period}-${preset.hours}`}
                type="button"
                onClick={() => applyReadingPreset(preset.period, preset.hours)}
                className="group rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 text-left transition hover:border-indigo-400/40 hover:bg-indigo-500/5"
              >
                <span className="text-[10px] font-medium uppercase tracking-wide text-indigo-300">
                  {preset.hint}
                </span>
                <span className="mt-2 block text-sm font-semibold text-zinc-100">
                  {preset.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                  {preset.description}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 transition group-hover:text-indigo-200">
                  <Plus className="h-3 w-3" />
                  Öneriyi kullan
                </span>
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-zinc-800/80 bg-zinc-900/30 px-3 py-2.5 text-[11px] leading-relaxed text-zinc-500">
            Sonraki adımda sayfa sayısı, okuma günü ve belirli bir kitabı
            bitirme hedefleri de eklenebilir. Bunlar ayrı ölçüm türleri olarak
            izlenmeli.
          </div>
        </section>
      )}
    </section>
  );
}

function GoalCard({
  goal,
  isLibraryGoal,
  isSportsGoal,
  onEdit,
  onDelete,
  deleting,
}: {
  goal: GoalDto;
  isLibraryGoal: boolean;
  isSportsGoal: boolean;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}) {
  const progress = Math.min(100, goal.progressPercent);
  const periodHistory = goal.periodHistory ?? [];
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="truncate text-sm font-semibold text-zinc-100">
            {goal.title}
          </h4>
          <p className="mt-1 text-xs text-zinc-500">
            {isLibraryGoal ? "Okuma süresi" : isSportsGoal ? "Antrenman süresi" : "Çalışma süresi"} ·{" "}
            {goal.periodType === "weekly" ? "Haftalık" : "Aylık"}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`${goal.title} hedefini düzenle`}
            title="Hedefi düzenle"
            onClick={onEdit}
            className="rounded-md p-2 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`${goal.title} hedefini sil`}
            title="Hedefi sil"
            disabled={deleting}
            onClick={onDelete}
            className="rounded-md p-2 text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 text-zinc-400">
          <Clock3 className="h-4 w-4" />
          {formatMinutes(goal.currentMinutes)}{" "}
          <span className="text-zinc-600">/</span>{" "}
          {formatMinutes(goal.targetMinutes)}
        </span>
        <span
          className={
            goal.isCompleted
              ? "font-semibold text-emerald-300"
              : "font-semibold text-teal-300"
          }
        >
          {Math.round(goal.progressPercent)}%
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-[width] ${goal.isCompleted ? "bg-emerald-400" : "bg-teal-400"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-500">
        {goal.isCompleted ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Hedef
            tamamlandı
          </>
        ) : (
          `${formatMinutes(Math.max(0, goal.targetMinutes - goal.currentMinutes))} kaldı`
        )}
      </p>
      {periodHistory.length > 0 && (
        <details className="mt-4 border-t border-zinc-800 pt-3">
          <summary className="cursor-pointer list-none text-xs font-medium text-zinc-400 hover:text-zinc-200">
            Geçmiş dönemler{" "}
            <span className="ml-1 text-zinc-600">({periodHistory.length})</span>
          </summary>
          <div className="mt-3 space-y-2">
            {periodHistory.map((period) => (
              <div
                key={period.periodStart}
                className="flex items-center gap-3 text-xs"
              >
                <span className="w-20 shrink-0 text-zinc-500">
                  {new Intl.DateTimeFormat("tr-TR", {
                    month: "short",
                    year: "2-digit",
                  }).format(new Date(`${period.periodStart}T12:00:00`))}
                </span>
                <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-teal-500/80"
                    style={{
                      width: `${Math.min(100, period.progressPercent)}%`,
                    }}
                  />
                </div>
                <span className="w-24 shrink-0 text-right tabular-nums text-zinc-400">
                  {formatMinutes(period.completedMinutes)} /{" "}
                  {formatMinutes(period.targetMinutes)}
                </span>
                <span
                  className={`w-10 shrink-0 text-right tabular-nums ${period.isCompleted ? "text-emerald-300" : "text-zinc-500"}`}
                >
                  {Math.round(period.progressPercent)}%
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-zinc-600">
            Geçmiş ilerleme kayıtlı seanslardan, karşılaştırma hedefi ise güncel
            hedeften hesaplanır.
          </p>
        </details>
      )}
    </article>
  );
}
