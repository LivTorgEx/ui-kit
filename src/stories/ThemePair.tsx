import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Text } from "../components/Text/Text";

/** The two panes side by side from `md` up (`columns`), or one above the other (`stacked`). */
const themePairVariants = cva("my-4 grid gap-3", {
  variants: {
    layout: {
      columns: "md:grid-cols-2",
      stacked: "grid-cols-1",
    },
  },
  defaultVariants: {
    layout: "columns",
  },
});

/**
 * One pane of the pair. The dark pane sets the kit's `.dark` class, so the `dark:` styles apply
 * inside it. The light pane follows the page: under a `.dark` ancestor it is dark as well.
 * Square corners by design (first release).
 */
const themePaneVariants = cva("flex min-w-0 flex-col gap-3 border p-4", {
  variants: {
    theme: {
      light: "border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950",
      dark: "dark border-gray-800 bg-gray-950",
    },
  },
});

export type ThemePairLayout = NonNullable<VariantProps<typeof themePairVariants>["layout"]>;

export interface ThemePairProps {
  /** The example, rendered once in each pane. */
  children: ReactNode;
  layout?: ThemePairLayout;
}

/** Docs and stories only: the same example in the light theme and in the dark theme. */
export function ThemePair({ children, layout = "columns" }: ThemePairProps) {
  return (
    <div className={themePairVariants({ layout })}>
      <div className={themePaneVariants({ theme: "light" })}>
        <Text as="span" variant="label" tone="muted">
          Light
        </Text>
        {children}
      </div>
      <div className={themePaneVariants({ theme: "dark" })}>
        <Text as="span" variant="label" tone="muted">
          Dark
        </Text>
        {children}
      </div>
    </div>
  );
}
