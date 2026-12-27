import type { ComponentType, SVGProps } from "react";
import { cn } from "../../utils/cn";
import { iconVariants } from "./iconVariants";

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;
export type IconSize = "2xs" | "xs" | "sm" | "md" | "lg";
export type IconTone =
  | "current"
  | "default"
  | "dark"
  | "muted"
  | "subtle"
  | "inverse"
  | "positive"
  | "negative"
  | "loss"
  | "warning";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "color"> {
  icon: IconComponent;
  size?: IconSize;
  tone?: IconTone;
}

export function Icon({
  icon: IconComponent,
  size = "md",
  tone = "default",
  className,
  ...props
}: IconProps) {
  return (
    <IconComponent
      {...props}
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn(iconVariants({ size, tone }), className)}
    />
  );
}
