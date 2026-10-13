import { Input as SharedInput, Select as SharedSelect } from "../../../shared/ui";
import React, { useState } from "react";
import { Globe2, X } from "lucide-react";

const POPULAR_LANGUAGES = [
  { code: "en", name: "İngilizce" }, { code: "de", name: "Almanca" }, { code: "fr", name: "Fransızca" },
  { code: "es", name: "İspanyolca" }, { code: "ar", name: "Arapça" }, { code: "ja", name: "Japonca" },
  { code: "ko", name: "Korece" }, { code: "zh-Hans-CN", name: "Çince (Basitleştirilmiş)" },
  { code: "it", name: "İtalyanca" }, { code: "pt-BR", name: "Portekizce (Brezilya)" }, { code: "ru", name: "Rusça" },
];

interface LanguageProfileModalProps {
  onSave: (profile: { languageCode: string; languageName: string; currentLevel: string; flag: string }) => Promise<void>;
  onClose: () => void;
}

export const LanguageProfileModal: React.FC<LanguageProfileModalProps> = ({ onSave, onClose }) => {
  const [languageName, setLanguageName] = useState("");
  const [languageCode, setLanguageCode] = useState("");
  const [selectedPreset, setSelectedPreset] = useState("");
  const [currentLevel, setCurrentLevel] = useState("A1");
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!languageName.trim() || !languageCode.trim()) return;
    setIsSaving(true);
    try {
      await onSave({ languageName: languageName.trim(), languageCode: languageCode.trim(), currentLevel, flag: "🌐" });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
    <div role="dialog" aria-modal="true" aria-labelledby="language-profile-title" className="w-full max-w-md space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
      <header className="flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="rounded-lg bg-purple-500/10 p-2 text-purple-300"><Globe2 className="h-4 w-4" /></span><div><h3 id="language-profile-title" className="text-sm font-semibold text-zinc-100">Öğrenilecek dil ekle</h3><p className="mt-0.5 text-[11px] text-zinc-500">Dilediğiniz dili çalışma alanınıza ekleyin.</p></div></div><button type="button" onClick={onClose} aria-label="Kapat" className="rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-white"><X className="h-4 w-4" /></button></header>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-xs text-zinc-400">Hızlı dil seçimi<SharedSelect value={selectedPreset} onChange={(event) => { const preset = POPULAR_LANGUAGES.find((language) => language.code === event.target.value); setSelectedPreset(event.target.value); if (preset) { setLanguageName(preset.name); setLanguageCode(preset.code); } }} className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"><option value="">Listeden seçin veya kendiniz girin</option>{POPULAR_LANGUAGES.map((language) => <option key={language.code} value={language.code}>{language.name}</option>)}</SharedSelect></label>
        <label className="block text-xs text-zinc-400">Dil adı<SharedInput autoFocus required value={languageName} onChange={(event) => { setLanguageName(event.target.value); setSelectedPreset(""); }} placeholder="Örn. Japonca" className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20" /></label>
        <label className="block text-xs text-zinc-400">Dil kodu<SharedInput required value={languageCode} onChange={(event) => { setLanguageCode(event.target.value); setSelectedPreset(""); }} placeholder="Örn. ja veya pt-BR" pattern="[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8}){0,2}" title="ISO dil kodu girin; ör. en, ar, pt-BR, zh-Hans-CN" className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20" /><span className="mt-1 block text-[10px] text-zinc-500">ISO kodu: en, de, ar, ja, pt-BR gibi.</span></label>
        <label className="block text-xs text-zinc-400">Mevcut seviyeniz<SharedSelect value={currentLevel} onChange={(event) => setCurrentLevel(event.target.value)} className="mt-1.5 min-h-10 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20">{["A1", "A2", "B1", "B2", "C1", "C2", "Native"].map((level) => <option key={level} value={level}>{level === "Native" ? "Ana dil" : level}</option>)}</SharedSelect></label>
        <div className="flex gap-2 border-t border-zinc-800 pt-4"><button type="button" onClick={onClose} className="min-h-10 flex-1 rounded-lg border border-zinc-700 text-xs font-medium text-zinc-300 hover:bg-zinc-800">Vazgeç</button><button type="submit" disabled={isSaving || !languageName.trim() || !languageCode.trim()} className="min-h-10 flex-1 rounded-lg bg-purple-600 text-xs font-semibold text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Ekleniyor…" : "Dili ekle"}</button></div>
      </form>
    </div>
  </div>;
};
