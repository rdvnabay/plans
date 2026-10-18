import React from "react";
import { cn } from "./cn";
import { type ControlAccent } from "./control-styles";

const rangeAccentClasses: Record<ControlAccent, string> = {
  teal: "accent-teal-500 focus-visible:ring-teal-500/20",
  amber: "accent-amber-500 focus-visible:ring-amber-500/20",
  indigo: "accent-indigo-500 focus-visible:ring-indigo-500/20",
  purple: "accent-purple-500 focus-visible:ring-purple-500/20",
  pink: "accent-pink-500 focus-visible:ring-pink-500/20",
  emerald: "accent-emerald-500 focus-visible:ring-emerald-500/20",
};

export interface RangeInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  accent?: ControlAccent;
}

export const RangeInput = React.forwardRef<HTMLInputElement, RangeInputProps>(function RangeInput(
  { accent = "teal", className, ...props },
  ref,
) {
  return <input
    ref={ref}
    type="range"
    {...props}
    className={cn(
      "block h-5 w-full cursor-pointer accent-teal-500 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
      rangeAccentClasses[accent],
      className,
    )}
  />;
});
