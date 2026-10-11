import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@personalhub/api-client";
import {
  GitCompare,
  TrendingUp,
  TrendingDown,
  Clock,
  Navigation,
  Flame,
  Activity,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from "recharts";

function fmt(minutes: number): string {
  if (minutes < 60) return `${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
}

type ComparePreset = "this_vs_last_week" | "this_vs_last_month" | "last_30_vs_prev_30" | "this_vs_last_year" | "custom";

export const SportsComparisonView: React.FC = () => {
  const today = new Date();

  // Varsayılan Preset: Bu Hafta vs Geçen Hafta
  const [preset, setPreset] = useState<ComparePreset>("this_vs_last_week");

  // Tarih State'leri (ISO YYYY-MM-DD)
  const [startA, setStartA] = useState<string>("");
  const [endA, setEndA] = useState<string>("");
  const [startB, setStartB] = useState<string>("");
  const [endB, setEndB] = useState<string>("");
  const [labelA, setLabelA] = useState<string>("Bu Hafta");
  const [labelB, setLabelB] = useState<string>("Geçen Hafta");

  // Preset seçildiğinde tarihleri otomatik kur
  React.useEffect(() => {
    const now = new Date();

    if (preset === "this_vs_last_week") {
      const curMonday = new Date(now);
      curMonday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      const curSunday = new Date(curMonday);
      curSunday.setDate(curMonday.getDate() + 6);

      const prevMonday = new Date(curMonday);
      prevMonday.setDate(curMonday.getDate() - 7);
      const prevSunday = new Date(prevMonday);
      prevSunday.setDate(prevMonday.getDate() + 6);

      setStartA(curMonday.toISOString().slice(0, 10));
      setEndA(curSunday.toISOString().slice(0, 10));
      setStartB(prevMonday.toISOString().slice(0, 10));
      setEndB(prevSunday.toISOString().slice(0, 10));
      setLabelA("Bu Hafta");
      setLabelB("Geçen Hafta");
    } else if (preset === "this_vs_last_month") {
      const curMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const curMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

      setStartA(curMonthStart.toISOString().slice(0, 10));
      setEndA(curMonthEnd.toISOString().slice(0, 10));
      setStartB(prevMonthStart.toISOString().slice(0, 10));
      setEndB(prevMonthEnd.toISOString().slice(0, 10));
      setLabelA("Bu Ay");
      setLabelB("Geçen Ay");
    } else if (preset === "last_30_vs_prev_30") {
      const d1End = new Date(now);
      const d1Start = new Date(now);
      d1Start.setDate(now.getDate() - 29);

      const d2End = new Date(d1Start);
      d2End.setDate(d1Start.getDate() - 1);
      const d2Start = new Date(d2End);
      d2Start.setDate(d2End.getDate() - 29);

      setStartA(d1Start.toISOString().slice(0, 10));
      setEndA(d1End.toISOString().slice(0, 10));
      setStartB(d2Start.toISOString().slice(0, 10));
      setEndB(d2End.toISOString().slice(0, 10));
      setLabelA("Son 30 Gün");
      setLabelB("Önceki 30 Gün");
    } else if (preset === "this_vs_last_year") {
      const yA = now.getFullYear();
      const yB = yA - 1;

      setStartA(`${yA}-01-01`);
      setEndA(`${yA}-12-31`);
      setStartB(`${yB}-01-01`);
      setEndB(`${yB}-12-31`);
      setLabelA(`${yA} Yılı`);
      setLabelB(`${yB} Yılı`);
    }
  }, [preset]);

  // Kıyaslama Sorgusu
  const { data: compData, isLoading } = useQuery({
    queryKey: ["sports-compare", startA, endA, startB, endB, labelA, labelB],
    queryFn: () => {
      if (!startA || !endA || !startB || !endB) return null;
      return apiClient.compareSportsPeriods({
        startA,
        endA,
        startB,
        endB,
        labelA,
        labelB,
      }).then((r) => r.data);
    },
    enabled: Boolean(startA && endA && startB && endB),
  });

  const pA = compData?.periodA;
  const pB = compData?.periodB;

  // Grafik verisi (Dönem A vs Dönem B)
  const chartData = [
    {
      metric: "Toplam Süre (dk)",
      [labelA]: pA?.totalMinutes || 0,
      [labelB]: pB?.totalMinutes || 0,
    },
    {
      metric: "Toplam Kalori (/10 kcal)",
      [labelA]: pA ? Math.round(pA.totalCalories / 10) : 0,
      [labelB]: pB ? Math.round(pB.totalCalories / 10) : 0,
    },
    {
      metric: "Toplam Mesafe (km)",
      [labelA]: pA?.totalDistanceKm || 0,
      [labelB]: pB?.totalDistanceKm || 0,
    },
    {
      metric: "Ort. Süre (dk)",
      [labelA]: pA?.avgDurationMinutes || 0,
      [labelB]: pB?.avgDurationMinutes || 0,
    },
  ];

  const renderDelta = (percent: number, higherIsBetter: boolean = true) => {
    const isPositive = percent >= 0;
    const isGood = higherIsBetter ? isPositive : !isPositive;

    return (
      <span
        className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded ${
          isGood
            ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20"
            : "text-rose-400 bg-rose-500/10 border border-rose-500/20"
        }`}
      >
        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        <span>{isPositive ? `+${percent}%` : `${percent}%`}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Üst Kısım: Preset Seçimi & Tarih Seçiciler */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <GitCompare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Dönemsel Antrenman Kıyaslaması</h3>
              <p className="text-xs text-zinc-400">İki farklı zaman aralığını seçip performans farkını karşılaştırın.</p>
            </div>
          </div>

          {/* Hızlı Şablon Butonları */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { key: "this_vs_last_week", label: "Haftalık (Bu vs Geçen)" },
              { key: "this_vs_last_month", label: "Aylık (Bu vs Geçen)" },
              { key: "last_30_vs_prev_30", label: "30 Günlük" },
              { key: "this_vs_last_year", label: "Yıllık" },
              { key: "custom", label: "Özel Aralık" },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setPreset(item.key as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                  preset === item.key
                    ? "bg-indigo-600 text-white border-indigo-500 font-semibold"
                    : "bg-zinc-800/60 border-zinc-700/60 text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tarih Giriş Alanları (Özel Aralık veya Preset Seçildiğinde İnce Ayar) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-zinc-800">
          {/* Dönem A */}
          <div className="p-3.5 rounded-xl bg-zinc-800/40 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                1. Dönem (A) — Güncel
              </span>
              <input
                type="text"
                value={labelA}
                onChange={(e) => setLabelA(e.target.value)}
                placeholder="Dönem A Etiketi"
                className="bg-zinc-900 border border-zinc-700 px-2 py-0.5 rounded text-xs text-white w-28 text-right"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={startA}
                onChange={(e) => {
                  setStartA(e.target.value);
                  setPreset("custom");
                }}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-white"
              />
              <ArrowRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <input
                type="date"
                value={endA}
                onChange={(e) => {
                  setEndA(e.target.value);
                  setPreset("custom");
                }}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-white"
              />
            </div>
          </div>

          {/* Dönem B */}
          <div className="p-3.5 rounded-xl bg-zinc-800/40 border border-zinc-700/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-zinc-400" />
                2. Dönem (B) — Kıyaslanan
              </span>
              <input
                type="text"
                value={labelB}
                onChange={(e) => setLabelB(e.target.value)}
                placeholder="Dönem B Etiketi"
                className="bg-zinc-900 border border-zinc-700 px-2 py-0.5 rounded text-xs text-white w-28 text-right"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={startB}
                onChange={(e) => {
                  setStartB(e.target.value);
                  setPreset("custom");
                }}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-white"
              />
              <ArrowRight className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <input
                type="date"
                value={endB}
                onChange={(e) => {
                  setEndB(e.target.value);
                  setPreset("custom");
                }}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Kıyaslama Sonuç Kartları */}
      {compData && pA && pB && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Toplam Süre Kıyaslaması */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  Toplam Süre
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <div className="text-lg font-bold text-white">{fmt(pA.totalMinutes)}</div>
                  <div className="text-xs text-zinc-500 font-mono">vs {fmt(pB.totalMinutes)}</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">Değişim:</span>
                {renderDelta(compData.minutesDeltaPercent)}
              </div>
            </div>

            {/* Antrenman Sayısı Kıyaslaması */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-400" />
                  Antrenman Sayısı
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <div className="text-lg font-bold text-white">{pA.totalSessions} seans</div>
                  <div className="text-xs text-zinc-500 font-mono">vs {pB.totalSessions}</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">Değişim:</span>
                {renderDelta(compData.sessionsDeltaPercent)}
              </div>
            </div>

            {/* Toplam Mesafe Kıyaslaması */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-indigo-400" />
                  Toplam Mesafe
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <div className="text-lg font-bold text-white">{pA.totalDistanceKm} km</div>
                  <div className="text-xs text-zinc-500 font-mono">vs {pB.totalDistanceKm} km</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">Değişim:</span>
                {renderDelta(compData.distanceDeltaPercent)}
              </div>
            </div>

            {/* Yakılan Kalori Kıyaslaması */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="text-[11px] text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  Yakılan Kalori
                </div>
                <div className="flex items-baseline justify-between mt-2">
                  <div className="text-lg font-bold text-amber-400">{pA.totalCalories} kcal</div>
                  <div className="text-xs text-zinc-500 font-mono">vs {pB.totalCalories}</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">Değişim:</span>
                {renderDelta(compData.caloriesDeltaPercent)}
              </div>
            </div>
          </div>

          {/* Çift Çubuklu Karşılaştırma Grafiği (Dual Bar Chart) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h4 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              Metrik Bazında Yan Yana Karşılaştırma
            </h4>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="metric" stroke="#71717a" fontSize={11} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      borderColor: "#3f3f46",
                      borderRadius: "0.5rem",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Bar dataKey={labelA} fill="#10b981" radius={[4, 4, 0, 0]} name={`${labelA} (Dönem A)`} />
                  <Bar dataKey={labelB} fill="#6366f1" radius={[4, 4, 0, 0]} name={`${labelB} (Dönem B)`} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Branş Dağılımı Kıyaslaması */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <h5 className="text-xs font-semibold text-emerald-400 mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                {labelA} Branş Dağılımı
              </h5>
              <div className="space-y-2">
                {pA.branchBreakdown.map((b) => (
                  <div key={b.branch} className="text-xs flex justify-between py-1 border-b border-zinc-800/80">
                    <span className="text-zinc-300">{b.branch}</span>
                    <span className="text-zinc-400 font-mono">{fmt(b.totalMinutes)} (%{b.percentage})</span>
                  </div>
                ))}
                {pA.branchBreakdown.length === 0 && (
                  <p className="text-xs text-zinc-500 italic py-2">Bu dönemde branş kaydı yok.</p>
                )}
              </div>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <h5 className="text-xs font-semibold text-indigo-400 mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                {labelB} Branş Dağılımı
              </h5>
              <div className="space-y-2">
                {pB.branchBreakdown.map((b) => (
                  <div key={b.branch} className="text-xs flex justify-between py-1 border-b border-zinc-800/80">
                    <span className="text-zinc-300">{b.branch}</span>
                    <span className="text-zinc-400 font-mono">{fmt(b.totalMinutes)} (%{b.percentage})</span>
                  </div>
                ))}
                {pB.branchBreakdown.length === 0 && (
                  <p className="text-xs text-zinc-500 italic py-2">Bu dönemde branş kaydı yok.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
