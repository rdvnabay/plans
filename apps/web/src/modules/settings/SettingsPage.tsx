import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Settings,
  Download,
  FileSpreadsheet,
  FileJson,
  ShieldCheck,
  Palette,
  Bell,
  HardDrive,
  Database,
  Check,
  AlertCircle
} from "lucide-react";
import { apiClient } from "@personalhub/api-client";
import { toast } from "sonner";

export function SettingsPage() {
  const [downloadingJson, setDownloadingJson] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string>("");
  const [notificationStatus, setNotificationStatus] = useState<string>("default");

  const { data: exportData, isLoading } = useQuery({
    queryKey: ["export-stats"],
    queryFn: () => apiClient.getExportJson().then((r) => r.data),
  });

  const handleDownloadJson = async () => {
    try {
      setDownloadingJson(true);
      const res = await apiClient.getExportJson(selectedModule || undefined);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `personalhub-export-${selectedModule || "all"}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingJson(false);
    }
  };

  const handleDownloadCsv = () => {
    const url = apiClient.getExportCsvUrl(selectedModule || undefined);
    window.open(url, "_blank");
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Tarayıcınız bildirim özelliğini desteklemiyor.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotificationStatus(perm);
    if (perm === "granted") {
      new Notification("PersonalHub Bildirimleri Aktif", {
        body: "Çalışma hedefleriniz ve aralıklı tekrarlar için hatırlatmalar hazır!",
        icon: "/vite.svg"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Üst Başlık */}
      <div>
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-teal-400" />
          <h2 className="text-xl font-semibold text-white tracking-tight">Ayarlar & Veri Yönetimi</h2>
        </div>
        <p className="text-xs text-zinc-400 mt-0.5">
          Uygulama tercihlerinizi yönetin ve çalışma verilerinizi CSV ya da JSON formatında dışa aktarın.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Veri Dışa Aktarma Kartı */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Download className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white">Veri Yedekleme & Dışa Aktarma</h3>
            </div>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Tüm çalışma seanslarınızı, net hesaplamalarınızı ve süre kayıtlarınızı analiz etmek veya yedeklemek için indirin.
            </p>

            <div className="space-y-3 mb-5">
              <div>
                <label className="text-[11px] font-medium text-zinc-400 block mb-1">Modül Filtresi</label>
                <select
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-800/80 border border-zinc-700/80 text-white text-xs focus:outline-none focus:border-teal-500"
                >
                  <option value="">Tüm Modüller (Genel Yedek)</option>
                  <option value="exam">Sınav Hazırlık</option>
                  <option value="library">Kitap Rafı</option>
                  <option value="language">Dil Öğrenme</option>
                  <option value="sports">Spor Takibi</option>
                  <option value="islam">İslami Gelişim</option>
                  <option value="tech">Yazılım & YZ</option>
                </select>
              </div>

              <div className="p-3 bg-zinc-800/40 rounded-lg border border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
                <span>Kayıtlı Toplam Seans:</span>
                <span className="font-semibold text-white">
                  {isLoading ? "..." : exportData?.totalSessions ?? 0} Seans
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-zinc-800/80">
            <button
              onClick={handleDownloadCsv}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium border border-zinc-700 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              <span>CSV İndir (Excel)</span>
            </button>
            <button
              onClick={handleDownloadJson}
              disabled={downloadingJson}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-zinc-950 text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>{downloadingJson ? "Hazırlanıyor..." : "JSON İndir"}</span>
            </button>
          </div>
        </div>

        {/* 2. Bildirim & Tarayıcı Hatırlatmaları */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Bell className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-white">Çalışma Hatırlatıcıları</h3>
            </div>
            <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
              Mola zamanları, SuperMemo-2 kelime tekrar günleri ve günlük hedefler için tarayıcı bildirimlerini aktifleştirin.
            </p>

            <div className="p-3.5 bg-zinc-800/40 border border-zinc-800 rounded-lg text-xs space-y-2 mb-4">
              <div className="flex items-center justify-between text-zinc-300">
                <span>Bildirim İzni Durumu:</span>
                <span className="font-semibold text-teal-400">
                  {typeof window !== "undefined" && "Notification" in window
                    ? Notification.permission === "granted"
                      ? "İzin Verildi"
                      : Notification.permission === "denied"
                      ? "Engellendi"
                      : "Beklemede"
                    : "Desteklenmiyor"}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 leading-normal">
                Bildirim izni verildiğinde seans tamamlama ve spaced repetition bildirimleri tarayıcınıza iletilecektir.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800/80">
            <button
              onClick={requestNotificationPermission}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition-colors"
            >
              <Bell className="w-3.5 h-3.5 text-indigo-400" />
              <span>Bildirim İznini Etkinleştir</span>
            </button>
          </div>
        </div>

        {/* 3. Görsel & Tema */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Palette className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white">Görsel Tema</h3>
          </div>
          <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
            PersonalHub varsayılan olarak göz yormayan, odaklanmayı artıran Minimalist Dark Zinc temasını kullanmaktadır.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-3 rounded-lg bg-zinc-800 border-2 border-teal-500 text-xs font-medium text-white flex items-center justify-between">
              <span>Dark Zinc (Aktif)</span>
              <Check className="w-3.5 h-3.5 text-teal-400" />
            </div>
            <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-500 opacity-60 flex items-center justify-between cursor-not-allowed">
              <span>Light Mode</span>
              <span className="text-[10px] uppercase">Yakında</span>
            </div>
          </div>
        </div>

        {/* 4. Sistem & Depolama Bilgisi */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Database className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-white">Altyapı & Mimari</h3>
          </div>
          <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
            Sistem .NET 10 Clean Architecture mimarisi ve React 18 ile çalışır.
          </p>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-500">Backend Servisi:</span>
              <span className="text-zinc-200 font-mono text-[11px]">ASP.NET Core 10</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-500">Mimari Prensip:</span>
              <span className="text-zinc-200">Clean Architecture (DIP & SOLID)</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-zinc-800/80">
              <span className="text-zinc-500">Veritabanı:</span>
              <span className="text-emerald-400 font-medium">Microsoft SQL Server 2025</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-zinc-500">ORM / Veri Katmanı:</span>
              <span className="text-teal-400 font-medium">EF Core 10 (SQL Repositories)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
