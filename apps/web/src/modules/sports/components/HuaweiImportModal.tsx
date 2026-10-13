import { Input as SharedInput, TextArea as SharedTextArea } from "../../../shared/ui";
import React, { useState } from "react";
import { X, Watch, Upload, FileText, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { HuaweiSportImportItem } from "@personalhub/api-client";

interface HuaweiImportModalProps {
  onImport: (activities: HuaweiSportImportItem[]) => Promise<void>;
  onClose: () => void;
}

export const HuaweiImportModal: React.FC<HuaweiImportModalProps> = ({
  onImport,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<"file" | "manual">("file");
  const [jsonInput, setJsonInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<HuaweiSportImportItem[] | null>(null);

  // Dosya Yükleme (JSON veya CSV)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      parseContent(text, file.name);
    };
    reader.readAsText(file);
  };

  const parseContent = (content: string, filename: string = "") => {
    try {
      if (content.trim().startsWith("[") || content.trim().startsWith("{")) {
        // JSON formatı
        const parsed = JSON.parse(content);
        const list = Array.isArray(parsed) ? parsed : (parsed.activities || parsed.data || [parsed]);
        const mapped: HuaweiSportImportItem[] = list.map((item: any) => ({
          activityType: item.activityType || item.sportType || item.type || item.workoutType || "Koşu",
          durationMinutes: item.durationMinutes || (item.durationSeconds ? Math.round(item.durationSeconds / 60) : 30),
          distanceKm: item.distanceKm || (item.distanceMeters ? Math.round((item.distanceMeters / 1000) * 100) / 100 : undefined),
          calories: item.calories || item.calorie || item.totalCalories,
          startTime: item.startTime || item.date || item.timestamp,
          note: item.note || `Huawei Fit 3 İçe Aktarma (${item.activityType || "Antrenman"})`
        }));

        if (mapped.length === 0) throw new Error("Dosyada geçerli antrenman verisi bulunamadı.");
        setParsedPreview(mapped);
      } else {
        // CSV formatı (Huawei Health Dışa Aktarma veya Excel)
        const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length < 2) throw new Error("CSV dosyası başlık ve en az 1 satır içermelidir.");

        const firstLine = lines[0] ?? "";
        const headers = firstLine.toLowerCase().split(",").map(h => h.trim());
        const mapped: HuaweiSportImportItem[] = [];

        for (let i = 1; i < lines.length; i++) {
          const currentLine = lines[i];
          if (!currentLine) continue;
          const cols = currentLine.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
          if (cols.length < 2) continue;

          // Temel sütun eşlemeleri
          const typeIdx = headers.findIndex(h => h.includes("type") || h.includes("branş") || h.includes("spor") || h.includes("activity"));
          const durIdx = headers.findIndex(h => h.includes("duration") || h.includes("süre") || h.includes("dakika") || h.includes("time"));
          const distIdx = headers.findIndex(h => h.includes("distance") || h.includes("mesafe") || h.includes("km"));
          const calIdx = headers.findIndex(h => h.includes("calorie") || h.includes("kalori") || h.includes("kcal"));
          const dateIdx = headers.findIndex(h => h.includes("date") || h.includes("tarih") || h.includes("start"));

          const actType = typeIdx >= 0 && cols[typeIdx] ? cols[typeIdx] : "Koşu";
          const durRaw = durIdx >= 0 && cols[durIdx] ? parseFloat(cols[durIdx]!) : 30;
          const distRaw = distIdx >= 0 && cols[distIdx] ? parseFloat(cols[distIdx]!) : undefined;
          const calRaw = calIdx >= 0 && cols[calIdx] ? parseInt(cols[calIdx]!, 10) : undefined;
          const dateRaw = dateIdx >= 0 ? cols[dateIdx] : undefined;

          mapped.push({
            activityType: actType,
            durationMinutes: isNaN(durRaw) ? 30 : Math.round(durRaw),
            distanceKm: distRaw && !isNaN(distRaw) ? distRaw : undefined,
            calories: calRaw && !isNaN(calRaw) ? calRaw : undefined,
            startTime: dateRaw ? new Date(dateRaw).toISOString() : new Date().toISOString(),
            note: "Huawei Fit 3 CSV İçe Aktarma"
          });
        }

        if (mapped.length === 0) throw new Error("CSV satırları çözümlenemedi.");
        setParsedPreview(mapped);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Dosya formatı okunamadı. Lütfen geçerli bir JSON veya CSV yükleyin.");
      setParsedPreview(null);
    }
  };

  const handleManualParse = () => {
    setErrorMsg(null);
    if (!jsonInput.trim()) return;
    parseContent(jsonInput);
  };

  const handleSubmit = async () => {
    if (!parsedPreview || parsedPreview.length === 0) return;
    setIsSubmitting(true);
    try {
      await onImport(parsedPreview);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "İçe aktarma sırasında sunucu hatası oluştu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Watch className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Huawei Fit 3 Veri İçe Aktarma</h3>
              <p className="text-xs text-zinc-400">Huawei Sağlık uygulamasından dışa aktarılan antrenmanları sisteme aktarın.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bilgilendirme Notu */}
        <div className="p-3 bg-zinc-800/40 border border-zinc-800 rounded-xl flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Huawei Sağlık (Huawei Health) uygulamasından dışa aktardığınız antrenman kayıtlarını içeren <strong>JSON</strong> ya da <strong>CSV</strong> dosyasını yükleyebilir veya metin olarak yapıştırabilirsiniz.
          </span>
        </div>

        {/* Sekmeler: Dosya Yükle / Metin Yapıştır */}
        <div className="flex bg-zinc-800/50 p-1 rounded-lg border border-zinc-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("file")}
            className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "file" ? "bg-zinc-800 text-white shadow-xs" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Dosya Yükle (.json / .csv)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("manual")}
            className={`flex-1 py-1.5 rounded-md font-medium transition-colors ${
              activeTab === "manual" ? "bg-zinc-800 text-white shadow-xs" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Metin / JSON Yapıştır
          </button>
        </div>

        {activeTab === "file" ? (
          <div className="border-2 border-dashed border-zinc-700/80 hover:border-emerald-500/60 rounded-xl p-6 text-center transition-colors">
            <Upload className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
            <p className="text-xs font-medium text-white mb-1">Huawei Fit 3 Antrenman Dosyasını Seçin</p>
            <p className="text-[11px] text-zinc-500 mb-3">Desteklenen: .json, .csv</p>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>Dosya Gözat</span>
              <SharedInput
                type="file"
                accept=".json,.csv,text/csv,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        ) : (
          <div className="space-y-2">
            <SharedTextArea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={`Örnek JSON:\n[\n  {\n    "activityType": "Koşu",\n    "durationMinutes": 45,\n    "distanceKm": 5.4,\n    "calories": 380,\n    "startTime": "2026-10-10T08:30:00Z"\n  }\n]`}
              rows={5}
              className="w-full bg-zinc-800/60 border border-zinc-700/80 rounded-xl p-3 text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500 resize-none"
            />
            <button
              type="button"
              onClick={handleManualParse}
              className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700 transition-colors"
            >
              İçeriği Çözümle & Önizle
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 bg-red-950/20 border border-red-800/40 rounded-xl text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Önizleme Listesi */}
        {parsedPreview && (
          <div className="p-3 bg-zinc-800/40 border border-zinc-800 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {parsedPreview.length} Antrenman Bulundu
              </span>
              <span className="text-zinc-500 text-[11px]">Huawei Fit 3 Uyumlu</span>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
              {parsedPreview.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-1.5 px-2 bg-zinc-800/80 rounded text-[11px]"
                >
                  <span className="text-white font-medium">{item.activityType || "Koşu"}</span>
                  <span className="text-zinc-400">{item.durationMinutes} dk</span>
                  {item.distanceKm && <span className="text-emerald-400">{item.distanceKm} km</span>}
                  {item.calories && <span className="text-amber-400">{item.calories} kcal</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alt Butonlar */}
        <div className="flex gap-2 pt-2 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!parsedPreview || parsedPreview.length === 0 || isSubmitting}
            className="flex-1 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-colors disabled:opacity-40"
          >
            {isSubmitting ? "Aktarılıyor..." : `${parsedPreview ? parsedPreview.length : 0} Antrenmanı İçe Aktar`}
          </button>
        </div>
      </div>
    </div>
  );
};
