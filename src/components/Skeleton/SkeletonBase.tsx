import { cn } from "../../utils/cn";

export interface SkeletonBaseProps {
  className?: string;
  /** `span` fits inside phrasing content such as a button or link; give it a display class. */
  as?: "div" | "span";
}

export function SkeletonBase({ className, as: Element = "div" }: SkeletonBaseProps) {
  return <Element className={cn("animate-pulse rounded-lg bg-gray-800", className)} />;
}
