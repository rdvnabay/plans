import React, { useEffect, useState } from "react";
import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  Dumbbell,
  Moon,
  Languages,
  Code2,
  ChevronRight,
  Target,
  Settings,
  LogOut,
} from "lucide-react";
import { apiClient } from "@personalhub/api-client";
import { AuthPage } from "./shared/AuthPage";
import { ExamModulePage } from "./modules/exams/ExamModulePage";
import { LibraryModulePage } from "./modules/library/LibraryModulePage";
import { LanguageModulePage } from "./modules/language/LanguageModulePage";
import { SportsModulePage } from "./modules/sports/SportsModulePage";
import { IslamModulePage } from "./modules/islam/IslamModulePage";
import { TechModulePage } from "./modules/tech/TechModulePage";
import { DashboardPage } from "./modules/dashboard/DashboardPage";
import { GoalsPage } from "./modules/goals/GoalsPage";
import { SettingsPage } from "./modules/settings/SettingsPage";
import { Toaster } from "sonner";
import { useAppearance } from "./shared/AppearanceContext";

export default function App() {
  const { settings } = useAppearance();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(() => apiClient.isAuthenticated());

  useEffect(() => {
    const handleExpiredSession = () => {
      queryClient.clear();
      setIsAuthenticated(false);
    };
    window.addEventListener("personalhub-auth-expired", handleExpiredSession);
    return () => window.removeEventListener("personalhub-auth-expired", handleExpiredSession);
  }, [queryClient]);

  const signOut = async () => {
    try {
      await apiClient.logout();
    } catch {
      apiClient.clearAuthentication();
    }
    queryClient.clear();
    setIsAuthenticated(false);
  };

  const navItems = [
    { path: "/", label: "Genel Bakış", icon: LayoutDashboard },
    { path: "/goals", label: "Hedefler", icon: Target },
    { path: "/exams", label: "Sınav Hazırlık", icon: GraduationCap },
    { path: "/library", label: "Kitap Rafı", icon: BookOpen },
    { path: "/language", label: "Dil Öğrenme", icon: Languages },
    { path: "/sports", label: "Spor Takibi", icon: Dumbbell },
    { path: "/islam", label: "İslami Gelişim", icon: Moon },
    { path: "/tech", label: "Yazılım & YZ", icon: Code2 },
    { path: "/settings", label: "Ayarlar & Dışa Aktar", icon: Settings },
  ];

  const currentNav = navItems.find((n) => n.path === location.pathname) || navItems[0];

  if (!isAuthenticated) {
    return <AuthPage onAuthenticated={() => setIsAuthenticated(true)} />;
  }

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

          <button
            type="button"
            onClick={signOut}
            className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Çıkış yap</span>
          </button>
        </header>

        {/* Sayfa Gövdesi */}
        <div
          className={
            ["/exams", "/language", "/sports", "/library", "/islam", "/tech", "/goals", "/", "/settings"].includes(location.pathname)
              ? "w-full max-w-none px-4 py-4 lg:px-5"
              : "p-6 max-w-5xl mx-auto w-full"
          }
        >
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/exams" element={<ExamModulePage />} />
            <Route path="/library" element={<LibraryModulePage />} />
            <Route path="/language" element={<LanguageModulePage />} />
            <Route path="/sports" element={<SportsModulePage />} />
            <Route path="/islam" element={<IslamModulePage />} />
            <Route path="/tech" element={<TechModulePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </div>
      </main>
      <Toaster theme={settings.theme} richColors position="top-right" closeButton />
    </div>
  );
}

