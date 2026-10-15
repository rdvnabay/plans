import React from "react";
import { cn } from "./cn";
import { controlAccentClasses, controlSizeClasses, type ControlAccent, type ControlSize } from "./control-styles";

export type { ControlAccent, ControlSize } from "./control-styles";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  accent?: ControlAccent;
  controlSize?: ControlSize;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { accent = "teal", controlSize = "md", className, ...props },
  ref,
) {
  return <input ref={ref} {...props} className={cn(
    "w-full rounded-lg border border-zinc-800 bg-zinc-950/70 text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
    controlSizeClasses[controlSize], controlAccentClasses[accent], className,
  )} />;
});
