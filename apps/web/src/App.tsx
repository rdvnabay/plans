import React from "react";
import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Dumbbell,
  Moon,
  Languages,
  Code2,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { ExamModulePage } from "./modules/exams/ExamModulePage";
import { LibraryModulePage } from "./modules/library/LibraryModulePage";
import { LanguageModulePage } from "./modules/language/LanguageModulePage";
import { SportsModulePage } from "./modules/sports/SportsModulePage";
import { IslamModulePage } from "./modules/islam/IslamModulePage";
import { TechModulePage } from "./modules/tech/TechModulePage";

export default function App() {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "Genel Bakış", icon: LayoutDashboard },
    { path: "/exams", label: "Sınav Hazırlık", icon: GraduationCap },
    { path: "/library", label: "Kitap Rafı", icon: BookOpen },
    { path: "/language", label: "Dil Öğrenme", icon: Languages },
    { path: "/sports", label: "Spor Takibi", icon: Dumbbell },
    { path: "/islam", label: "İslami Gelişim", icon: Moon },
    { path: "/tech", label: "Yazılım & YZ", icon: Code2 },
  ];

  const currentNav = navItems.find((n) => n.path === location.pathname) || navItems[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 antialiased font-sans">
      {/* Sol Sidebar */}
      <aside className="w-60 border-r border-zinc-800/80 bg-zinc-900/50 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo / Marka */}
          <div className="h-14 px-5 border-b border-zinc-800/80 flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center font-bold text-teal-400 text-sm">
              ✦
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-white block leading-tight">
                PersonalHub
              </span>
              <span className="text-[10px] text-zinc-500 block leading-tight">
                Gelişim Platformu
              </span>
            </div>
          </div>

          {/* Menü Öğeleri */}
          <nav className="p-3 space-y-1">
            <span className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase px-3 py-1.5 block">
              Modüller
            </span>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-zinc-800 text-white font-semibold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-teal-400" : "text-zinc-500"}`} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Alt Bilgi */}
        <div className="p-3 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between">
          <span>.NET 10 & React</span>
          <span className="flex h-1.5 w-1.5 rounded-full bg-teal-500"></span>
        </div>
      </aside>

      {/* Ana İçerik Alanı */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Üst İnce Header */}
        <header className="h-14 border-b border-zinc-800/80 flex items-center justify-between px-6 bg-zinc-950/80 backdrop-blur sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
            <span>PersonalHub</span>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
            <span className="text-zinc-200 font-semibold">{currentNav?.label || "Genel Bakış"}</span>
          </div>

          <div className="text-[11px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            <span>Çevrimiçi</span>
          </div>
        </header>

        {/* Sayfa Gövdesi */}
        <div className="p-6 max-w-5xl mx-auto w-full">
          <Routes>
            <Route path="/" element={<HomeOverview />} />
            <Route path="/exams" element={<ExamModulePage />} />
            <Route path="/library" element={<LibraryModulePage />} />
            <Route path="/language" element={<LanguageModulePage />} />
            <Route path="/sports" element={<SportsModulePage />} />
            <Route path="/islam" element={<IslamModulePage />} />
            <Route path="/tech" element={<TechModulePage />} />
            <Route path="*" element={<HomeOverview />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function HomeOverview() {
  const cards = [
    {
      title: "Sınav Hazırlık",
      desc: "Ders ve konu müfredatını yönetin, soru başarı oranınızı takip edin.",
      path: "/exams",
      icon: GraduationCap,
      color: "hover:border-amber-500/50",
      tag: "TYT • AYT • KPSS",
    },
    {
      title: "Kitap Rafı",
      desc: "Okunan sayfaları, okuma sürenizi ve kitap notlarınızı kaydedin.",
      path: "/library",
      icon: BookOpen,
      color: "hover:border-indigo-500/50",
      tag: "Kitaplar & Notlar",
    },
    {
      title: "Dil Öğrenme",
      desc: "SuperMemo-2 aralıklı tekrar algoritmasıyla kelimeleri kalıcılaştırın.",
      path: "/language",
      icon: Languages,
      color: "hover:border-purple-500/50",
      tag: "Flashcards & SM-2",
    },
    {
      title: "Spor Takibi",
      desc: "Antrenman seanslarını, süreleri ve 14 günlük aktivite akışını izleyin.",
      path: "/sports",
      icon: Dumbbell,
      color: "hover:border-emerald-500/50",
      tag: "Antrenman & Rekor",
    },
    {
      title: "İslami Gelişim",
      desc: "Temel İslami ilimler mütalaası, aralıklı tekrar ve ders notları.",
      path: "/islam",
      icon: Moon,
      color: "hover:border-pink-500/50",
      tag: "6 Temel İlim",
    },
    {
      title: "Yazılım & YZ",
      desc: "Python'dan MLOps'a 6 aşamalı yazılım ve yapay zeka yol haritası.",
      path: "/tech",
      icon: Code2,
      color: "hover:border-teal-500/50",
      tag: "Yol Haritası & Kodlama",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">Kişisel Gelişim Kontrol Merkezi</h2>
        <p className="text-xs text-zinc-400 mt-0.5">
          Tüm hedeflerinizi, çalışma seanslarınızı ve içeriklerinizi tek çatı altında dinamik olarak yönetin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <NavLink
              key={c.path}
              to={c.path}
              className={`p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 ${c.color} transition-all block group`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                  {c.tag}
                </span>
                <Icon className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-white">{c.title}</h3>
              <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">{c.desc}</p>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}
