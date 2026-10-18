import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Settings,
  Download,
  FileSpreadsheet,
  FileJson,
  Palette,
  Bell,
  Check,
  Sun,
  Moon,
  Type,
  Layers,
} from "lucide-react";
import { apiClient } from "@personalhub/api-client";
import { toast } from "sonner";
import { useAppearance, type ContrastMode, type FontFamily, type FontSize, type LineSpacing, type ThemeMode } from "../../shared/AppearanceContext";
import { useModulePreferences } from "../../shared/ModulePreferencesContext";
import { Select } from "@personalhub/ui";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"modules" | "export" | "reminders" | "timezone" | "appearance">("modules");
  const queryClient = useQueryClient();
  const { settings, updateSettings } = useAppearance();
  const { catalog, enabledKeys, setEnabled } = useModulePreferences();
  const [downloadingJson, setDownloadingJson] = useState(false);
  const [selectedModule, setSelectedModule] = useState<string>("");
  const { data: preferences } = useQuery({
    queryKey: ["user-preferences"],
    queryFn: () => apiClient.getUserPreferences().then(response => response.data),
  });
  const timeZoneMutation = useMutation({
    mutationFn: (timeZoneId: string) => apiClient.updateTimeZone(timeZoneId),
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Saat dilimi tercihi kaydedildi.");
    },
    onError: error => toast.error(error instanceof Error ? error.message : "Tercih kaydedilemedi."),
  });

  const { data: exportData, isLoading, isError: isExportStatsError } = useQuery({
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

  const handleDownloadCsv = async () => {
    try {
      await apiClient.downloadCsv(selectedModule || undefined);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "CSV dışa aktarma başarısız oldu.");
    }
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Tarayıcınız bildirim özelliğini desteklemiyor.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("PersonalHub Bildirimleri Aktif", {
        body: "Çalışma hedefleriniz ve aralıklı tekrarlar için hatırlatmalar hazır!",
        icon: "/vite.svg"
      });
    }
  };

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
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

      <div className="grid min-h-0 min-w-0 flex-1 gap-3 xl:grid-rows-[minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="h-fit rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3 xl:sticky xl:top-4">
        <p className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Ayarlar menüsü</p>
        <nav aria-label="Ayarlar sekmeleri" role="tablist" className="mt-2 flex gap-1 overflow-x-auto xl:flex-col">
          {([
            ["modules", "Modüllerim", Layers], ["export", "Yedekleme & dışa aktarma", Download], ["reminders", "Hatırlatıcılar", Bell],
            ["timezone", "Saat dilimi", Settings], ["appearance", "Görünüm & okunabilirlik", Palette],
          ] as const).map(([key, label, Icon]) => <button key={key} type="button" role="tab" id={`settings-tab-${key}`} aria-selected={activeTab === key} aria-controls="settings-panel"
            onClick={() => setActiveTab(key)} className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors xl:w-full ${activeTab === key ? "border border-teal-500/20 bg-teal-500/10 text-teal-100" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"}`}>
            <Icon className={`h-4 w-4 ${activeTab === key ? "text-teal-400" : "text-zinc-500"}`} />{label}
          </button>)}
        </nav>
      </aside>
      <section id="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${activeTab}`} aria-label="Uygulama ayarları" className="min-h-0 min-w-0 xl:overflow-y-auto">
      <div className="mt-4">
        {activeTab === "modules" && <div id="settings-modules" className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Çalışma alanı modülleri</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">İhtiyacınız olmayan modülleri kapatabilirsiniz. Bu işlem kayıtlı verileri silmez; modülü istediğiniz zaman yeniden açabilirsiniz.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {catalog.filter(module => !module.isCore).map(module => {
              const enabled = enabledKeys.has(module.key);
              return <label key={module.key} className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-colors focus-within:ring-2 focus-within:ring-teal-500 ${enabled ? "border-teal-500/30 bg-teal-500/[0.04] hover:border-teal-500/50" : "border-zinc-800 bg-zinc-950/40 hover:border-zinc-700"}`}>
                <input type="checkbox" checked={enabled} onChange={event => setEnabled(module.key, event.target.checked)} className="peer sr-only" />
                <span className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${enabled ? "border-teal-400 bg-teal-500 text-zinc-950" : "border-zinc-600 bg-zinc-900 text-transparent"}`} aria-hidden="true"><Check className="h-3.5 w-3.5" /></span>
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${enabled ? "bg-teal-500/10 text-teal-300" : "bg-zinc-800 text-zinc-500"}`}><Layers className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-snug text-zinc-100">{module.name}</span>
                  <span className="mt-1.5 line-clamp-2 block text-[11px] leading-relaxed text-zinc-500">{module.description}</span>
                </span>
                <span className={`text-[10px] font-medium ${enabled ? "text-teal-300" : "text-zinc-500"}`}>{enabled ? "Etkin" : "Kapalı · veriler korunur"}</span>
              </label>;
            })}
          </div>
          <p className="mt-4 text-[11px] text-zinc-500">Genel Bakış ve Ayarlar çalışma alanının temel parçaları olduğu için her zaman açık kalır. Hedefleri ilgili modülün içinden yönetin.</p>
        </div>}
        {/* 1. Veri Dışa Aktarma Kartı */}
        {activeTab === "export" && <div id="settings-export" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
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
                <Select
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                  accent="teal"
                  controlSize="sm"
                  className="rounded-lg bg-zinc-800/80 border-zinc-700/80 text-xs"
                >
                  <option value="">Tüm Modüller (Genel Yedek)</option>
                  <option value="exam">Sınav Hazırlık</option>
                  <option value="library">Kitap Rafı</option>
                  <option value="language">Dil Öğrenme</option>
                  <option value="sports">Spor Takibi</option>
                  <option value="islam">İslami Gelişim</option>
                  <option value="tech">Yazılım & YZ</option>
                </Select>
              </div>

              <div className="p-3 bg-zinc-800/40 rounded-lg border border-zinc-800 text-[11px] text-zinc-400 flex items-center justify-between">
                <span>Kayıtlı Toplam Seans:</span>
                <span className="font-semibold text-white">
                  {isLoading ? "..." : isExportStatsError ? "Veri alınamadı" : exportData?.totalSessions ?? 0} {isExportStatsError ? "" : "Seans"}
                </span>
              </div>
              {isExportStatsError && <p role="status" className="mt-2 text-[11px] leading-relaxed text-amber-300">Kayıtlar silinmedi. Veritabanı bağlantısı kurulamadığı için seans sayısı şu anda gösterilemiyor.</p>}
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
        </div>}

        {/* 2. Bildirim & Tarayıcı Hatırlatmaları */}
        {activeTab === "reminders" && <div id="settings-reminders" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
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
        </div>}

        {/* 3. Görsel & Tema */}
        {activeTab === "timezone" && <div id="settings-timezone" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20"><span aria-hidden="true">◷</span></div>
            <h3 className="text-sm font-semibold text-white">Saat Dilimi</h3>
          </div>
          <p className="text-xs text-zinc-400 mb-4 leading-relaxed">Günlük ve haftalık ilerleme, bu saat dilimine göre hesaplanır.</p>
          <label htmlFor="time-zone" className="mb-1.5 block text-xs font-medium text-zinc-300">Hesap saat dilimi</label>
          <Select
            id="time-zone"
            value={preferences?.timeZoneId ?? "Europe/Istanbul"}
            disabled={!preferences || timeZoneMutation.isPending || apiClient.isGuestSession()}
            onChange={event => timeZoneMutation.mutate(event.target.value)}
            accent="teal"
            className="rounded-lg bg-zinc-950/40 text-sm disabled:opacity-60"
          >
            <option value="Europe/Istanbul">İstanbul (UTC+03:00)</option>
            <option value="UTC">UTC</option>
            <option value="Europe/London">Londra</option>
            <option value="Europe/Berlin">Berlin</option>
            <option value="America/New_York">New York</option>
            <option value="Asia/Tokyo">Tokyo</option>
          </Select>
          {apiClient.isGuestSession() && <p className="mt-2 text-[11px] text-zinc-500">Misafir oturumunda bu tercih salt okunurdur.</p>}
        </div>}

        {/* 4. Görsel & Tema */}
        {activeTab === "appearance" && <div id="settings-appearance" className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Görünüm ve Okunabilirlik</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Tercihleriniz bu cihazda saklanır ve tüm modüllere uygulanır.</p>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            <fieldset>
              <legend className="text-xs font-medium text-zinc-300 mb-2">Renk teması</legend>
              <div className="grid grid-cols-2 gap-2">
                {([
                  { value: "dark", label: "Koyu", description: "Düşük ışıkta rahat kullanım", Icon: Moon },
                  { value: "light", label: "Açık", description: "Aydınlık ve net görünüm", Icon: Sun },
                ] as const).map(({ value, label, description, Icon }) => {
                  const selected = settings.theme === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updateSettings({ theme: value as ThemeMode })}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                        selected
                          ? "border-teal-500 bg-teal-500/10"
                          : "border-zinc-800 bg-zinc-950/40 hover:border-zinc-700"
                      }`}
                    >
                      <span className={`rounded-lg p-2 ${selected ? "bg-teal-500/15 text-teal-400" : "bg-zinc-800 text-zinc-400"}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between text-sm font-medium text-zinc-100">
                          {label}
                          {selected && <Check className="h-4 w-4 text-teal-400" />}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-500">{description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <fieldset>
                <legend className="text-xs font-medium text-zinc-300 mb-2">Yazı boyutu</legend>
              <div className="grid grid-cols-4 rounded-lg border border-zinc-800 bg-zinc-950/40 p-1">
                  {([
                    { value: "small", label: "Küçük", sample: "A" },
                    { value: "medium", label: "Standart", sample: "A" },
                    { value: "large", label: "Büyük", sample: "A" },
                  { value: "xlarge", label: "Çok büyük", sample: "A" },
                  ] as const).map(({ value, label, sample }) => {
                    const selected = settings.fontSize === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateSettings({ fontSize: value as FontSize })}
                        className={`rounded-md px-1 py-2 text-center transition-colors ${selected ? "bg-zinc-800 text-zinc-100 shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
                      >
                        <span className={`block font-semibold ${value === "small" ? "text-xs" : value === "large" ? "text-lg" : value === "xlarge" ? "text-xl" : "text-sm"}`}>{sample}</span>
                        <span className="mt-0.5 block text-[10px]">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="font-family" className="mb-2 block text-xs font-medium text-zinc-300">Yazı tipi</label>
                <div className="relative">
                  <Type className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Select
                    id="font-family"
                    value={settings.fontFamily}
                    onChange={(event) => updateSettings({ fontFamily: event.target.value as FontFamily })}
                    accent="teal"
                    className="appearance-none rounded-lg bg-zinc-950/40 py-2.5 pl-9 pr-3 text-sm"
                  >
                    <option value="inter">Inter — modern ve sade</option>
                    <option value="system">Sistem yazı tipi</option>
                    <option value="serif">Serif — klasik</option>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid gap-4 border-t border-zinc-800 pt-4 sm:grid-cols-2">
              <fieldset>
                <legend className="mb-2 text-xs font-medium text-zinc-300">Metin karşıtlığı</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["standard", "Standart"],
                    ["high", "Yüksek"],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={settings.contrast === value}
                      onClick={() => updateSettings({ contrast: value as ContrastMode })}
                      className={`min-h-10 rounded-lg border px-3 text-xs transition-colors ${settings.contrast === value ? "border-teal-500/40 bg-teal-500/10 text-teal-100" : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:text-zinc-200"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-2 text-xs font-medium text-zinc-300">Satır aralığı</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["normal", "Standart"],
                    ["relaxed", "Rahat"],
                  ] as const).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={settings.lineSpacing === value}
                      onClick={() => updateSettings({ lineSpacing: value as LineSpacing })}
                      className={`min-h-10 rounded-lg border px-3 text-xs transition-colors ${settings.lineSpacing === value ? "border-teal-500/40 bg-teal-500/10 text-teal-100" : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:text-zinc-200"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-950/30 p-3 sm:col-span-2">
                <span>
                  <span className="block text-xs font-medium text-zinc-200">Hareketleri azalt</span>
                  <span className="mt-0.5 block text-[11px] text-zinc-500">Animasyon ve geçişleri en aza indirir.</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.reduceMotion}
                  onChange={(event) => updateSettings({ reduceMotion: event.target.checked })}
                  className="h-4 w-4 accent-teal-500"
                />
              </label>
            </div>

            <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/30 p-3">
              <p className="text-sm font-medium text-zinc-100">Önizleme</p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                PersonalHub görünüm ayarları içeriklerin okunabilirliğini ve göz konforunu desteklemek için tüm sayfalarda uygulanır.
              </p>
            </div>
          </div>
        </div>}

      </div>
      </section>
    </div>
    </div>
  );
}
