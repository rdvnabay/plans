export type ControlAccent = "teal" | "amber" | "indigo" | "purple" | "pink" | "emerald";
export type ControlSize = "sm" | "md" | "lg";

export const controlAccentClasses: Record<ControlAccent, string> = {
  teal: "focus-visible:border-teal-500 focus-visible:ring-teal-500/20",
  amber: "focus-visible:border-amber-500 focus-visible:ring-amber-500/20",
  indigo: "focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20",
  purple: "focus-visible:border-purple-500 focus-visible:ring-purple-500/20",
  pink: "focus-visible:border-pink-500 focus-visible:ring-pink-500/20",
  emerald: "focus-visible:border-emerald-500 focus-visible:ring-emerald-500/20",
};

export const controlSizeClasses: Record<ControlSize, string> = {
  sm: "min-h-9 px-2.5 text-xs",
  md: "min-h-10 px-3 text-sm",
  lg: "min-h-12 px-3.5 text-base",
};
