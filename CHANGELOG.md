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

### Fixed

- `LoadingButton`: an icon next to the label now sits centered beside it with the button gap; the
  content wrapper was an inline span, so the icon sat on the text baseline with no gap.

### Changed

- `Card` and `Alert` have square corners (no `rounded-xl`), like `Panel`, whose `rounded` stays an
  opt-in with `none` as the default.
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

[Unreleased]: https://github.com/LivTorgEx/ui-kit/compare/main...HEAD
