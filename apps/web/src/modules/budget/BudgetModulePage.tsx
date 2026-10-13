import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient, ApiRequestError, BudgetEntryDto, BudgetEntryPayload } from "@personalhub/api-client";
import {
  ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, CircleDollarSign,
  CreditCard, Edit2, Plus, ReceiptText, Trash2, TrendingDown, TrendingUp, Users, Wallet, X,
} from "lucide-react";
import {
  CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import { toast } from "sonner";
import { confirmWithToast } from "../../shared/confirmWithToast";

const INCOME = 1;
const EXPENSE = 2;
const PERSONAL = 1;
const HOUSEHOLD = 2;
const INCOME_CATEGORIES = ["Maaş", "Ek gelir", "Serbest çalışma", "Kira geliri", "Yatırım geliri", "Diğer"];
const EXPENSE_CATEGORIES = ["Konut", "Faturalar", "Telefon", "Elektrik", "Su", "Doğalgaz", "Market", "Ulaşım", "Yeme-içme", "Sağlık", "Eğitim", "Giyim", "Eğlence", "Borç / kredi", "Birikim", "Diğer"];
const CHART_COLORS = ["#2dd4bf", "#60a5fa", "#a78bfa", "#fbbf24", "#fb7185", "#34d399", "#c084fc", "#38bdf8", "#f97316", "#94a3b8"];

const currency = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2 });
const shortCurrency = (amount: number) => amount >= 1_000_000 ? `${(amount / 1_000_000).toFixed(1)} mn ₺` : amount >= 10_000 ? `${Math.round(amount / 1_000)} bin ₺` : `${Math.round(amount)} ₺`;
const monthLabel = (year: number, month: number) => new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" }).format(new Date(year, month, 1));
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const formatDate = (value: string) => new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));

function budgetErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.status === 404) return "Bütçe API uçları çalışan sunucuda bulunamadı. API'yi yeni sürümle yeniden başlatın.";
    if (error.status === 500 && /BudgetEntries|invalid object name/i.test(error.message))
      return "Bütçe tablosu veritabanında bulunamadı. Önce AddBudgetEntries migration'ını uygulayıp API'yi yeniden başlatın.";
    if (error.status === 400) return `Kayıt bilgileri kabul edilmedi: ${error.message}`;
    return `Sunucu bütçe isteğini tamamlayamadı (HTTP ${error.status}).`;
  }
  return "API'ye ulaşılamadı. Sunucu bağlantısını kontrol edip yeniden deneyin.";
}

type EntryFormValue = {
  type: number;
  amount: string;
  category: string;
  description: string;
  entryDate: string;
  memberName: string;
};

function EntryModal({
  scope, initialEntry, defaultDate, onClose, onSave,
}: {
  scope: number;
  initialEntry: BudgetEntryDto | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (payload: BudgetEntryPayload) => Promise<void>;
}) {
  const [value, setValue] = useState<EntryFormValue>(() => ({
    type: initialEntry?.type ?? EXPENSE,
    amount: initialEntry ? String(initialEntry.amount) : "",
    category: initialEntry?.category ?? "",
    description: initialEntry?.description ?? "",
    entryDate: initialEntry?.entryDate ?? defaultDate,
    memberName: initialEntry?.memberName ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const categories = value.type === INCOME ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Number(value.amount.replace(",", "."));
    if (!Number.isFinite(amount) || amount <= 0 || !value.category.trim()) return;
    setSaving(true);
    try {
      await onSave({
        scope,
        type: value.type,
        amount,
        category: value.category.trim(),
        description: value.description.trim() || undefined,
        entryDate: value.entryDate,
        memberName: scope === HOUSEHOLD ? value.memberName.trim() || undefined : undefined,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form onSubmit={submit} className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
        <div><p className="text-sm font-semibold text-zinc-100">{initialEntry ? "Kaydı düzenle" : "Yeni bütçe kaydı"}</p><p className="mt-1 text-[11px] text-zinc-500">Tutarları aynı para birimiyle girin · Türk lirası (₺)</p></div>
        <button type="button" aria-label="Kapat" onClick={onClose} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-white"><X className="h-4 w-4" /></button>
      </div>
      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 rounded-xl bg-zinc-950 p-1">
          {[{ id: INCOME, label: "Gelir", Icon: ArrowDownLeft }, { id: EXPENSE, label: "Gider", Icon: ArrowUpRight }].map(({ id, label, Icon }) =>
            <button key={id} type="button" onClick={() => setValue((current) => ({ ...current, type: id, category: "" }))} aria-pressed={value.type === id}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-lg text-xs font-semibold ${value.type === id ? id === INCOME ? "bg-teal-400/15 text-teal-300" : "bg-rose-400/15 text-rose-300" : "text-zinc-500 hover:text-zinc-200"}`}><Icon className="h-4 w-4" />{label}</button>)}</div>
        <label className="block text-xs text-zinc-400">Tutar
          <div className="mt-1 flex items-center rounded-xl border border-zinc-800 bg-zinc-950 px-3 transition-colors focus-within:border-teal-500/70 focus-within:ring-2 focus-within:ring-teal-500/10"><span className="text-sm text-zinc-500">₺</span><input required type="number" min="0.01" step="0.01" inputMode="decimal" autoFocus value={value.amount} onChange={(event) => setValue({ ...value, amount: event.target.value })} placeholder="0,00" className="min-h-12 w-full bg-transparent px-2 text-lg font-semibold tabular-nums text-white !outline-none placeholder:text-zinc-700" /></div>
        </label>
        <div><label className="block text-xs text-zinc-400" htmlFor="budget-category">Kategori</label><input id="budget-category" required list={`budget-categories-${value.type}`} maxLength={80} value={value.category} onChange={(event) => setValue({ ...value, category: event.target.value })} placeholder="Kategori seçin veya yazın" className="mt-1 min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-teal-500/70" /><datalist id={`budget-categories-${value.type}`}>{categories.map((category) => <option key={category} value={category} />)}</datalist></div>
        <label className="block text-xs text-zinc-400">Açıklama <span className="text-zinc-600">(isteğe bağlı)</span><input maxLength={240} value={value.description} onChange={(event) => setValue({ ...value, description: event.target.value })} placeholder={value.type === INCOME ? "Örn. Ekim maaşı" : "Örn. Haftalık market alışverişi"} className="mt-1 min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-teal-500/70" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs text-zinc-400">İşlem tarihi<input required type="date" value={value.entryDate} onChange={(event) => setValue({ ...value, entryDate: event.target.value })} className="mt-1 min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white outline-none focus:border-teal-500/70" /></label>
          {scope === HOUSEHOLD && <label className="block text-xs text-zinc-400">Aile üyesi <span className="text-zinc-600">(isteğe bağlı)</span><input maxLength={100} value={value.memberName} onChange={(event) => setValue({ ...value, memberName: event.target.value })} placeholder="Örn. Anne" className="mt-1 min-h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-xs text-white outline-none placeholder:text-zinc-600 focus:border-teal-500/70" /></label>}
        </div>
      </div>
      <div className="flex gap-2 border-t border-zinc-800 p-4"><button type="button" onClick={onClose} className="min-h-10 flex-1 rounded-lg border border-zinc-800 text-xs text-zinc-400 hover:bg-zinc-800">Vazgeç</button><button type="submit" disabled={saving} className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 text-xs font-semibold text-zinc-950 hover:bg-teal-400 disabled:opacity-50"><Check className="h-4 w-4" />{saving ? "Kaydediliyor…" : initialEntry ? "Değişiklikleri kaydet" : "Kaydı ekle"}</button></div>
    </form>
  </div>;
}

export const BudgetModulePage: React.FC = () => {
  const now = new Date();
  const [scope, setScope] = useState(PERSONAL);
  const [activeView, setActiveView] = useState<"overview" | "entries">("overview");
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [entryEditor, setEntryEditor] = useState<{ isOpen: boolean; entry: BudgetEntryDto | null }>({ isOpen: false, entry: null });
  const queryClient = useQueryClient();
  const from = dateKey(new Date(month.getFullYear(), month.getMonth() - 5, 1));
  const to = dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const queryKey = ["budget-entries", scope, from, to];
  const { data, isLoading, isError, error } = useQuery({ queryKey, queryFn: () => apiClient.getBudgetEntries(scope, from, to) });
  const entries = data?.data ?? [];
  const selectedMonthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const monthEntries = entries.filter((entry) => entry.entryDate.startsWith(selectedMonthKey));

  const saveMutation = useMutation({
    mutationFn: async ({ id, payload }: { id?: string; payload: BudgetEntryPayload }) => id ? apiClient.updateBudgetEntry(id, payload) : apiClient.createBudgetEntry(payload),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["budget-entries"] }); setEntryEditor({ isOpen: false, entry: null }); toast.success("Bütçe kaydı kaydedildi."); },
    onError: (error) => toast.error(budgetErrorMessage(error)),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.deleteBudgetEntry(id),
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["budget-entries"] }); toast.success("Kayıt silindi."); },
    onError: (error) => toast.error(budgetErrorMessage(error)),
  });

  const totals = useMemo(() => monthEntries.reduce((result, entry) => {
    if (entry.type === INCOME) result.income += entry.amount;
    else result.expense += entry.amount;
    return result;
  }, { income: 0, expense: 0 }), [monthEntries]);
  const net = totals.income - totals.expense;
  const savingsRate = totals.income > 0 ? Math.max(0, net / totals.income * 100) : 0;

  const monthlyFlow = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const pointMonth = new Date(month.getFullYear(), month.getMonth() - 5 + index, 1);
    const key = `${pointMonth.getFullYear()}-${String(pointMonth.getMonth() + 1).padStart(2, "0")}`;
    const monthRows = entries.filter((entry) => entry.entryDate.startsWith(key));
    return {
      month: new Intl.DateTimeFormat("tr-TR", { month: "short" }).format(pointMonth),
      income: monthRows.filter((entry) => entry.type === INCOME).reduce((sum, entry) => sum + entry.amount, 0),
      expense: monthRows.filter((entry) => entry.type === EXPENSE).reduce((sum, entry) => sum + entry.amount, 0),
    };
  }), [entries, month]);

  const expenseCategories = useMemo(() => {
    const byCategory = new Map<string, number>();
    monthEntries.filter((entry) => entry.type === EXPENSE).forEach((entry) => byCategory.set(entry.category, (byCategory.get(entry.category) ?? 0) + entry.amount));
    return Array.from(byCategory, ([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount);
  }, [monthEntries]);

  const openNewEntry = () => setEntryEditor({ isOpen: true, entry: null });
  const submitEntry = async (payload: BudgetEntryPayload) => {
    await saveMutation.mutateAsync({ id: entryEditor.entry?.id, payload });
  };

  return <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
    <header className="flex flex-col gap-4 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-white"><Wallet className="h-5 w-5 text-teal-400" />Bütçe & Harcamalar</h1><p className="mt-1 text-sm text-zinc-400">Gelir ve giderlerinizi sade bir aylık görünümde takip edin.</p></div>
      <button onClick={openNewEntry} className="flex min-h-10 items-center justify-center gap-2 self-start rounded-lg bg-teal-500 px-4 text-xs font-semibold text-zinc-950 hover:bg-teal-400 sm:self-auto"><Plus className="h-4 w-4" />Kayıt ekle</button>
    </header>

    <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
    <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:overflow-y-auto">
    <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Bütçe menüsü</p>
    <nav aria-label="Bütçe bölümleri" className="mt-2 space-y-1">
      <button onClick={() => setActiveView("overview")} aria-current={activeView === "overview" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${activeView === "overview" ? "bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><Wallet className="h-4 w-4" />Genel Bakış</button>
      <button onClick={() => setActiveView("entries")} aria-current={activeView === "entries" ? "page" : undefined} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs ${activeView === "entries" ? "bg-teal-500/10 font-semibold text-teal-200" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}><ReceiptText className="h-4 w-4" />Gelir & Gider Kayıtları</button>
    </nav>
    <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
      <div className="inline-flex w-fit rounded-xl border border-zinc-800 bg-zinc-900 p-1" aria-label="Bütçe görünümü">
        {[{ id: PERSONAL, label: "Kişisel", Icon: Wallet }, { id: HOUSEHOLD, label: "Aile bütçesi", Icon: Users }].map(({ id, label, Icon }) => <button key={id} onClick={() => setScope(id)} aria-pressed={scope === id} className={`flex min-h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors ${scope === id ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200"}`}><Icon className="h-3.5 w-3.5" />{label}</button>)}
      </div>
      <div className="flex items-center gap-2 self-start rounded-xl border border-zinc-800 bg-zinc-900 px-2 py-1.5 sm:self-auto">
        <button aria-label="Önceki ay" onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"><ArrowLeft className="h-4 w-4" /></button>
        <div className="min-w-32 text-center"><p className="text-xs font-semibold capitalize text-zinc-100">{monthLabel(month.getFullYear(), month.getMonth())}</p><p className="mt-0.5 text-[10px] text-zinc-500">Aylık görünüm</p></div>
        <button aria-label="Sonraki ay" disabled={month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()} onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"><ArrowRight className="h-4 w-4" /></button>
      </div>
    </div>
    </aside>
    <section className="min-h-0 min-w-0 space-y-4 xl:overflow-y-auto" aria-label="Bütçe içeriği">

    {isError ? <div role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-8 text-center text-sm text-rose-200">{budgetErrorMessage(error)}</div> : <>
      {activeView === "overview" && <>
      {scope === HOUSEHOLD && <p className="rounded-xl border border-sky-500/15 bg-sky-500/[0.04] px-4 py-3 text-[11px] leading-relaxed text-sky-200/80"><Users className="mr-2 inline h-3.5 w-3.5" />Hane gelir ve giderlerini bu görünümde bir arada takip edin; isterseniz kayıtlara aile üyesi adı ekleyebilirsiniz. Kayıtlar bu hesaba özeldir.</p>}
      <section aria-label="Aylık bütçe özeti" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Toplam gelir" value={currency.format(totals.income)} hint={`${monthEntries.filter((entry) => entry.type === INCOME).length} gelir kaydı`} icon={<TrendingUp className="h-4 w-4" />} tone="teal" loading={isLoading} />
        <SummaryCard label="Toplam gider" value={currency.format(totals.expense)} hint={`${monthEntries.filter((entry) => entry.type === EXPENSE).length} gider kaydı`} icon={<TrendingDown className="h-4 w-4" />} tone="rose" loading={isLoading} />
        <SummaryCard label="Ay sonu farkı" value={currency.format(net)} hint={net >= 0 ? "Gelirden gider çıkarıldı" : "Giderler gelirleri aşıyor"} icon={<CircleDollarSign className="h-4 w-4" />} tone={net >= 0 ? "teal" : "rose"} loading={isLoading} />
        <SummaryCard label="Tasarruf oranı" value={totals.income ? `%${savingsRate.toFixed(0)}` : "—"} hint={totals.income ? "Gelirin giderlerden sonra kalan payı" : "Gelir kaydı eklediğinizde hesaplanır"} icon={<CreditCard className="h-4 w-4" />} tone="blue" loading={isLoading} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)]">
        <div className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-semibold text-zinc-100">Nakit akışı</h2><p className="mt-1 text-[11px] text-zinc-500">Son 6 ayın gelir ve gider karşılaştırması</p></div><div className="flex gap-3 text-[10px]"><span className="flex items-center gap-1.5 text-zinc-400"><i className="h-2 w-2 rounded-full bg-teal-400" />Gelir</span><span className="flex items-center gap-1.5 text-zinc-400"><i className="h-2 w-2 rounded-full bg-rose-400" />Gider</span></div></div>
          <div className="mt-5 h-56 w-full">
            {monthlyFlow.some((point) => point.income || point.expense) ? <ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyFlow} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}><CartesianGrid stroke="#27272a" vertical={false} /><XAxis dataKey="month" tick={{ fill: "#71717a", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tickFormatter={shortCurrency} tick={{ fill: "#71717a", fontSize: 9 }} axisLine={false} tickLine={false} width={58} /><Tooltip formatter={(value) => currency.format(Number(value))} contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 10, fontSize: 11 }} labelStyle={{ color: "#d4d4d8" }} /><Line type="monotone" dataKey="income" name="Gelir" stroke="#2dd4bf" strokeWidth={2.5} dot={{ r: 3, fill: "#2dd4bf", strokeWidth: 0 }} activeDot={{ r: 5 }} /><Line type="monotone" dataKey="expense" name="Gider" stroke="#fb7185" strokeWidth={2.5} dot={{ r: 3, fill: "#fb7185", strokeWidth: 0 }} activeDot={{ r: 5 }} /></LineChart></ResponsiveContainer> : <EmptyChart icon={<TrendingUp className="h-5 w-5" />} title="Henüz nakit akışı yok" body="Gelir veya gider kaydı ekledikçe aylık karşılaştırma burada oluşur." />}
          </div>
        </div>
        <div className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
          <div><h2 className="text-sm font-semibold text-zinc-100">Gider dağılımı</h2><p className="mt-1 text-[11px] text-zinc-500">{monthLabel(month.getFullYear(), month.getMonth())} · kategori bazında</p></div>
          {expenseCategories.length ? <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)] xl:grid-cols-1 2xl:grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)]">
            <div className="h-40 min-w-0"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={expenseCategories} dataKey="amount" nameKey="name" innerRadius={45} outerRadius={67} paddingAngle={3} stroke="none">{expenseCategories.map((item, index) => <Cell key={item.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}</Pie><Tooltip formatter={(value) => currency.format(Number(value))} contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 10, fontSize: 11 }} /></PieChart></ResponsiveContainer></div>
            <div className="max-h-40 space-y-2 overflow-y-auto pr-1">{expenseCategories.slice(0, 8).map((item, index) => <div key={item.name} className="flex items-center justify-between gap-2 text-[10px]"><span className="flex min-w-0 items-center gap-2 text-zinc-400"><i className="h-2 w-2 shrink-0 rounded-sm" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} /><span className="truncate">{item.name}</span></span><span className="shrink-0 font-medium tabular-nums text-zinc-200">{currency.format(item.amount)}</span></div>)}</div>
          </div> : <div className="mt-3 h-40"><EmptyChart icon={<ReceiptText className="h-5 w-5" />} title="Gider dağılımı oluşmadı" body="Bu ay gider kaydı eklediğinizde kategorileri burada görebilirsiniz." /></div>}
        </div>
      </section>

      </>}
      {activeView === "entries" && <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-4 py-4 sm:px-5"><div><h2 className="text-sm font-semibold text-zinc-100">Gelir ve gider kayıtları</h2><p className="mt-1 text-[11px] text-zinc-500">{monthEntries.length} kayıt · {monthLabel(month.getFullYear(), month.getMonth())}</p></div><button onClick={openNewEntry} className="flex min-h-9 items-center gap-2 rounded-lg border border-zinc-700 px-3 text-[11px] font-medium text-zinc-200 hover:border-teal-500/40 hover:text-teal-200"><Plus className="h-3.5 w-3.5" />Kayıt ekle</button></div>
        {isLoading ? <div className="p-10 text-center text-xs text-zinc-500">Kayıtlar yükleniyor…</div> : monthEntries.length === 0 ? <div className="flex flex-col items-center px-6 py-12 text-center"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500"><ReceiptText className="h-5 w-5" /></div><h3 className="mt-3 text-sm font-medium text-zinc-200">Bu ay henüz kayıt yok</h3><p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">İlk gelir veya giderinizi ekleyin; aylık özet ve raporlar otomatik güncellensin.</p><button onClick={openNewEntry} className="mt-4 flex min-h-9 items-center gap-2 rounded-lg bg-teal-500 px-3 text-xs font-semibold text-zinc-950 hover:bg-teal-400"><Plus className="h-3.5 w-3.5" />İlk kaydı ekle</button></div> : <div className="divide-y divide-zinc-800/80">{monthEntries.map((entry) => <div key={entry.id} className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-800/25 sm:px-5">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${entry.type === INCOME ? "bg-teal-400/10 text-teal-300" : "bg-rose-400/10 text-rose-300"}`}>{entry.type === INCOME ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="truncate text-xs font-medium text-zinc-100">{entry.description || entry.category}</p><span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[9px] text-zinc-400">{entry.category}</span></div><p className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-zinc-500"><span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{formatDate(entry.entryDate)}</span>{entry.memberName && <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{entry.memberName}</span>}</p></div>
          <p className={`shrink-0 text-xs font-semibold tabular-nums sm:text-sm ${entry.type === INCOME ? "text-teal-300" : "text-zinc-200"}`}>{entry.type === INCOME ? "+" : "−"}{currency.format(entry.amount)}</p>
          <div className="flex shrink-0 gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"><button aria-label="Kaydı düzenle" onClick={() => setEntryEditor({ isOpen: true, entry })} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-700 hover:text-white"><Edit2 className="h-3.5 w-3.5" /></button><button aria-label="Kaydı sil" onClick={async () => { if (await confirmWithToast("Bu bütçe kaydı silinsin mi?")) deleteMutation.mutate(entry.id); }} className="rounded-lg p-2 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 className="h-3.5 w-3.5" /></button></div>
        </div>)}</div>}
      </section>}
    </>}
    </section>
    </div>

    {entryEditor.isOpen && <EntryModal key={entryEditor.entry?.id ?? "new"} scope={scope} initialEntry={entryEditor.entry} defaultDate={month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth() ? dateKey(now) : dateKey(new Date(month.getFullYear(), month.getMonth(), 1))} onClose={() => setEntryEditor({ isOpen: false, entry: null })} onSave={submitEntry} />}
  </div>;
};

function SummaryCard({ label, value, hint, icon, tone, loading }: { label: string; value: string; hint: string; icon: React.ReactNode; tone: "teal" | "rose" | "blue"; loading: boolean }) {
  const tones = { teal: "bg-teal-400/10 text-teal-300", rose: "bg-rose-400/10 text-rose-300", blue: "bg-sky-400/10 text-sky-300" };
  return <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5"><div className="flex items-start justify-between"><div><p className="text-[11px] text-zinc-500">{label}</p><p className={`mt-2 text-lg font-semibold tabular-nums tracking-tight sm:text-xl ${loading ? "animate-pulse text-zinc-600" : "text-zinc-100"}`}>{loading ? "—" : value}</p></div><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>{icon}</span></div><p className="mt-2 truncate text-[10px] text-zinc-500">{hint}</p></div>;
}

function EmptyChart({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return <div className="flex h-full flex-col items-center justify-center px-4 text-center"><div className="text-zinc-600">{icon}</div><p className="mt-2 text-xs font-medium text-zinc-300">{title}</p><p className="mt-1 max-w-56 text-[10px] leading-relaxed text-zinc-500">{body}</p></div>;
}
