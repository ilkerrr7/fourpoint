import React from "react";
import { Badge } from "./Badge";

export interface SectionHeadingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Yalnızca sayfa başlığında (h1) gösterilir; bölümlerde başlık tek başına yeter. */
  badge?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** "h1" on a page's title block (every page has exactly one), "h2" for sections. */
  as?: "h1" | "h2";
  headingId?: string;
}

export function SectionHeading({
  badge,
  title,
  description,
  align = "center",
  as: Heading = "h2",
  headingId,
  className = "",
  ...props
}: SectionHeadingProps) {
  const orta = align === "center";
  return (
    <div
      className={`flex flex-col space-y-5 ${orta ? "items-center text-center" : "items-start text-left"} ${className}`}
      {...props}
    >
      {badge && Heading === "h1" && <Badge>{badge}</Badge>}
      <Heading id={headingId} className="max-w-[18em] text-fg">
        {title}
      </Heading>
      {description && <p className="max-w-2xl text-18 leading-relaxed text-fg-muted">{description}</p>}
    </div>
  );
}
