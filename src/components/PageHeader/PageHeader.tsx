import type { ReactNode } from "react";
import { Text } from "../Text/Text";

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Slot above the title, usually `Breadcrumbs`. */
  breadcrumbs?: ReactNode;
  /** Slot below the description, for example status badges. */
  meta?: ReactNode;
  /** Slot for page actions. Stacks below the title on small screens, right-aligned from `sm`. */
  actions?: ReactNode;
  /** Heading element for the title. Defaults to `h1`. */
  headingLevel?: 1 | 2;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  meta,
  actions,
  headingLevel = 1,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      {breadcrumbs}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Text
            as={headingLevel === 1 ? "h1" : "h2"}
            variant="heading"
            weight="semibold"
            className="break-words"
          >
            {title}
          </Text>
          {description ? (
            <Text variant="body-sm" tone="muted">
              {description}
            </Text>
          ) : null}
          {meta ? <div className="flex flex-wrap items-center gap-2 pt-1">{meta}</div> : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}
