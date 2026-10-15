import React from "react";
import { cn } from "./cn";
import { controlAccentClasses, type ControlAccent } from "./control-styles";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  accent?: ControlAccent;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { accent = "teal", className, ...props },
  ref,
) {
  return <textarea ref={ref} {...props} className={cn(
    "min-h-24 w-full resize-y rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
    controlAccentClasses[accent], className,
  )} />;
});
