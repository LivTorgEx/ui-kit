import type { ReactNode } from "react";
import {
  descriptionDetailsVariants,
  descriptionListGroupVariants,
  descriptionListVariants,
  descriptionTermVariants,
} from "./descriptionListVariants";

export type DescriptionListLayout = "inline" | "stacked";
export type DescriptionListColumns = 1 | 2 | 3 | 4;
export type DescriptionListDensity = "default" | "compact";

export interface DescriptionListItem {
  id: string;
  term: ReactNode;
  description: ReactNode;
  /** Muted note under the description. */
  hint?: ReactNode;
  /** Columns the item spans; `2` applies only once a list with two or more columns has two. */
  span?: 1 | 2 | "full";
}

export interface DescriptionListProps {
  items: readonly DescriptionListItem[];
  /** `stacked`: term above the description; `inline`: term beside the description. */
  layout?: DescriptionListLayout;
  /**
   * Most columns. They follow the width of the list, not the viewport: one column in a narrow
   * list, two from 24rem (inline: 42rem), three or four in wider lists.
   */
  columns?: DescriptionListColumns;
  density?: DescriptionListDensity;
}

/** Key/value details as a `<dl>` grid, without card borders. */
export function DescriptionList({
  items,
  layout = "stacked",
  columns = 1,
  density = "default",
}: DescriptionListProps) {
  return (
    <div className="@container w-full min-w-0">
      <dl className={descriptionListVariants({ columns, layout, density })}>
        {items.map((item) => (
          <div
            key={item.id}
            className={descriptionListGroupVariants({ layout, span: item.span ?? 1, columns })}
          >
            <dt className={descriptionTermVariants({ density })}>{item.term}</dt>
            <dd className={descriptionDetailsVariants({ density })}>
              {item.description}
              {item.hint ? (
                <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                  {item.hint}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
