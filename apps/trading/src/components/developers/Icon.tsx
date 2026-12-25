import type { ReactNode } from "react";

interface IconProps {
  /** Path data for a single-path icon; pass children for anything else. */
  d?: string;
  size?: number;
  /** Stroke width. */
  stroke?: string;
  /** Round the line joins as well as the caps. */
  join?: boolean;
  className?: string;
  children?: ReactNode;
}

/** A stroked 24x24 line icon drawn in the current text colour. */
export function Icon({ d, size = 16, stroke = "2", join, className, children }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin={join ? "round" : undefined}
      aria-hidden="true"
      style={{ fill: "none", stroke: "currentColor" }}
    >
      {d ? <path d={d} /> : children}
    </svg>
  );
}
