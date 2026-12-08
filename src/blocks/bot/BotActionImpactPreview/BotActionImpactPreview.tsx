import { DataRow } from "../../../components/DataRow/DataRow";
import { Divider } from "../../../components/Divider/Divider";
import {
  GridPreviewPanel,
  type GridPreviewRow,
} from "../../grid/GridPreviewPanel/GridPreviewPanel";
import { Text } from "../../../components/Text/Text";

/** Grid metrics of one direction before or after a bot action. */
export type BotActionImpactGridState = {
  lower_price: number;
  upper_price: number;
  grid_count: number;
  order_distance_min_percent: number;
  order_distance_max_percent: number;
  order_amount_min: number;
  order_amount_max: number;
};

export type BotActionImpactGridChange = {
  direction: string;
  current: BotActionImpactGridState | null;
  expected: BotActionImpactGridState;
};

export type BotActionImpactPositionChange = {
  direction: string;
  current_amount: number;
  expected_amount: number;
};

/** Expected (preview) or recorded (history) bot changes of an action. */
export type BotActionImpact = {
  market_price: number | null;
  grid_changes: BotActionImpactGridChange[];
  position_changes: BotActionImpactPositionChange[];
  other_changes: string[];
  estimate_note: string;
};

export type BotActionImpactPreviewProps = {
  preview: BotActionImpact;
  quoteCurrency: string;
  /** Formats a price for the bot's instrument. */
  formatPrice: (value: number) => string;
  /** Shows a "no Grid change" note when the bot has grids but none change. */
  hasActiveGrids: boolean;
};

function formatAmount(value: number) {
  return value.toLocaleString("en-US", { maximumSignificantDigits: 8 });
}

function formatAmountRange(minimum: number, maximum: number) {
  const min = formatAmount(minimum);
  const max = formatAmount(maximum);
  return minimum === maximum ? min : `${min}–${max}`;
}

function formatPercentageRange(minimum: number, maximum: number) {
  const format = (value: number) =>
    value.toLocaleString(undefined, { maximumSignificantDigits: 5 });
  return minimum === maximum ? `${format(minimum)}%` : `${format(minimum)}–${format(maximum)}%`;
}

function gridRows(
  change: BotActionImpactGridChange,
  quoteCurrency: string,
  formatPrice: (value: number) => string,
): GridPreviewRow[] {
  const { current, expected } = change;
  let currentRange = current
    ? `${formatPrice(current.lower_price)}–${formatPrice(current.upper_price)}`
    : "No active Grid";
  let expectedRange = `${formatPrice(expected.lower_price)}–${formatPrice(expected.upper_price)}`;

  if (!current || current.grid_count !== expected.grid_count) {
    if (current) currentRange += ` · ${current.grid_count} levels`;
    expectedRange += ` · ${expected.grid_count} levels`;
  }

  return [
    { label: "Price range", current: currentRange, after: expectedRange },
    {
      label: "Order distance",
      current: current
        ? formatPercentageRange(
            current.order_distance_min_percent,
            current.order_distance_max_percent,
          )
        : "—",
      after: formatPercentageRange(
        expected.order_distance_min_percent,
        expected.order_distance_max_percent,
      ),
    },
    {
      label: `Per order (${quoteCurrency})`,
      current: current
        ? formatAmountRange(current.order_amount_min, current.order_amount_max)
        : "—",
      after: formatAmountRange(expected.order_amount_min, expected.order_amount_max),
    },
  ];
}

/** Grid comparison panels, position impact, and other changes of a bot action. */
export function BotActionImpactPreview({
  preview,
  quoteCurrency,
  formatPrice,
  hasActiveGrids,
}: BotActionImpactPreviewProps) {
  return (
    <section>
      <Text variant="body-sm" tone="inverse" weight="semibold" className="mb-3">
        Expected changes
      </Text>
      {preview.grid_changes.length > 0 ? (
        <div className="space-y-4">
          {preview.grid_changes.map((change, gridIndex) => (
            <GridPreviewPanel
              key={`${change.direction}-${gridIndex}`}
              direction={change.direction.toLowerCase() === "long" ? "long" : "short"}
              mode="comparison"
              rows={gridRows(change, quoteCurrency, formatPrice)}
            />
          ))}
        </div>
      ) : hasActiveGrids ? (
        <Text variant="caption" tone="muted">
          No Grid change is predicted for order distance or per-order amount.
        </Text>
      ) : null}

      {preview.position_changes.length > 0 ? (
        <section>
          <Divider spacing="sm" />
          <Text variant="caption" tone="muted" weight="semibold">
            Common position impact
          </Text>
          <div className="mt-2 space-y-2">
            {preview.position_changes.map((change) => {
              const currentAmount = formatAmount(change.current_amount);
              const expectedAmount = formatAmount(change.expected_amount);

              return (
                <DataRow
                  key={change.direction}
                  label={`${change.direction.toUpperCase()} position (${quoteCurrency})`}
                  value={
                    currentAmount === expectedAmount
                      ? "No changes"
                      : `${currentAmount} → ${expectedAmount} ${quoteCurrency}`
                  }
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {preview.other_changes.length > 0 ? (
        <section>
          <Divider spacing="sm" />
          <Text variant="caption" tone="muted" weight="semibold">
            Other changes
          </Text>
          {preview.other_changes.map((change, index) => (
            <div key={`${index}-${change}`}>
              {index > 0 ? <Divider spacing="sm" /> : null}
              <Text variant="body-sm" tone="inverse">
                {change}
              </Text>
            </div>
          ))}
        </section>
      ) : null}

      <Text variant="caption" tone="muted" className="mt-3">
        {preview.estimate_note}
        {preview.market_price == null
          ? null
          : ` Market price for this preview: ${formatPrice(preview.market_price)}.`}
      </Text>
    </section>
  );
}
