import type {
  ComponentPropsWithoutRef,
  FocusEventHandler,
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
} from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const notificationItemVariants = cva(
  "border-b border-y-gray-800 border-r-gray-800 border-l-4 px-4 py-3 transition-colors",
  {
    variants: {
      interactive: {
        true: "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-400",
        false: "",
      },
      isRead: {
        true: "opacity-65",
        false: "bg-gray-900/50",
      },
      severity: {
        critical: "border-l-rose-500",
        warning: "border-l-amber-400",
        info: "border-l-sky-400",
        success: "border-l-teal-400",
      },
    },
    compoundVariants: [
      { interactive: true, isRead: false, className: "cursor-pointer hover:bg-gray-800/70" },
      { interactive: true, isRead: true, className: "cursor-default" },
    ],
    defaultVariants: {
      interactive: false,
      isRead: false,
      severity: "info",
    },
  },
);

export type NotificationSeverity = NonNullable<
  VariantProps<typeof notificationItemVariants>["severity"]
>;

export interface NotificationItemProps extends Omit<
  ComponentPropsWithoutRef<"article">,
  "children" | "onClick" | "onFocus" | "onKeyDown" | "onMouseEnter"
> {
  isRead: boolean;
  severity: NotificationSeverity;
  onMarkRead?: () => void;
  onClick?: MouseEventHandler<HTMLElement>;
  onFocus?: FocusEventHandler<HTMLElement>;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  onMouseEnter?: MouseEventHandler<HTMLElement>;
  children: ReactNode;
}

export function NotificationItem({
  isRead,
  severity,
  onMarkRead,
  onClick,
  onFocus,
  onKeyDown,
  onMouseEnter,
  className,
  children,
  ...props
}: NotificationItemProps) {
  const interactive = Boolean(onMarkRead);
  const markRead = () => {
    if (!isRead) onMarkRead?.();
  };

  const handleMouseEnter: MouseEventHandler<HTMLElement> = (event) => {
    onMouseEnter?.(event);
    if (!event.defaultPrevented) markRead();
  };
  const handleFocus: FocusEventHandler<HTMLElement> = (event) => {
    onFocus?.(event);
    if (!event.defaultPrevented) markRead();
  };
  const handleClick: MouseEventHandler<HTMLElement> = (event) => {
    onClick?.(event);
    if (!event.defaultPrevented) markRead();
  };
  const handleKeyDown: KeyboardEventHandler<HTMLElement> = (event) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      markRead();
    }
  };

  return (
    <article
      {...props}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-disabled={interactive && isRead ? true : undefined}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(notificationItemVariants({ interactive, isRead, severity }), className)}
    >
      {children}
    </article>
  );
}
