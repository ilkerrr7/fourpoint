import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "elevated";
  hover?: boolean;
}

export function Card({ variant = "surface", hover = false, className = "", children, ...props }: CardProps) {
  return (
    <div
      className={`overflow-hidden rounded-[var(--radius-card)] ${variant === "surface" ? "bg-surface" : "bg-elevated"} ${
        hover ? "transition-colors duration-200 ease-out" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
