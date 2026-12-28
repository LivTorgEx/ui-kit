# Changelog

All notable changes to `@livtorgex/ui-kit` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html)
once tagged releases begin.

## [Unreleased]

### Added

- Initial public release of the LivTorgEx design system.
- Components: `Button`, `Badge`, `Card`, `Input`, `Select`, `Alert`,
  `StatTile`, `DataRow`, `Skeleton`, `Spinner`.
- Tailwind v4 token stylesheet (`@livtorgex/ui-kit/style.css`).
- Storybook with light/dark theme toggle.
- `LinkProvider` / `useLinkComponent`: inject the app's router link into kit links; without a
  provider they render a plain `<a>`.
- `TextLink`: inline text link (`accent` or `muted`) through the `LinkProvider` component, or a
  new tab with `external`.
- `ButtonLink`: a link styled like `Button`, through the `LinkProvider` component, or a new tab
  with `external`.
- `Tooltip`: supplementary text on hover (after `delayMs`) and keyboard focus, with
  `role="tooltip"` and `aria-describedby` on the trigger while it is open.
- `AppShell`: application layout with a sticky sidebar from `lg` (a left `Drawer` below), a
  sticky top bar and a skip link to `<main>`.
- `SidebarNav`: sidebar links in sections with icons and badges; the longest matching `href`
  (`exact` or `prefix`) gets `aria-current="page"`.
- `PageHeader`: page title with `description`, `breadcrumbs`, `meta` and `actions` slots.
- `Breadcrumbs`: breadcrumb trail through the `LinkProvider` component; the last item is the
  current page.
- `ActionMenu`: button-triggered menu of row or page actions (action, link, separator and label
  items, `danger` tone, custom trigger) with arrow-key navigation and typeahead.
- `CopyButton`: copies a value with the Clipboard API and announces the result; icon-only or
  `showValue` with `end` or `middle` truncation.
- `CodeBlock`: monospace code with a wrap toggle, a copy button, `actions` and a `maxLines`
  collapsed view; the code region is keyboard-scrollable.
- `JsonView`: pretty-printed JSON (`JsonValue`) in a `CodeBlock`.
- `StatusDot`: colored dot with a status label; `pulse` for live states and `hideLabel`.
- `SymbolView` takes `symbolKey` (`provider#symbol#inst_type`) instead of `name` and
  `instrumentType`, and shows two lines: the symbol, then `provider · instrument type`, without
  border, background, "Market" label or instrument badge.
- `BotActionReviewDialog` takes `symbolKey` instead of `marketName` and `instrumentType`.
- `RiskGauge`: speedometer-style risk indicator (`low`, `medium`, `high`, `critical`) with an
  accessible label, placed before the value it rates.
- `DescriptionList`: key/value details as a `<dl>` grid (`stacked` or `inline`, one to four
  columns, `compact`).
- `RelativeTime`: relative time in a `<time>` element with the absolute time in its `title`;
  `live` follows a shared 30 s clock.
- `ToastProvider` / `useToast`: toasts with an optional action; the countdown pauses on hover and
  focus, errors are announced assertively, and toasts beyond `maxVisible` wait in order.
- `TableEmptyRow` / `TableLoadingRows`: an empty-state body row, and skeleton rows with a
  `role="status"` label for a table's first load.
- `NavTabs` / `NavTab`: link tabs with counts, an overflow menu, and an optional `currentId`
  that overrides the match on `currentPath` (for tabs that differ only in their query).
- `FilterChip` / `FilterChipList`: removable active-filter chips with "clear all".
- `BusyRegion`: dims content and sets `aria-busy` while it refetches.
- `Timeline` / `TimelineItem`: events in order as an ordered list.
- `DateRangeField`: date range with built-in and custom presets and a custom range.
- `CollapsibleSection`: titled disclosure section, deep-linkable by `id`.
- `CommandDialog`: command menu (`Command*` on cmdk) in the modal `Dialog`; focus starts in the
  search field and returns on close; `shouldFilter` for server-matched results. It always renders
  dark, like `Dialog`, in both themes.
- `Kbd`: keyboard key for shortcut hints.
- `useHotkey(combo, handler, { enabled, allowInInputs })`: one keyboard shortcut on the document
  ("mod+k", "?", "j"); skipped in text fields unless `allowInInputs`.
- `SelectionBar`: sticky bulk-action bar with the selected count in a live region, "Select all N
  matching", a notice for skipped rows and "Clear selection" (Esc never clears);
  `stickyOffset="app-shell"` sticks it below the `AppShell` top bar.
- `ResultList`: per-item outcomes (`done`, `unchanged`, `skipped`, `failed`) with a summary and
  "Retry failed".
- `FileInput`: a `Button` that opens the native file picker (`accept`, `multiple`, `onFiles`).
- `FileDropzone`: a region (it can wrap a whole page) that takes dropped files, and pasted files
  with `acceptPaste`; an `aria-hidden` overlay shows `overlayLabel` while files are dragged over
  it. Dropped files never open in the browser, also while `disabled`.
- `FileDropHint`: a slim dashed bar that shows a `FileDropzone` area: `hint` (how to drop or paste
  files) and an inline `FileInput` (`chooseLabel`) that opens the picker.
- `Button`: `link` variant, inline accent text that underlines on hover.
- `AttachmentTile`: a file card with a fixed-ratio preview area (image or type icon), `badge`,
  upload `progress`, `ready` / `uploading` / `finishing` / `error` / `removed` states, a status
  `message` (an `error` without one reads "Failed" to screen readers), a remove button,
  `actions`, and `children` shown by `expanded`.
- `Lightbox`: a full-screen viewer on `Dialog` with Prev and Next, Left/Right and Home/End outside
  media players and sliders, a Fit / Actual size toggle for zoomable items, a counter in the
  title, a live announcement after each move, and `total` for paged items.
- `MediaFrame`: the neutral frame around a native `<video>` or `<audio>` player (name the player
  with `aria-label` or `aria-labelledby`); `fallback` replaces the player on error.
- `SymbolPicker`: exchange-style market picker. A two-line trigger (market label, then
  "provider · type"; "All markets" / "N markets" for `multiple`) opens a wide popover: a provider
  pane ("All" and every provider with its market count for the current search and type; a
  keyboard radio group, a scrolling row below `sm`; `providerLocked` shows only the locked
  provider), a search field that applies to the selected type tab and provider (picking a tab
  keeps the search), type `Tabs` ("★ Favorites" with favorites then recents, "All", one per
  type), and a sortable market table (asc → desc → unsorted, `aria-sort`) with optional caller
  `columns` filled from `option.cells`. "All" and "★ Favorites" group the markets by type under
  "<type> (<count>)" headings in the type tab order (Favorites then adds a "Recent" section); a
  type tab lists its markets flat. A search ranks the rows in each group: the label (or its
  first word) equal to the first search term, then labels whose first word starts with it, then
  labels with another word starting with it, then other matches; a column sort orders the rows
  instead; headings are not selectable. While scrolling, the heading of the group at the top
  stays pinned there (opaque, `aria-hidden`; the heading rows stay in the list) until the next
  heading pushes it out, and keyboard navigation scrolls rows in below it. The "All markets" and
  "None" rows show no column cells. The list is virtualized (every match is reachable) with
  arrow keys, Home, End and Enter from the search field. Single choice with `clearable`
  ("None"), or `multiple` with `emptyMeansAll`; `label`, `hint` and `error` with
  `aria-describedby`, `onOpenChange`, and `variant` (`text` for headers and toolbars, `field` for
  forms and filters). Values are opaque and labels
  show as given; a saved value missing from `options` shows as is.
- `CredentialPicker`: account (credential) picker with the `SymbolPicker` design, built on the
  same internal picker parts. A two-line trigger (a "Demo account" flask marker for `demo`
  accounts and the name, then "provider · detail" plus `triggerColumns`: plain values join the
  muted details, labeled ones follow as "· <label> <value>" in the cell's tone; `triggerCells`
  replace the shown cells on the trigger only) opens a popover with the provider pane (counts),
  a "Search accounts" field, "All | Live | Demo" mode tabs (only the modes present, hidden for
  one mode) and a sortable, virtualized "Account" table with caller `columns` (a missing cell
  shows a muted "—" and sorts last). With the provider pane on "All" (several providers) the
  accounts group by provider under "<provider> (<count>)" headings in the pane order, with the
  same pinned group heading as `SymbolPicker`; one provider lists its accounts flat. A search
  ranks the accounts in each group. Single choice closes on select; `multiple` stays open, with
  an "All credentials" row first, above the groups (not while searching, with `allCells`) where
  `[]` means all; the trigger reads "All credentials" / "N credentials" with "<n> accounts". A
  value missing from `options` reads "Unavailable account", and without options the trigger is
  static ("No available credentials"). `label`, `hint` and `error` with `aria-describedby`, `disabled` (display only),
  `block`, `variant` (`text` / `field`), `popoverSize` and `onOpenChange`. Values are opaque and
  labels show as given.
- `CredentialPicker` `triggerLayout` (`CredentialPickerTriggerLayout`): `inline` (the default)
  keeps the `triggerColumns` cells on line 2; `side` shows them in a right-aligned value column
  after the name and "provider · detail", one value per line in column order (for example the
  equity on line 1 and the uPnL on line 2), without labels and in the cells' tones like the list
  rows (a missing cell shows a muted "—"). The values never truncate; the name and details do,
  and the trigger stays 36px.
- `CredentialPicker` `triggerDetailsFirst` (opt-in, `inline` layout): line 2's details
  ("provider · detail" and the plain trigger cells) read first and are cut only at their end;
  the labeled trigger cells after them take the room left, keep their tones, and are cut at their
  end or left out when the line is full. Without it the labeled cells never truncate and the
  details give way, as before. `PickerLines` `detailsFirst` does the same for its `detailCells`.
  Story `DetailsFirstTriggerValues`.
- `Marquee`: horizontal running line (ticker) with `role="marquee"` and `ariaLabel`. The content
  moves right to left at `speed` px/s (default 40) and loops without a seam; the repeat copy is
  `aria-hidden` and `inert`. One Web Animation runs for the life of the line; a content width
  change re-anchors it before the next paint so the strip keeps its pixel offset and its px/s
  speed, so live values and reordered items never restart or jump it. Content narrower than the
  line still loops. `gap` (`sm` / `md` / `lg`) spaces the items and the seam; `pauseOnHover`
  (default `true`) pauses it while hovered or while keyboard focus is inside (the line is
  focusable; a mouse click does not pause it). With reduced motion the content stands still and
  scrolls sideways without a visible scrollbar. The height follows the content.
- `TimeframePicker`: timeframe control for chart headers and toolbars. The favorite timeframes
  (`favorites`, every option without it) show as inline `ghost` text buttons in `options` order
  in a `role="group"` (`ariaLabel`), the current one in the accent color with `aria-pressed`; the
  current timeframe shows inline also when it is not a favorite. A chevron button ("All
  timeframes") opens every timeframe under its `group` heading (groups in first-appearance order,
  rows by `menuLabel`) with a check on the current one; picking a row picks the timeframe, closes
  the menu and returns focus to the trigger. With `onFavoritesChange` each row has a star toggle
  (`aria-pressed`, "Add … to favorites" / "Remove … from favorites") that neither picks the
  timeframe nor closes the menu. Menu keys: focus starts on the current row, ArrowUp/ArrowDown
  (wrapping), Home/End, ArrowLeft/ArrowRight between a row and its star, Esc closes. `size`
  (`xs` / `sm` / `md`, default `sm` like other toolbar buttons) and `disabled`. Values are opaque
  and labels show as given.
- `GroupButton` `wrap`: the options fill the width and wrap onto more rows when they do not fit,
  with dividers between the rows as well as between the options (default `false`).
- `Button` `pressed`: makes the button a toggle button (an armed tool, an active mode, a shown
  layer). It sets `aria-pressed`; while `true`, `ghost` and `icon-ghost` get the emerald selection
  tint with an inset ring, and `secondary` and `icon` get the tint with an emerald border (other
  variants get only the attribute). Unset, the button is a plain button.
- `Toolbar` / `ToolbarGroup` / `ToolbarSeparator`: a row or column of controls with
  `role="toolbar"` (`ariaLabel`), `orientation` (`horizontal` / `vertical`), `appearance`
  (`inline`: a strip with a hairline on its content side; `floating`: a raised bar over content),
  `density` (`default` / `compact`) and `wrap`. The toolbar is one Tab stop with roving focus:
  arrow keys along the orientation move between the items (wrapping), Home/End jump to the ends,
  Tab and Shift+Tab leave, and Tab back in returns to the item that had focus last. Items are any
  enabled kit controls without a wrapper; text fields, selects and sliders keep their arrow keys,
  a `GroupButton` counts once and keeps its own, and a handler that calls `preventDefault` keeps
  its key. `ToolbarGroup` (`role="group"`) and `ToolbarSeparator` follow the toolbar's
  orientation and density.
- Chart-type icons `HollowCandlesIcon`, `OhlcBarsIcon` and `HeikinAshiIcon` in `src/icons`
  (lucide's 24 grid and 2px stroke, so they sit with lucide's `ChartCandlestick`, `ChartLine` and
  `ChartArea`); decorative unless they get an `aria-label`, and usable as an `Icon` `icon`.
- Chart tier `@livtorgex/ui-kit/charts` (`src/charts`, recharts 3 as a peer dependency; the root
  entry never imports it, and an ESLint rule keeps recharts imports inside `src/charts`):
  - `PnlChart`: the one PnL chart. `rows` are `PnlChartBucket`s, the platform's PnL chart rows as
    changes per bucket (`time` ms, `pnl`, `min_pnl` / `max_pnl`, `fee`, `funding_fee`, `volume`,
    `long_pnl`, `short_pnl`); the chart sums them into the cumulative PnL line and area, both
    split at zero (profit above, loss below) over a dashed zero line, and the Max / Min PnL, Fee,
    Funding fee, Volume (own axis), Volume Accum and Long / Short PnL lines. A series is offered
    when the rows carry it (Funding fee and the sides only when non-zero); with two or more,
    toggle buttons (`aria-pressed`) show and hide them, Volume, Volume Accum, the sides and
    Funding fee start hidden (`initialHiddenSeries`). `series`, `height`, `periodSelector` (7D /
    30D / 90D / All `GroupButton`; the window restarts the sums), `initialPeriod`, `zeroLine`
    (default `true`), `animate`, `tooltipChange`, `loading` (skeleton at the plot height),
    `emptyMessage`, `formatValue` / `formatAxisValue` / `formatVolume` / `formatTick` /
    `formatTooltipTime`, `labels` and `ariaLabel`. `variant="sparkline"`: a 64 x 32 px PnL line
    without axes, grid, tooltip or toggles, hidden from assistive technology without `ariaLabel`.
  - `BarChart`: `horizontal` ranked rows, one 32 px band per bar with an HTML label and optional
    `detail` badge (toggle buttons with `selection`, and a bar click toggles), or `vertical`
    columns; `signed` (profit / loss by sign around a zero line) or `accent` tone,
    `showValueLabels`, `integerValues`, `height`, `formatValue`, `valueLabel` in the tooltip.
  - `pnlChartPoints`, `offeredSeries` and `pnlChartPeriodStart`: the chart's maths, for tests
    and callers.
  - Chart colour tokens `--ltx-chart-*` in `style.css` (`:root` and `.dark`); the charts read
    them with the dark value as the fallback.
- `Text` and `Icon`: `loss` tone (red, the `Badge` `loss` shades: `red-700`, dark `red-400`) for
  trading losses, negative PnL and negative numbers; `negative` stays rose, for errors.
- `PickerCellTone` (`SymbolPicker`, `CredentialPicker` cells): `loss` tone, for a negative PnL or
  number in a cell.
- `ProgressBar`: `loss` tone (red: `red-500` fill, `red-500/35` background, `red-500/20`
  segment) for losses and the short / sell direction; `negative` stays rose, for errors. Story
  `Direction`.
- `Button` and `LoadingButton`: `sell` variant (red, the `danger` structure) for sell and
  open-short orders; `danger` stays rose, for destructive actions. Stories `Sell`.
- `Table` `fit`: no minimum width (the densities keep 760 px, `compact` 680 px), so a table fits
  a narrow panel. Story `Fit`.
- `TableRow` `fill` (`{ value, tone }`, types `TableRowFill` / `TableRowFillTone`): a decorative
  depth band from the right edge behind the cells, `value` 0-1 of the row width (clamped), tone
  `positive` (`emerald-500/20`) or `loss` (`red-500/20`), the `ProgressBar` segment shades. For
  order book depth bars. Story `DepthFill`.
- `Table` `density="tight"`: 20px rows (`py-0.5` cells), `xs` tabular numbers, a compact
  normal-case header (`py-1`, no border), no row dividers, no minimum width and `px-2` cells
  (`start` / `end` edges `px-3` outside), for order book ladders and trade lists in narrow panels.
  Its `interactive` rows hover in `gray-800/70` (light `gray-100`), which shows on panel surfaces,
  its `TableRow fill` bands are subtler (`/12`), and inside `StickyTableHeaders` its header cells
  take the panel shade (`gray-900` in dark mode). The other densities are unchanged. Story
  `Tight`.

### Fixed

- `LoadingButton`: an icon next to the label now sits centered beside it with the button gap; the
  content wrapper was an inline span, so the icon sat on the text baseline with no gap.
- `ToggleField`: the visible label is a `<label>` for the switch (the caller's `id`, or a
  generated one), so a click on the label text toggles it and the label names the switch; the
  label was a plain paragraph outside the label element, so only the track toggled it.
- `PnlChart`: the default time format (`formatPnlChartTime`) uses one `Intl.DateTimeFormat`
  instead of building one per call; recharts formats every row's time while it places the
  x-axis ticks, so a chart of a few thousand hourly rows spent about half a second on it.
- `PnlChart`: recharts measured the x-axis label of every row in the DOM while it placed the
  ticks, and again for the grid's vertical lines, which the chart does not draw. The grid now
  places no vertical lines, and a chart of more than 200 points offers every n-th point's time
  plus the last one as tick candidates (`pnlChartTimeTicks`). Up to 200 points the labels are
  unchanged; above it the first and last labels and the label count stay, and the labels between
  sit on nearby bucket times. A 4,392-row chart measured 5,688 labels on its first render and
  now 128.
- `ActionMenu` / `ContextMenu`: a closed menu built all of its rows each time its parent rendered,
  and the popover threw them away, so a toolbar of closed menus (a chart's, with a time zone menu
  of about 100 rows among them) paid for every row on every state change. The rows now render
  inside the popover content (`ActionMenuRows`), only while the menu is open and while it animates
  closed. An open menu renders its rows again only when its items, size or open submenu change,
  and a row (`ActionMenuItem`, memoized) only when its own item changes: the menu passes the rows
  stable callbacks that call its latest `onCloseMenu` / `onReturnFocus`. Rows, keyboard, hover,
  focus, submenus and callbacks are unchanged.

### Changed

- `Card` and `Alert` have square corners (no `rounded-xl`), like `Panel`.
- Dialogs and panels are square for the first release, by design: `Dialog`, `Drawer` (side panel
  and mobile sheet), `PopoverContent`, `Tooltip`, `useToast` toasts, `SelectionBar`, `CodeBlock`,
  `Command`, `StatCard`, `LeaderCard` (and its stat blocks), `AttachmentTile`, the `FileDropzone`
  overlay and label, `FileDropHint`, the `CalendarStatsPanel` info tooltip, the `lg` `Calendar`
  grid and day cells (`TradingCalendar` and its loading grid), `SortableListItem`, the
  `MediaFrame` `audio` panel (`video` keeps its radius), the chart tooltip card and the card
  placeholders (`Skeleton` `card` / `stat-tile`, `SkeletonCard`, `SkeletonStrategyCard`,
  `SkeletonWorkerItem`) have no `rounded-*`. `Panel` no longer takes `rounded`. Controls keep
  their radii.
- Inputs are square for the first release, by design: `CommandInput` no longer has `rounded-md`
  and `InputGroupAddon` no longer inherits the group's radius. Text fields, textareas, input
  groups, `Select` triggers and lists, autocomplete and multiselect triggers and picker search
  fields have no `rounded-*`.
- Brand Book and the Colors, Typography, Tokens, Logo and Trading Style pages match the kit:
  emerald primary actions and focus, teal links and accents, sky info status, rose danger, the
  real radius, shadow, weight, type scale (`Text`), spacing and control-size tables, Tailwind v4
  colour values, the chart tokens, and the `Logo` component instead of a drawn mark. The teal glow
  shadows, rounded examples, unused sizes and the mint palette are removed. New sections:
  shapes, status and direction, density for trading screens, icons, motion, layout, dark mode,
  chart colours, accessibility and kit usage. Examples render the kit components in the light
  and the dark theme (story helper `ThemePair`), and the story demo wrappers are square.
- One control standard, the Trade page control: single-line controls are 36px (`h-9`,
  `text-sm`, no vertical padding) with square corners. `xs`, `sm`, `md` and `lg` render the same
  for `TextField`, `PasswordField`, `SelectField`, `Select` (also `compact`), `Input`,
  `InputGroup` / `InputGroupAddon`, `DateRangeField`, `Autocomplete`, `Pagination` and icon-only
  `CopyButton`. `Button` / `LoadingButton` and `GroupButton` default to `md` (36px; `lg` is the
  same) and keep two dense sizes for toolbars and panel tabs: `sm` 32px (`h-8`, icon `h-8 w-8`)
  and `xs` 28px (`h-7`, icon `h-7 w-7`), both `text-xs`. `Tab`, `TabDropdown` and `NavTabs`
  keep their `sm` default (32px). `AutocompleteMultiselect` and `Autocomplete` are at
  least 36px (chips and option hints wrap). Fields, input groups and the date range,
  autocomplete and multiselect triggers use the Trade field look: square, `#0b0d0f`, gray-700
  border, emerald focus. `Button` `rounded` defaults to `none`; new `Button` variant `field`.
  Textareas, `inline` buttons, `link` buttons and `text` buttons at `xs` keep their own height
  (inline text).
- `Button` `block`: `text-sm` by default, so clickable rows and cells use the kit text size.
- `TextField`: `monospace` prop (as on `TextareaField`), for expressions, codes and identifiers.
- `GroupButton` is only the joined choice control: the `appearance` prop and the
  `GroupButtonAppearance` type are removed. It has the former `compact` look (dividers,
  `bordered` frame) with the emerald selected state (`choice-selected`) at every `size`. Tab
  rows use `Tabs` / `Tab` instead of `appearance="tabs"` / `"pills"`.
- `Tabs`: Left / Right arrows, Home and End select another tab (a `TabDropdown` tab only gets
  focus). `DynamicUiTabs` uses `Tabs`.
- `Text` `leading="tight"`: a 16px line (`leading-4`), so two text lines fit inside one 36px
  control.
- `Table` `density="dense"`: the default look with tighter rows (cells `py-1.5`, headers
  `py-2`), so single-line rows are 32px. For terminal panels.
- `SelectField` / `Select`: open a kit option list (a custom listbox over a hidden native select
  that keeps the form contract); the `multiple` and `size` props are removed.
- `Dialog`: `role` (`dialog` or `alertdialog`), `ariaDescribedBy`, `initialFocusRef` and
  `restoreFocus`; a backdrop click closes the dialog only when the press also started on the
  backdrop; `fullScreen="always"` now fills the viewport height from `sm` up too.
- `Button` / `LoadingButton`: `ref` to the `<button>` element.
- `SkeletonBase`: `as` (`div` or `span`, for phrasing content such as a button).
- `ActionMenu`: an action item moves focus to the menu trigger before it closes the menu and runs
  `onSelect`, so a dialog that `onSelect` opens returns focus to the trigger.
- `Badge`: optional decorative `icon`.
- `ConfirmDialog` / `useConfirmation`: rebuilt on `Dialog` as an `alertdialog` with
  `description` as `ReactNode`, `requireText`, `reason`, `error`, `initialFocus`,
  `secondaryAction` and an async `onConfirm`; `useConfirmation` resolves
  `{ confirmed, reason? }`.
- `Table`: `TableRow href` with `TableRowLink` for row links.
- `ProgressBar`: meter mode (`semantics="meter"`, `label`, `valueText`) and the `warning` tone.
- `Toast`: `update(id, options)` on the toast API.
- `StatTile`: `href` or `onClick`, `trend`, `comparisonLabel`, `description`, `sparkline` slot
  and `loading`.
- `Autocomplete` / `AutocompleteMultiselect`: async mode (`loadOptions(query, signal)`,
  `minChars`, `debounceMs`, `loadingText`, `errorText`, `minCharsText`); picked options keep
  their labels when a new search does not return them.
- `TextareaField`: `autoResize={{ minRows, maxRows }}` grows the field with its text, then it
  scrolls.
- `TimelineItem`: `id` (a deep-link anchor) and `actions` (an end-aligned slot after the time).
- `Tooltip`: a touch tap on the trigger toggles it, opening at once without the hover delay; a
  second tap, a tap outside, blur or Esc closes it. The trigger's own click handler still runs.
- `Autocomplete`: the `triggerRounded` prop is removed; the trigger is always square (the
  `Button` default `rounded="none"`), so field triggers have no rounding option.
- `Alert` `error` is rose instead of red (`rose-200` border, `rose-50` background, `rose-700`
  text; dark `rose-500/20`, `rose-500/10`, `rose-300`).
- `AutocompleteMultiselect` invalid: a rose border and ring (`rose-400`, `ring-rose-400/20`) and
  rose helper text (`rose-400`), as on `Input`, instead of red.
- `Autocomplete` / `AutocompleteMultiselect` async mode: the load error text is rose
  (`rose-400`) instead of red.
- `CalendarStatsPanel`: a negative total PnL is red (`red-300`) instead of rose.
- `LeaderCard`: the "Community Full" pill and its dot are amber instead of red.
- `StrategyCard` `featured` and `LeaderCard` on hover take the neutral `shadow-lg`, without the
  teal tint (`shadow-teal-500/10`, `shadow-teal-900/20`).
- `style.css`: the unused `--card` and `--brand-primary-hover` tokens are removed (light and
  dark). `--border` and `--brand-primary` stay; the chart package reads them.
- `Text` builds its classes with `cva` (`textVariants`); the classes are the same.
- Storybook loads Inter 600 too, so every weight the kit uses (400, 500, 600, 700) is loaded.
- Stories: losses in the `Calendar`, `TradingCalendar`, `Button`, `SymbolPicker` and
  `CredentialPicker` stories use the `loss` tone or red instead of rose.
- Brand Book, Colors and Trading Style: the brand primary colour is emerald; rose is for errors
  (invalid fields, danger buttons, error alerts, toasts and messages, tone `negative`) and red
  for losses, negative PnL and negative numbers (tone `loss`).
- Brand Book, Colors and Trading Style: red is also the short / sell direction colour, in text
  (tone `loss`), bars (`ProgressBar` tone `loss`) and sell buttons (`Button` variant `sell`);
  rose stays for errors and danger.
- Brand Book and Tokens: `--border` and `--brand-primary` are documented as read by the chart
  package (borders, line and area colour); `--card` and `--brand-primary-hover` are gone.
- Brand Book Shapes: the table lists every radius the kit still uses (including `rounded-sm`
  focus outlines, `rounded-xl`, the `BarChart` bar radius), states that field triggers are always
  square, and lists the kit, app and chart items kept rounded for now.
- Brand Book Shadows: rows for the `featured` `StrategyCard`, the hovered `LeaderCard` and the
  `Slider` thumbs; no kit shadow is coloured.
- Brand Book: the Spacing `gap-1` / `gap-2` rows, the Density line on numeric fields (only a
  `TextField` `type="number"` in an `InputGroup`), the Accessibility focus ring values and the
  dark-first Dark mode line match the kit.
- Typography: the app loads all four Inter weights; Storybook loads them in
  `.storybook/preview.ts`.
- Brand Book Status and direction: canceled and expired orders use the `neutral` badge, like
  instrument types.
- Brand Book Shapes: `rounded-full` is `calc(infinity * 1px)` (Tailwind v4), and the kept-rounded
  list adds the app radii that remain (the `rounded-sm` `ProgressBar` overrides, `rounded` tags
  and buttons, the sidebar logo tiles and lead navigation rows, the not-found page buttons, and
  the app pills and circles).
- Brand Book Spacing: `gap-1.5` spaces the label only in `Input` and `Select`; the other labelled
  fields use the `fieldLabelVariants` margin (`mb-2` at `md`, `mb-1.5` at `sm`, `mb-1` at `xs`).
- Brand Book Accessibility: the focus rings are listed by width and inset (`NavTabs`, code
  blocks, `AttachmentTile`, `Lightbox` and `Marquee` inset; the `TimeframePicker` chip buttons
  1 px, not inset; the skip link offset; the `EmojiPicker` `group-focus` ring; `Slider`,
  `GroupButton` and `NotificationItem` focus styles).

[Unreleased]: https://github.com/LivTorgEx/ui-kit/compare/main...HEAD
