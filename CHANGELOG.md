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

### Changed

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
