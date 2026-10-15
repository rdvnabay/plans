import React from "react";
import { cn } from "./cn";
import { controlAccentClasses, controlSizeClasses, type ControlAccent, type ControlSize } from "./control-styles";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  accent?: ControlAccent;
  controlSize?: ControlSize;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { accent = "teal", controlSize = "md", className, ...props },
  ref,
) {
  return <select ref={ref} {...props} className={cn(
    "w-full rounded-lg border border-zinc-800 bg-zinc-950/70 text-zinc-100 outline-none transition-colors focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
    controlSizeClasses[controlSize], controlAccentClasses[accent], className,
  )} />;
});
