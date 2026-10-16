import { CalendarDays } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useModulePreferences } from "../../shared/ModulePreferencesContext";
import { DailyTimeline } from "./DailyTimeline";

export function DailyTimelinePage() {
  const { enabledKeys } = useModulePreferences();

  return (
    <div className="flex min-h-[calc(100dvh-7rem)] flex-col gap-3 xl:h-[calc(100dvh-7rem)] xl:min-h-0 xl:overflow-hidden">
      <header className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10 text-teal-300"><CalendarDays className="h-5 w-5" /></span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">Günlük Akış</h1>
          <p className="mt-1 text-xs text-zinc-500">Gününüzü planlayın, modüllerdeki gerçekleşen kayıtları birlikte izleyin.</p>
        </div>
      </header>
      <nav aria-label="Günlük akış sayfaları" className="flex gap-2 border-b border-zinc-800 pb-2">
        <NavLink to="/daily-flow" end className={({ isActive }) => `rounded-lg px-3 py-2 text-xs ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900"}`}><CalendarDays className="mr-1.5 inline h-3.5 w-3.5" />Günlük plan</NavLink>
        <NavLink to="/daily-flow/checkup" className={({ isActive }) => `rounded-lg px-3 py-2 text-xs ${isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900"}`}><CalendarDays className="mr-1.5 inline h-3.5 w-3.5" />Takip & karşılaştırma</NavLink>
      </nav>
      <div className="min-h-0 flex-1 xl:overflow-y-auto"><DailyTimeline enabledModules={Array.from(enabledKeys)} /></div>
    </div>
  );
}
