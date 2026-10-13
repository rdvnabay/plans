import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, NavLink, useLocation, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  CalendarDays,
  GraduationCap,
  BookOpen,
  Dumbbell,
  Moon,
  Languages,
  Code2,
  ChevronRight,
  Target,
  Settings,
  Wallet,
  LogOut,
  Menu,
  X,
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
import { DailyTimelinePage } from "./modules/dashboard/DailyTimelinePage";
import { GoalsPage } from "./modules/goals/GoalsPage";
import { SettingsPage } from "./modules/settings/SettingsPage";
import { BudgetModulePage } from "./modules/budget/BudgetModulePage";
import { Toaster } from "sonner";
import { useAppearance } from "./shared/AppearanceContext";
import { useModulePreferences } from "./shared/ModulePreferencesContext";

export default function App() {
  const { settings } = useAppearance();
  const { catalog, enabledKeys } = useModulePreferences();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(() => apiClient.isAuthenticated());
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  useEffect(() => setIsMobileNavOpen(false), [location.pathname]);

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

  const icons = { dashboard: LayoutDashboard, "daily-flow": CalendarDays, goals: Target, settings: Settings, exams: GraduationCap, library: BookOpen, language: Languages, sports: Dumbbell, budget: Wallet, islam: Moon, tech: Code2 };
  const navItems = useMemo(() => catalog.filter(item => enabledKeys.has(item.key))
    .map(item => ({ ...item, path: item.route, label: item.key === "settings" ? "Ayarlar & Dışa Aktar" : item.name, icon: icons[item.key as keyof typeof icons] }))
    .sort((a, b) => Number(a.key === "settings") - Number(b.key === "settings")), [catalog, enabledKeys]);

  const isModuleEnabled = (key: string) => enabledKeys.has(key);

  if (!isAuthenticated) {
    return <AuthPage onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 antialiased font-sans">
      {isMobileNavOpen && <button type="button" aria-label="Menüyü kapat" onClick={() => setIsMobileNavOpen(false)} className="fixed inset-0 z-20 bg-black/60 lg:hidden" />}
      {/* Sol Sidebar */}
      <aside className={`${isMobileNavOpen ? "fixed inset-y-0 left-0 z-30 flex w-60" : "hidden"} flex-col justify-between border-r border-zinc-800/80 bg-zinc-900/50 shrink-0 lg:static lg:z-auto lg:flex lg:w-60`}>
        <div>
          {/* Logo / Marka */}
          <div className="h-14 px-5 border-b border-zinc-800/80 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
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
            <button type="button" aria-label="Menüyü kapat" onClick={() => setIsMobileNavOpen(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 lg:hidden"><X className="h-4 w-4" /></button>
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
                  onClick={() => setIsMobileNavOpen(false)}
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
      <main className="min-w-0 flex-1 flex flex-col overflow-y-auto">
        {/* Üst İnce Header */}
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-400">
            <button type="button" aria-label="Menüyü aç" aria-expanded={isMobileNavOpen} onClick={() => setIsMobileNavOpen((open) => !open)} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 lg:hidden">
              <Menu className="h-4 w-4" />
            </button>
            <span className="hidden sm:inline">PersonalHub</span>
            <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-zinc-600 sm:block" />
            <span className="truncate text-zinc-200">{catalog.find(item => item.route === location.pathname)?.name || "Genel Bakış"}</span>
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
            ["/exams", "/language", "/sports", "/library", "/islam", "/tech", "/goals", "/budget", "/daily-flow", "/", "/settings"].includes(location.pathname)
              ? "w-full max-w-none px-4 py-4 lg:px-5"
              : "p-6 max-w-5xl mx-auto w-full"
          }
        >
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/daily-flow" element={isModuleEnabled("daily-flow") ? <DailyTimelinePage /> : <Navigate to="/" replace />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/exams" element={isModuleEnabled("exams") ? <ExamModulePage /> : <Navigate to="/" replace />} />
            <Route path="/library" element={isModuleEnabled("library") ? <LibraryModulePage /> : <Navigate to="/" replace />} />
            <Route path="/language" element={isModuleEnabled("language") ? <LanguageModulePage /> : <Navigate to="/" replace />} />
            <Route path="/sports" element={isModuleEnabled("sports") ? <SportsModulePage /> : <Navigate to="/" replace />} />
            <Route path="/budget" element={isModuleEnabled("budget") ? <BudgetModulePage /> : <Navigate to="/" replace />} />
            <Route path="/islam" element={isModuleEnabled("islam") ? <IslamModulePage /> : <Navigate to="/" replace />} />
            <Route path="/tech" element={isModuleEnabled("tech") ? <TechModulePage /> : <Navigate to="/" replace />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </div>
      </main>
      <Toaster theme={settings.theme} richColors position="top-right" closeButton />
    </div>
  );
}

