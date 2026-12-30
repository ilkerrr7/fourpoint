import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
}

/** Üst etiket: logonun noktası ve cümle düzeninde kısa bir ad. */
export function Badge({ children, className = "", ...props }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-15 font-medium text-accent ${className}`} {...props}>
      <span className="size-2.5 rounded-full bg-gok" aria-hidden="true" />
      {children}
    </span>
  );
}
