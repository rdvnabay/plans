import React from "react";
import { cn } from "./cn";

export interface FieldProps {
  label: React.ReactNode;
  htmlFor?: string;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, description, error, required, className, children }: FieldProps) {
  return <div className={cn("space-y-1.5", className)}>
    <label htmlFor={htmlFor} className="block text-xs font-medium text-zinc-300">
      {label}{required && <span aria-hidden="true" className="ml-1 text-rose-400">*</span>}
    </label>
    {children}
    {error && <p role="alert" className="text-[11px] text-rose-300">{error}</p>}
    {description && !error && <p className="text-[11px] leading-relaxed text-zinc-500">{description}</p>}
  </div>;
}
