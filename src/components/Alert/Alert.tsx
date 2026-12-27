import type { ComponentType, ReactNode } from "react";
import { CheckCircleIcon } from "../../icons/CheckCircleIcon";
import { InfoCircleIcon } from "../../icons/InfoCircleIcon";
import { WarningTriangleIcon } from "../../icons/WarningTriangleIcon";
import { XCircleIcon } from "../../icons/XCircleIcon";

export type AlertVariant = "info" | "success" | "warning" | "error";

export type AlertRole = "alert" | "status";

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  /**
   * Live-region role. None by default. Use `"alert"` for an urgent message such as a sign-in
   * error, and `"status"` for a non-urgent update.
   */
  role?: AlertRole;
  children: ReactNode;
}

const variantConfig: Record<AlertVariant, { wrapperClass: string; StatusIcon: ComponentType }> = {
  info: {
    wrapperClass:
      "border-teal-200 dark:border-teal-500/20 bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-300",
    StatusIcon: InfoCircleIcon,
  },
  success: {
    wrapperClass:
      "border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    StatusIcon: CheckCircleIcon,
  },
  warning: {
    wrapperClass:
      "border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300",
    StatusIcon: WarningTriangleIcon,
  },
  error: {
    wrapperClass:
      "border-rose-200 dark:border-rose-500/20 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300",
    StatusIcon: XCircleIcon,
  },
};

/** Square corners by design (first release): no `rounded-*` on alerts. */
export function Alert({ variant = "info", title, role, children }: AlertProps) {
  const { wrapperClass, StatusIcon } = variantConfig[variant];
  return (
    <div role={role} className={`flex items-start gap-3 border p-4 text-sm ${wrapperClass}`}>
      <StatusIcon />
      <span>
        {title && <strong>{title}: </strong>}
        {children}
      </span>
    </div>
  );
}
