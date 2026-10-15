import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./cn";
import { type ControlAccent } from "./control-styles";

const focusRings: Record<ControlAccent, string> = {
  teal: "focus-visible:ring-teal-500",
  amber: "focus-visible:ring-amber-500",
  indigo: "focus-visible:ring-indigo-500",
  purple: "focus-visible:ring-purple-500",
  pink: "focus-visible:ring-pink-500",
  emerald: "focus-visible:ring-emerald-500",
};

export interface CalendarNavigationProps {
  title: React.ReactNode;
  onPrevious: () => void;
  onNext: () => void;
  previousLabel?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  accent?: ControlAccent;
  children?: React.ReactNode;
  className?: string;
}

export function CalendarNavigation({
  title, onPrevious, onNext, previousLabel = "Önceki dönem", nextLabel = "Sonraki dönem",
  nextDisabled = false, accent = "teal", children, className,
}: CalendarNavigationProps) {
  const focusRing = focusRings[accent];
  return <div className={cn("flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950/60 p-1", className)}>
    <button type="button" aria-label={previousLabel} onClick={onPrevious} className={cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2", focusRing)}>
      <ChevronLeft className="h-4 w-4" />
    </button>
    <span className="min-w-28 flex-1 truncate px-1 text-center text-xs font-medium capitalize text-zinc-200">{title}</span>
    <button type="button" aria-label={nextLabel} disabled={nextDisabled} onClick={onNext} className={cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40", focusRing)}>
      <ChevronRight className="h-4 w-4" />
    </button>
    {children}
  </div>;
}
