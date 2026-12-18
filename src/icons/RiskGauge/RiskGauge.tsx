import {
  riskGaugeTrackVariants,
  riskGaugeValueVariants,
  riskGaugeVariants,
} from "./riskGaugeVariants";

export type RiskGaugeLevel = "low" | "medium" | "high" | "critical";
export type RiskGaugeSize = "sm" | "md";

export interface RiskGaugeProps {
  level: RiskGaugeLevel;
  /** Accessible name, for example "Margin ratio 1,786%, low risk". */
  label: string;
  /** `sm` matches caption text; `md` matches body text. */
  size?: RiskGaugeSize;
}

/** How far along the dial each level points. */
const levelFill: Record<RiskGaugeLevel, number> = {
  low: 0.25,
  medium: 0.5,
  high: 0.75,
  critical: 1,
};

/** Arc from the left end to the right end of the dial, centered at (10, 11). */
const DIAL_ARC = "M 2 11 A 8 8 0 0 1 18 11";

/**
 * Speedometer-style risk indicator: the arc fills and the needle turns toward the right as the
 * risk level rises. Place it before the value it rates; the label carries the meaning.
 */
export function RiskGauge({ level, label, size = "sm" }: RiskGaugeProps) {
  const fill = levelFill[level];
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 20 12"
      fill="none"
      strokeLinecap="round"
      className={riskGaugeVariants({ size })}
    >
      <path
        d={DIAL_ARC}
        stroke="currentColor"
        strokeWidth={2.5}
        className={riskGaugeTrackVariants()}
      />
      <g className={riskGaugeValueVariants({ level })}>
        <path
          d={DIAL_ARC}
          stroke="currentColor"
          strokeWidth={2.5}
          pathLength={1}
          strokeDasharray={`${fill} 1`}
        />
        <line
          x1={10}
          y1={11}
          x2={4.5}
          y2={11}
          stroke="currentColor"
          strokeWidth={1.5}
          transform={`rotate(${fill * 180} 10 11)`}
        />
        <circle cx={10} cy={11} r={1.25} fill="currentColor" />
      </g>
    </svg>
  );
}
