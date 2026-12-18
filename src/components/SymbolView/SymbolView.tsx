import { cva, type VariantProps } from "class-variance-authority";

import { Avatar } from "../Avatar/Avatar";
import { Text } from "../Text/Text";
import { cn } from "../../utils/cn";

const symbolViewVariants = cva("flex min-w-0 items-center", {
  variants: {
    size: {
      sm: "gap-2.5",
      md: "gap-3",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const symbolViewAvatarVariants = cva("", {
  variants: {
    selected: {
      true: "relative overflow-hidden border border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-300/30 dark:bg-emerald-400/10 dark:text-emerald-200",
      false: "",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

export type SymbolViewSize = NonNullable<VariantProps<typeof symbolViewVariants>["size"]>;

export interface SymbolViewProps {
  /** Symbol key in the fixed `provider#symbol#inst_type` format. */
  symbolKey: string;
  selected?: boolean;
  size?: SymbolViewSize;
}

/** Market avatar with two lines: the name, then `provider · instrument type`. */
export function SymbolView({ symbolKey, selected = false, size = "md" }: SymbolViewProps) {
  const [provider, symbol = "", instrumentType] = symbolKey.split("#");
  const displayName = symbol.toUpperCase();
  const detail = [provider, instrumentType].filter(Boolean).join(" · ");

  return (
    <div className={cn(symbolViewVariants({ size }))}>
      <Avatar
        size={size === "sm" ? "sm" : "md"}
        shape="circle"
        variant="neutral"
        aria-hidden="true"
        className={cn(symbolViewAvatarVariants({ selected }))}
      >
        {selected ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 motion-safe:animate-ping rounded-full bg-emerald-400/10"
          />
        ) : null}
        <span className="relative">{displayName.slice(0, 3) || "MKT"}</span>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <Text
          as="span"
          variant={size === "sm" ? "body-sm" : "body"}
          tone={selected ? "positive" : "default"}
          weight="semibold"
          truncate
        >
          {displayName || "Unknown market"}
        </Text>
        {detail ? (
          <Text as="span" variant="caption" tone="muted" truncate>
            {detail}
          </Text>
        ) : null}
      </span>
    </div>
  );
}
