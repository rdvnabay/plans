import React from "react";
import { cn } from "./cn";

export interface CalendarGridProps {
  weekdays: readonly string[];
  children: React.ReactNode;
  weekdayClassName?: string;
  className?: string;
}

export function CalendarGrid({ weekdays, children, weekdayClassName, className }: CalendarGridProps) {
  return <div className={cn("space-y-1.5", className)}>
    <div className="grid grid-cols-7 gap-1" aria-hidden="true">
      {weekdays.map((weekday) => <span key={weekday} className={cn("py-1 text-center text-[10px] font-medium text-zinc-500", weekdayClassName)}>{weekday}</span>)}
    </div>
    <div role="grid" className="grid grid-cols-7 gap-1">{children}</div>
  </div>;
}
