# @livtorgex/ui-kit

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Storybook](https://img.shields.io/badge/Storybook-FF4785?logo=storybook&logoColor=white)](https://ui.livtorgex.com)
[![Made by LivTorgEx](https://img.shields.io/badge/made%20by-livtorgex.com-0d9488)](https://livtorgex.com)

The official design system and React component library for the
[**LivTorgEx**](https://livtorgex.com) trading platform — built with
**React 19**, **TypeScript**, and **Tailwind CSS v4**.

> Source ships unbuilt. Consumers transpile via Next.js `transpilePackages`,
> Vite, or any modern bundler. No build step is required at install time.

---

## Components

| Component                                  | Description                                                                                                      |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `Button`                                   | Primary, secondary, ghost variants                                                                               |
| `Badge`                                    | Status/label pills with an optional decorative icon                                                              |
| `Card`                                     | Surface container with header / body / footer                                                                    |
| `Input`                                    | Text input with label, hint, error states                                                                        |
| `Select`                                   | Dropdown select                                                                                                  |
| `Autocomplete` / `AutocompleteMultiselect` | Searchable single / multiple choice; async mode loads options per query (`loadOptions`, debounced and abortable) |
| `SymbolPicker`                             | Market picker: provider pane with counts, search, type tabs, favorites and a sortable virtualized table          |
| `CredentialPicker`                         | Account picker in the `SymbolPicker` design: provider pane, search, Live / Demo tabs and a sortable table        |
| `DropdownMenu`                             | Compact selectable menu with optional descriptions                                                               |
| `Tabs`                                     | Tab bar with optional dropdown tab                                                                               |
| `NavTabs` / `NavTab`                       | Link tabs (one URL per tab) with counts and an overflow menu; current tab by path or `currentId`                 |
| `Alert`                                    | Info, success, warning, danger banners                                                                           |
| `StatTile`                                 | KPI / metric tile with trend, comparison, link and loading states                                                |
| `DataRow`                                  | Label / value row for detail views                                                                               |
| `Skeleton`                                 | Loading placeholder                                                                                              |
| `Spinner`                                  | Inline loading spinner                                                                                           |
| `Table`                                    | Data table; `TableRow href` with `TableRowLink` makes a row a real link                                          |
| `ProgressBar`                              | Progress bar, or a meter (`semantics="meter"`) with label and value text                                         |
| `ConfirmDialog` / `useConfirmation`        | Confirmation `alertdialog` with type-to-confirm, reason field, async confirm and error                           |
| `Toast` / `useToast`                       | Polite toasts; `update(id, options)` replaces a pending toast's content                                          |
| `FilterChip` / `FilterChipList`            | Removable chips for active filters, with "clear all"                                                             |
| `BusyRegion`                               | Dims content and sets `aria-busy` while it refetches                                                             |
| `Timeline` / `TimelineItem`                | Events in order as an ordered list; items take a deep-link `id` and end-aligned `actions`                        |
| `DateRangeField`                           | Date range with presets and a custom range                                                                       |
| `CollapsibleSection`                       | Titled section that opens and closes; deep-linkable by `id`                                                      |
| `CommandDialog`                            | Command menu (`Command*` on cmdk) in a modal `Dialog`; always dark                                               |
| `Kbd`                                      | Keyboard key for shortcut hints                                                                                  |
| `useHotkey`                                | Hook: one keyboard shortcut on the document, skipped in text fields by default                                   |
| `SelectionBar`                             | Sticky bulk-action bar with the selected count in a live region; `stickyOffset` for the `AppShell` top bar       |
| `ResultList`                               | Per-item outcomes of a bulk action, with "Retry failed"                                                          |
| `TextareaField`                            | Multi-line field; `autoResize` grows it from `minRows` to `maxRows` lines                                        |
| `FileInput`                                | Button that opens the native file picker and reports the picked files                                            |
| `FileDropzone`                             | Region (up to a whole page) that takes dropped and pasted files, with an overlay while dragging                  |
| `FileDropHint`                             | Slim dashed bar that says how to drop or paste files, with an inline "choose files" picker button                |
| `AttachmentTile`                           | File card: fixed-ratio preview, upload progress, status message, remove button and actions                       |
| `Lightbox`                                 | Full-screen image and video viewer with Prev/Next, arrow keys and Fit / Actual size                              |
| `MediaFrame`                               | Neutral frame around a native video or audio player; a fallback replaces it on error                             |
| `Marquee`                                  | Running line (ticker): loops right to left at `speed` px/s, pauses on hover/focus, static with reduced motion    |
| `TimeframePicker`                          | Chart header timeframes: favorites inline, a grouped menu of all with a check and favorite stars                 |
| `Toolbar` / `ToolbarGroup`                 | `role="toolbar"` row or column, one Tab stop with roving arrow-key focus; `inline` or `floating`, `density`      |
| `ToolbarSeparator`                         | Hairline between toolbar items or groups, across the toolbar's orientation                                       |
| `FloatingPanel`                            | Non-modal panel over the page: drag to move, dock left, right or bottom, resize, minimize; layout can be stored  |
| `ChatThread`                               | Chat message list that stays at the latest message; scrolled up, "Jump to latest" with the new-message count     |
| `ChatMessage`                              | User, assistant, system and tool messages: avatar, author, time, streaming, error with Retry and actions         |
| `ChatComposer`                             | Chat input: growing field, Enter sends (IME-safe), Shift+Enter adds a line, Send / Stop, slots, length hint      |
| `ActionConfirmCard`                        | An assistant action awaiting the user: details, expiry countdown, Confirm / Reject and the final status          |
| `InlineConfirm`                            | Confirm an action in place of its row (Cancel / Confirm, loading, error) instead of a dialog that dims the page  |
| `MascotColumn`                             | Assistant's floating column by the mascot: composer, confirm, status, answer, notices; avoids Spotlight          |
| `MascotSurface`                            | One square surface of the column: tone stripe, header, footer, a body clamped to 3 or 8 lines that streams       |
| `MascotStatus`                             | The assistant's run status: state icon, label, step count, Stop, actions and the last tool lines                 |
| `useVisualViewportBounds`                  | Hook: the layout-viewport pixels the visual viewport hides above and below (a soft keyboard)                     |

## Blocks

Complete domain blocks built from the components above, under `src/blocks/<domain>/`.

| Block                    | Domain | Description                                                         |
| ------------------------ | ------ | ------------------------------------------------------------------- |
| `GridPreviewPanel`       | grid   | Long/short grid metrics with current vs. after (or estimate) values |
| `BotActionImpactPreview` | bot    | Expected grid, position, and other changes of a bot action          |
| `BotActionReviewDialog`  | bot    | Two-step bot action dialog: inputs, then review with market header  |

## Charts

Data charts are a separate entry point, `@livtorgex/ui-kit/charts`, built on
[recharts](https://recharts.github.io) (a peer dependency: install `recharts@3.11.3` in an app
that uses the charts). The root entry `@livtorgex/ui-kit` never imports it, and recharts imports
are allowed only under `src/charts`.

| Component  | Description                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `PnlChart` | The PnL chart: change buckets summed into a zero-split PnL area plus toggleable series; `sparkline` variant |
| `BarChart` | Ranked horizontal rows (label, detail badge, optional selection) or vertical columns; `signed` or `accent`  |

```tsx
import { PnlChart } from "@livtorgex/ui-kit/charts";

<PnlChart rows={rows} height={280} periodSelector initialPeriod="7d" />;
```

`rows` are `PnlChartBucket`s: the platform's PnL chart rows (`time` in Unix ms, `pnl`, `min_pnl` /
`max_pnl`, `fee`, `funding_fee`, `volume`, `long_pnl`, `short_pnl` as changes per bucket), so API
rows pass unchanged. Colours come from the `--ltx-chart-*` tokens of `style.css`, with the dark
values as fallbacks. The PnL line is profit above the dashed zero line and loss below it.

Browse the live Storybook → **<https://ui.livtorgex.com>**

---

## Installation

This package is distributed directly from GitHub (the repository is public).
No registry login required.

```bash
pnpm add github:LivTorgEx/ui-kit#main
# or pin to a tag once releases exist:
# pnpm add github:LivTorgEx/ui-kit#v0.1.0
```

`react`, `react-dom`, and `tailwindcss` are peer dependencies — install them in
your app if you haven't already. `recharts` is a peer dependency as well; only the
`@livtorgex/ui-kit/charts` entry uses it.

### Bundler / framework setup

#### Next.js (App Router)

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@livtorgex/ui-kit"],
};

export default nextConfig;
```

#### Vite

Vite handles TS/TSX in dependencies by default — no extra config needed.

### Tailwind v4

Import the kit's stylesheet once in your global CSS entrypoint:

```css
@import "tailwindcss";
@import "@livtorgex/ui-kit/style.css";
```

---

## Usage

```tsx
import { Button, Card, StatTile } from "@livtorgex/ui-kit";

export default function Dashboard() {
  return (
    <Card>
      <StatTile label="24h Volume" value="$1.2M" delta="+8.4%" />
      <Button variant="primary" size="lg">
        Start trading
      </Button>
    </Card>
  );
}
```

---

## Development

```bash
pnpm install
pnpm storybook       # http://localhost:6006
pnpm typecheck
pnpm lint
pnpm build           # emits .d.ts to dist/ (sources still ship from src/)
pnpm build-storybook # static Storybook to storybook-static/
```

The repo also ships a `Dockerfile` + `nginx.conf` that serves the built
Storybook — used to deploy <https://ui.livtorgex.com>.

---

## Contributing

We welcome issues and pull requests. Please read
[CONTRIBUTING.md](./CONTRIBUTING.md) before opening a PR, and abide by our
[Code of Conduct](./CODE_OF_CONDUCT.md).

For security disclosures, see [SECURITY.md](./SECURITY.md).

---

## License

[Apache-2.0](./LICENSE) © [LivTorgEx](https://livtorgex.com)

Anyone may use, change and distribute the kit, also in commercial products. If you distribute it or a work based on it, keep the [NOTICE](./NOTICE) file and show its attribution to LivTorgEx where your product lists its third-party notices.
