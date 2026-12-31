import { tradingDroneIconPartVariants, tradingDroneIconVariants } from "./tradingDroneIconVariants";

export interface TradingDroneIconProps {
  size: "rail" | "phone";
}

/**
 * The trading drone as a static picture (no WebGL): a dark glass sphere with candle-bar eyes and
 * a price-line mouth, its equator ring and two motor pods. The home button shows it whenever the
 * drawn drone is not resting there. Decorative: the button carries the name.
 */
export function TradingDroneIcon({ size }: TradingDroneIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={tradingDroneIconVariants({ size })}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        className={tradingDroneIconPartVariants({ part: "pod" })}
        x="3"
        y="33.5"
        width="9"
        height="5"
        strokeWidth="1.5"
      />
      <rect
        className={tradingDroneIconPartVariants({ part: "pod" })}
        x="52"
        y="33.5"
        width="9"
        height="5"
        strokeWidth="1.5"
      />
      <circle
        className={tradingDroneIconPartVariants({ part: "shell" })}
        cx="32"
        cy="30"
        r="20"
        strokeWidth="1.5"
      />
      <ellipse
        className={tradingDroneIconPartVariants({ part: "ring" })}
        cx="32"
        cy="36"
        rx="24"
        ry="3.5"
        strokeWidth="1.5"
      />
      <path
        className={tradingDroneIconPartVariants({ part: "wick" })}
        d="M25 14v13M39 13v14"
        strokeWidth="1.2"
      />
      <rect
        className={tradingDroneIconPartVariants({ part: "eye" })}
        x="23"
        y="17"
        width="4"
        height="8"
      />
      <rect
        className={tradingDroneIconPartVariants({ part: "eye" })}
        x="37"
        y="16"
        width="4"
        height="9"
      />
      <path
        className={tradingDroneIconPartVariants({ part: "mouth" })}
        d="M24 30.5l3.5-2 3 1.5 3.5-3 3.5 2 2.5-1"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
