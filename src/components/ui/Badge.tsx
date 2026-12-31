import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

/** Üst etiket: logonun noktası ve cümle düzeninde kısa ad. */
export function Badge({ children, className = "", ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 text-15 font-medium text-accent ${className}`}
      {...props}
    >
      <span className="h-2.5 w-2.5 rounded-full bg-[var(--marka-gok)]" aria-hidden="true" />
      {children}
    </span>
  );
}
