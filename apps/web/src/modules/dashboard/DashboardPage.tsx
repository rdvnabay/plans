import React from "react";
import { useQuery } from "@tanstack/react-query";
import { NavLink } from "react-router-dom";
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Flame,
  Clock,
  CalendarDays,
  Trophy,
  TrendingUp,
  Activity,
  Layers,
  GraduationCap,
  BookOpen,
  Languages,
  Dumbbell,
  Moon,
  Code2,
  Footprints,
  Scale,
} from "lucide-react";
import { apiClient } from "@personalhub/api-client";
import { useModulePreferences } from "../../shared/ModulePreferencesContext";

// ─── helpers ─────────────────────────────────────────────────────────────────

const MODULE_ICONS: Record<string, React.ElementType> = {
  "daily-flow": CalendarDays,
  exam: GraduationCap,
  library: BookOpen,
  language: Languages,
  sports: Dumbbell,
  islam: Moon,
  tech: Code2,
  health: Footprints,
};

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes}dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}s ${m}dk` : `${h}s`;
}

function localDateKey(daysAgo = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}

function StatCard({ icon: Icon, label, value, sub, accent = "text-teal-400" }: StatCardProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-start gap-3">
      <div className={`mt-0.5 p-2 rounded-lg bg-zinc-800 ${accent}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-white mt-0.5 leading-tight">{value}</p>
        {sub && <p className="text-[11px] text-zinc-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Custom Tooltip (BarChart) ────────────────────────────────────────────────

function BarTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const val = payload[0];
  if (!val) return null;
  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-zinc-400 mb-1">{label}</p>
      <p className="text-white font-semibold">{fmt(val.value)}</p>
    </div>
  );
}

// ─── Custom Tooltip (PieChart) ────────────────────────────────────────────────

function PieTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: { color: string } }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  if (!d) return null;
  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-xs shadow-lg">
      <p className="text-zinc-400 mb-1">{d.name}</p>
      <p className="text-white font-semibold">{fmt(d.value)}</p>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function DashboardPage() {
  const { enabledKeys } = useModulePreferences();
  const { data: healthData } = useQuery({
    queryKey: ["health-summary", "dashboard"],
    queryFn: () => apiClient.getHealthSummary(localDateKey(29), localDateKey()).then(r => r.data),
    enabled: enabledKeys.has("health"),
    staleTime: 60_000,
  });
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => apiClient.getDashboardSummary().then((r) => r.data),
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {/* skeleton */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-zinc-800/50 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="h-64 bg-zinc-800/50 rounded-xl animate-pulse" />
          <div className="h-64 bg-zinc-800/50 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <div className="flex min-h-24 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/60 text-zinc-500 text-sm">
          Dashboard verisi yüklenemedi. API çalışıyor mu?
        </div>
      </div>
    );
  }

  const radarData = data.lifeBalanceRadar.map((r) => ({
    subject: r.dimension,
    A: Math.round(r.score),
    fullMark: 100,
  }));

  const barData = data.last7DaysTrend.map((d) => ({
    name: d.dayLabel,
    dakika: d.totalMinutes,
  }));

  const pieData = data.moduleBreakdown
    .filter((m) => m.totalMinutes > 0)
    .map((m) => ({ name: m.moduleName, value: m.totalMinutes, color: m.color }));

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      {/* ── Başlık ── */}
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">Genel Bakış</h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Tüm modüllerdeki gelişim istatistikleriniz ve analizleriniz.
        </p>
      </div>

      <section aria-label="Genel bakış panosu" className="min-h-0 min-w-0 flex-1 space-y-5 xl:overflow-y-auto">

      {/* ── Stat Kartları ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Flame}
          label="Mevcut Seri"
          value={`${data.activeStreakDays} gün`}
          sub="Kesintisiz çalışma"
          accent="text-orange-400"
        />
        <StatCard
          icon={Clock}
          label="Bugün"
          value={fmt(data.todayMinutes)}
          sub="Toplam çalışma"
          accent="text-teal-400"
        />
        <StatCard
          icon={CalendarDays}
          label="Bu Hafta"
          value={fmt(data.currentWeekMinutes)}
          sub="Son 7 gün"
          accent="text-indigo-400"
        />
        <StatCard
          icon={Trophy}
          label="En Aktif Modül"
          value={data.topModuleName}
          sub={`Toplam ${fmt(data.totalMinutesOverall)} çalışıldı`}
          accent="text-amber-400"
        />
      </div>

      {enabledKeys.has("health") && <NavLink to="/health" className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-colors hover:border-emerald-500/30 sm:grid-cols-4">
        <div className="flex items-center gap-2"><Footprints className="h-4 w-4 text-emerald-300"/><div><p className="text-[11px] text-zinc-500">Bugünkü adım</p><p className="text-sm font-semibold text-white">{(healthData?.steps.find(entry => entry.date.slice(0, 10) === localDateKey())?.steps ?? 0).toLocaleString("tr-TR")}</p></div></div>
        <div><p className="text-[11px] text-zinc-500">Adım hedefi</p><p className="text-sm font-semibold text-white">{(healthData?.stepGoal ?? 8000).toLocaleString("tr-TR")}</p></div>
        <div className="flex items-center gap-2"><Scale className="h-4 w-4 text-violet-300"/><div><p className="text-[11px] text-zinc-500">Son kilo ölçümü</p><p className="text-sm font-semibold text-white">{healthData?.weights[0] ? `${healthData.weights[0].weightKg.toLocaleString("tr-TR")} kg` : "Henüz yok"}</p></div></div>
        <p className="self-center text-right text-xs font-medium text-emerald-300">Sağlık özetine git →</p>
      </NavLink>}

      {/* ── Orta Satır: Yaşam Dengesi + Son 7 Gün ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Radar – Yaşam Dengesi */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-semibold text-white">Yaşam Dengesi</h3>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
              <PolarGrid stroke="var(--chart-grid)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={false}
                axisLine={false}
              />
              <Radar
                name="Skor"
                dataKey="A"
                stroke="#14b8a6"
                fill="#14b8a6"
                fillOpacity={0.25}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{ background: "var(--chart-tooltip-bg)", border: "1px solid var(--chart-tooltip-border)", borderRadius: 8, fontSize: 12, color: "var(--chart-foreground)" }}
                labelStyle={{ color: "var(--chart-axis)" }}
                itemStyle={{ color: "var(--chart-foreground)" }}
                formatter={(v: number) => [`${v} puan`, "Skor"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar – Son 7 Gün */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-semibold text-white">Son 7 Günlük Aktivite</h3>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} barCategoryGap="30%">
              <XAxis
                dataKey="name"
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--chart-axis)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v) => `${v}dk`}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: "var(--chart-cursor)" }} />
              <Bar dataKey="dakika" fill="#14b8a6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Alt Satır: Modül Dağılımı + Son Aktiviteler ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie Donut – Modül Dağılımı */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-semibold text-white">Modül Zaman Dağılımı</h3>
          </div>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-zinc-600 text-sm">
              Henüz çalışma seansı yok
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                {data.moduleBreakdown
                  .filter((m) => m.totalMinutes > 0)
                  .map((m) => {
                    const Icon = MODULE_ICONS[m.moduleKey] ?? Layers;
                    return (
                      <div key={m.moduleKey} className="flex items-center gap-2 text-xs">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ background: m.color }}
                        />
                        <Icon className="w-3 h-3 text-zinc-500 shrink-0" />
                        <span className="text-zinc-400 truncate">{m.moduleName}</span>
                        <span className="ml-auto text-zinc-300 font-medium">{m.percentage.toFixed(0)}%</span>
                      </div>
                    );
                  })}
              </div>
            </>
          )}
        </div>

        {/* Recent Activities */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-semibold text-white">Son Aktiviteler</h3>
          </div>

          {data.recentActivities.length === 0 ? (
            <div className="flex items-center justify-center flex-1 text-zinc-600 text-sm">
              Henüz aktivite yok
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-[260px] pr-1">
              {data.recentActivities.map((act, i) => {
                const Icon = MODULE_ICONS[act.moduleKey] ?? Layers;
                const color = data.moduleBreakdown.find((m) => m.moduleKey === act.moduleKey)?.color ?? "#14b8a6";
                const d = new Date(act.createdAt);
                const dateStr = d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
                  >
                    <span
                      className="p-1.5 rounded-md shrink-0"
                      style={{ background: `${color}20`, color }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{act.subjectName}</p>
                      <p className="text-[11px] text-zinc-500">{act.moduleName}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-zinc-300">{fmt(act.durationMinutes)}</p>
                      <p className="text-[11px] text-zinc-600">{dateStr}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      </section>
    </div>
  );
}
