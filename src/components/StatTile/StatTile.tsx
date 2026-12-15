"use client";

import type { ReactElement, ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useLinkComponent } from "../../hooks/useLinkComponent";
import { InjectedLink } from "../Link/InjectedLink";
import { SkeletonBase } from "../Skeleton/SkeletonVariants";
import {
  statTileDeltaVariants,
  statTileIconVariants,
  statTileLabelVariants,
  statTileTrendVariants,
  statTileValueVariants,
  statTileVariants,
} from "./statTileVariants";

export type StatTileVariant = "highlight" | "neutral" | "profit" | "loss";
export type StatTileTrendDirection = "up" | "down" | "flat";
export type StatTileTrendSentiment = "positive" | "negative" | "neutral";

export interface StatTileTrend {
  direction: StatTileTrendDirection;
  /** Size of the change, for example "8%" or "+12". */
  value: ReactNode;
  /**
   * Whether the change is good. Defaults from the direction (up positive, down negative, flat
   * neutral); set it for metrics where up is bad, such as failures.
   */
  sentiment?: StatTileTrendSentiment;
  /**
   * Screen-reader text read before `value` instead of "increased", "decreased" or "unchanged",
   * for example a translation or "increased, better,".
   */
  srLabel?: string;
}

type StatTileAction =
  | {
      /** Renders the tile as a link through the `LinkProvider` component. */
      href: string;
      onClick?: never;
    }
  | {
      /** Renders the tile as a button. */
      onClick: () => void;
      href?: never;
    }
  | { href?: never; onClick?: never };

export type StatTileProps = StatTileAction & {
  label: ReactNode;
  value: ReactNode;
  variant?: StatTileVariant;
  /**
   * @deprecated Use `trend`. Text after the value, green when it starts with "+" and red
   * otherwise.
   */
  delta?: string;
  /** Change against a comparison period: arrow, value and screen-reader direction text. */
  trend?: StatTileTrend;
  /** What the trend compares against, for example "vs previous 30 days". */
  comparisonLabel?: ReactNode;
  /** Muted note at the bottom, such as a short definition of the number. */
  description?: ReactNode;
  /** Decorative icon beside the label (`aria-hidden`). */
  icon?: ReactNode;
  /** Small chart under the trend, for example a sparkline. */
  sparkline?: ReactNode;
  /**
   * Shows placeholders for the value and the trend (when `trend` or `comparisonLabel` is set);
   * the label stays visible.
   */
  loading?: boolean;
  /** Screen-reader text in place of the value while loading. */
  loadingLabel?: string;
};

const trendIcons: Record<StatTileTrendDirection, ReactElement> = {
  up: <ArrowUpRight aria-hidden="true" />,
  down: <ArrowDownRight aria-hidden="true" />,
  flat: <Minus aria-hidden="true" />,
};

const trendWords: Record<StatTileTrendDirection, string> = {
  up: "increased",
  down: "decreased",
  flat: "unchanged",
};

const defaultSentiments: Record<StatTileTrendDirection, StatTileTrendSentiment> = {
  up: "positive",
  down: "negative",
  flat: "neutral",
};

/**
 * A labelled number with an optional trend, comparison, description and sparkline slot. With
 * `href` the tile is a link, with `onClick` a button; otherwise it is static. The trend color
 * always comes with an arrow and screen-reader text, so it never carries meaning alone.
 */
export function StatTile({
  label,
  value,
  variant = "neutral",
  delta,
  trend,
  comparisonLabel,
  description,
  icon,
  sparkline,
  loading = false,
  loadingLabel = "Loading",
  href,
  onClick,
}: StatTileProps) {
  const linkComponent = useLinkComponent();
  const hasTrendRow = trend !== undefined || comparisonLabel !== undefined;

  const content = (
    <>
      <span className="mb-1 flex items-start justify-between gap-2">
        <span className={statTileLabelVariants({ variant })}>{label}</span>
        {icon ? (
          <span aria-hidden="true" className={statTileIconVariants({ variant })}>
            {icon}
          </span>
        ) : null}
      </span>
      <span className="flex items-baseline gap-2">
        {loading ? (
          <>
            <SkeletonBase as="span" className="h-8 w-24" />
            <span className="sr-only">{loadingLabel}</span>
          </>
        ) : (
          <span className={statTileValueVariants({ variant })}>{value}</span>
        )}
        {delta !== undefined && !loading ? (
          <span
            className={statTileDeltaVariants({
              sign: delta.startsWith("+") ? "positive" : "negative",
            })}
          >
            {delta}
          </span>
        ) : null}
      </span>
      {hasTrendRow ? (
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          {loading ? (
            <SkeletonBase as="span" className="h-4 w-20" />
          ) : (
            <>
              {trend !== undefined ? (
                <span
                  className={statTileTrendVariants({
                    sentiment: trend.sentiment ?? defaultSentiments[trend.direction],
                  })}
                >
                  {trendIcons[trend.direction]}
                  <span className="sr-only">{trend.srLabel ?? trendWords[trend.direction]} </span>
                  {trend.value}
                </span>
              ) : null}
              {comparisonLabel !== undefined ? (
                <span className="text-gray-500 dark:text-gray-400">{comparisonLabel}</span>
              ) : null}
            </>
          )}
        </span>
      ) : null}
      {sparkline ? <span className="mt-2 block">{sparkline}</span> : null}
      {description ? (
        <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{description}</span>
      ) : null}
    </>
  );

  const ariaBusy = loading ? true : undefined;

  if (href !== undefined) {
    return (
      <InjectedLink
        component={linkComponent}
        href={href}
        aria-busy={ariaBusy}
        className={statTileVariants({ variant, interactive: true })}
      >
        {content}
      </InjectedLink>
    );
  }

  if (onClick !== undefined) {
    return (
      <button
        type="button"
        aria-busy={ariaBusy}
        className={statTileVariants({ variant, interactive: true })}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <div aria-busy={ariaBusy} className={statTileVariants({ variant })}>
      {content}
    </div>
  );
}
