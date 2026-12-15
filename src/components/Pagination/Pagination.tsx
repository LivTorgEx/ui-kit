"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";
import { SelectField } from "../Field/SelectField";
import { Text } from "../Text/Text";

const paginationVariants = cva("flex items-center gap-1", {
  variants: {
    layout: {
      centered: "justify-center",
      split: "flex-wrap justify-between gap-x-4 gap-y-2",
    },
  },
  defaultVariants: {
    layout: "centered",
  },
});

/** Item counts behind the range label. */
export interface PaginationRange {
  totalItems: number;
  pageSize: number;
}

/** One-based, inclusive item range of the current page; all zero when there are no items. */
export interface PaginationRangeLabel {
  from: number;
  to: number;
  total: number;
}

export interface PaginationPageSizeControl {
  value: number;
  options: readonly number[];
  onChange: (size: number) => void;
  /** Visible label of the page-size select. */
  label?: string;
}

export interface PaginationProps extends HTMLAttributes<HTMLDivElement> {
  /** Zero-indexed current page */
  page: number;
  /** Total number of pages (>= 1) */
  totalPages: number;
  /** Called with the new zero-indexed page when the user clicks Previous/Next */
  onPageChange: (page: number) => void;
  /** Accessible label for the Previous button. */
  previousLabel?: string;
  /** Accessible label for the Next button. */
  nextLabel?: string;
  /** Shows the item range of the current page on the left, for example "26–50 of 312". */
  range?: PaginationRange;
  /**
   * Shows a page-size select next to the page buttons. Reset `page` to 0 when the size changes.
   */
  pageSizeControl?: PaginationPageSizeControl;
  /** Custom range label; the default reads "26–50 of 312" and "0 of 0" when empty. */
  formatRange?: (range: PaginationRangeLabel) => ReactNode;
}

const numberFormat = new Intl.NumberFormat("en-US");

function resolveRange(
  page: number,
  { totalItems, pageSize }: PaginationRange,
): PaginationRangeLabel {
  const total = Math.max(0, totalItems);
  if (total === 0 || pageSize <= 0) return { from: 0, to: 0, total };
  return {
    from: Math.min(page * pageSize + 1, total),
    to: Math.min((page + 1) * pageSize, total),
    total,
  };
}

function defaultFormatRange({ from, to, total }: PaginationRangeLabel): string {
  if (total === 0) return "0 of 0";
  return `${numberFormat.format(from)}–${numberFormat.format(to)} of ${numberFormat.format(total)}`;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  previousLabel = "Previous page",
  nextLabel = "Next page",
  range,
  pageSizeControl,
  formatRange = defaultFormatRange,
  className,
  ...rest
}: PaginationProps) {
  const pageSizeLabelId = useId();
  const safeTotal = Math.max(1, totalPages);
  const clamped = Math.min(Math.max(0, page), safeTotal - 1);
  const isFirst = clamped === 0;
  const isLast = clamped >= safeTotal - 1;
  const pageWindowSize = 3;
  const pageWindowStart = Math.max(1, Math.min(clamped - 1, safeTotal - pageWindowSize - 1));
  const pageWindowEnd = Math.min(safeTotal - 1, pageWindowStart + pageWindowSize);
  const pageNumbers =
    safeTotal <= pageWindowSize + 2
      ? Array.from({ length: safeTotal }, (_, index) => index)
      : [
          0,
          ...Array.from(
            { length: pageWindowEnd - pageWindowStart },
            (_, index) => pageWindowStart + index,
          ),
          safeTotal - 1,
        ];
  const hasLeadingGap = pageNumbers[1] > 1;
  const hasTrailingGap = pageNumbers[pageNumbers.length - 2] < safeTotal - 2;
  const split = range !== undefined || pageSizeControl !== undefined;

  const pageButtons = (
    <>
      <Button
        variant="icon-ghost"
        size="xs"
        onClick={() => onPageChange(0)}
        disabled={isFirst}
        aria-label="First page"
        title="First page"
      >
        <ChevronsLeft aria-hidden="true" size={15} />
      </Button>
      <Button
        variant="icon-ghost"
        size="xs"
        onClick={() => onPageChange(Math.max(0, clamped - 1))}
        disabled={isFirst}
        aria-label={previousLabel}
        title={previousLabel}
      >
        <ChevronLeft aria-hidden="true" size={15} />
      </Button>
      {pageNumbers.map((pageNumber, index) => (
        <span key={pageNumber} className="contents">
          {index === 1 && hasLeadingGap ? (
            <span aria-hidden="true" className="px-0.5 text-xs text-gray-500">
              …
            </span>
          ) : null}
          {index === pageNumbers.length - 1 && hasTrailingGap ? (
            <span aria-hidden="true" className="px-0.5 text-xs text-gray-500">
              …
            </span>
          ) : null}
          <Button
            variant={pageNumber === clamped ? "choice-selected" : "icon-ghost"}
            size="xs"
            onClick={() => onPageChange(pageNumber)}
            aria-label={`Page ${pageNumber + 1}`}
            aria-current={pageNumber === clamped ? "page" : undefined}
            className="h-7 min-w-7 px-1.5 tabular-nums"
          >
            {pageNumber + 1}
          </Button>
        </span>
      ))}
      <Button
        variant="icon-ghost"
        size="xs"
        onClick={() => onPageChange(Math.min(safeTotal - 1, clamped + 1))}
        disabled={isLast}
        aria-label={nextLabel}
        title={nextLabel}
      >
        <ChevronRight aria-hidden="true" size={15} />
      </Button>
      <Button
        variant="icon-ghost"
        size="xs"
        onClick={() => onPageChange(safeTotal - 1)}
        disabled={isLast}
        aria-label="Last page"
        title="Last page"
      >
        <ChevronsRight aria-hidden="true" size={15} />
      </Button>
    </>
  );

  return (
    <div
      {...rest}
      role="navigation"
      aria-label="Pagination"
      className={cn(paginationVariants({ layout: split ? "split" : "centered" }), className)}
    >
      {split ? (
        <>
          {range !== undefined ? (
            <Text
              as="p"
              variant="caption"
              tone="muted"
              aria-live="polite"
              aria-atomic="true"
              className="tabular-nums"
            >
              {formatRange(resolveRange(clamped, range))}
            </Text>
          ) : null}
          <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2">
            {pageSizeControl !== undefined ? (
              <div className="flex items-center gap-2">
                <Text as="span" id={pageSizeLabelId} variant="caption" tone="muted">
                  {pageSizeControl.label ?? "Rows per page"}
                </Text>
                <SelectField
                  fieldSize="xs"
                  aria-labelledby={pageSizeLabelId}
                  value={pageSizeControl.value}
                  onChange={(event) => pageSizeControl.onChange(Number(event.target.value))}
                  options={pageSizeControl.options.map((option) => ({
                    value: option,
                    label: numberFormat.format(option),
                  }))}
                />
              </div>
            ) : null}
            <div className="flex items-center gap-1">{pageButtons}</div>
          </div>
        </>
      ) : (
        pageButtons
      )}
    </div>
  );
}
