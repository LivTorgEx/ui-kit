import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { AppShell } from "../AppShell/AppShell";
import { Checkbox } from "../Checkbox/Checkbox";
import { Text } from "../Text/Text";
import { SelectionBar, type SelectionBarStickyOffset } from "./SelectionBar";

interface DemoRow {
  id: string;
  name: string;
  archived: boolean;
}

const ROWS: readonly DemoRow[] = Array.from({ length: 24 }, (_, index) => ({
  id: `row-${index + 1}`,
  name: `Project ${index + 1}`,
  archived: index % 7 === 3,
}));

/** Rows that match the filters on the server, more than the page shows. */
const MATCHING_COUNT = 120;

/**
 * Bulk actions for the selected rows. It replaces the filter row while rows are selected and
 * sticks to the top while the list scrolls; in `AppShell`, `stickyOffset="app-shell"` keeps it
 * below the top bar. It stacks above sticky table headers. The count is a polite live region; Esc
 * never clears the selection, only "Clear selection" does. `notice` names rows the actions will
 * skip.
 */
const meta: Meta<typeof SelectionBar> = {
  title: "Components/SelectionBar",
  component: SelectionBar,
  tags: ["autodocs"],
  argTypes: {
    count: { control: { type: "number", min: 0 } },
    actions: { control: false },
    notice: { control: "text" },
    onClear: { control: false },
    selectAllMatching: { control: false },
    stickyOffset: { control: "select", options: ["none", "app-shell"] },
  },
  args: {
    count: 3,
    noun: { one: "project", other: "projects" },
    onClear: () => undefined,
    actions: (
      <>
        <Button type="button" variant="secondary" size="xs">
          Archive
        </Button>
        <Button type="button" variant="secondary" size="xs">
          Move to…
        </Button>
      </>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof SelectionBar>;

export const Default: Story = {};

/** With the offer to select every matching row and a notice about rows that will be skipped. */
export const WithSelectAllAndNotice: Story = {
  args: {
    count: 24,
    notice: "2 are already archived and will be skipped.",
    selectAllMatching: { count: MATCHING_COUNT, onSelect: () => undefined },
  },
};

/** Rows with checkboxes and the bar above them, as on a list page. */
function SelectableList({ stickyOffset }: { stickyOffset?: SelectionBarStickyOffset }) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [allMatching, setAllMatching] = useState(false);
  const count = allMatching ? MATCHING_COUNT : selected.size;
  const archivedSelected = ROWS.filter((row) => row.archived && selected.has(row.id)).length;

  const toggle = (id: string) => {
    setAllMatching(false);
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      {count === 0 ? (
        <Text variant="caption" tone="muted">
          Filter row: select projects to see the bar in its place.
        </Text>
      ) : null}
      <SelectionBar
        count={count}
        noun={{ one: "project", other: "projects" }}
        stickyOffset={stickyOffset}
        notice={
          archivedSelected > 0
            ? `${archivedSelected} already archived; Archive skips ${archivedSelected === 1 ? "it" : "them"}.`
            : undefined
        }
        selectAllMatching={{
          count: MATCHING_COUNT,
          onSelect: () => {
            setSelected(new Set(ROWS.map((row) => row.id)));
            setAllMatching(true);
          },
        }}
        onClear={() => {
          setSelected(new Set());
          setAllMatching(false);
        }}
        actions={
          <Button type="button" variant="secondary" size="xs">
            Archive
          </Button>
        }
      />
      <ul role="list" className="mt-2 flex flex-col">
        {ROWS.map((row) => (
          <li key={row.id} className="border-b border-gray-200 py-2 dark:border-gray-800">
            <label className="flex items-center gap-3">
              <Checkbox
                checked={allMatching || selected.has(row.id)}
                onChange={() => toggle(row.id)}
                aria-label={`Select ${row.name}`}
              />
              <Text as="span" variant="body-sm">
                {row.name}
                {row.archived ? " (archived)" : ""}
              </Text>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

/** A scrolling list: select rows and scroll; the bar stays on top. */
export const InList: Story = {
  render: () => (
    <div className="h-96 max-w-xl overflow-y-auto">
      <SelectableList />
    </div>
  ),
};

/**
 * In `AppShell` the window scrolls under the sticky top bar, so the bar uses
 * `stickyOffset="app-shell"` and sticks just below it. Select rows and scroll the page.
 */
export const InAppShell: Story = {
  parameters: { layout: "fullscreen" },
  render: function InAppShellStory() {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    return (
      <AppShell
        mobileNavOpen={mobileNavOpen}
        onMobileNavOpenChange={setMobileNavOpen}
        sidebar={
          <div className="p-4">
            <Text as="span" variant="body-sm" weight="semibold">
              Workspace
            </Text>
          </div>
        }
        topbar={
          <Text as="span" variant="body-sm" tone="muted">
            Projects
          </Text>
        }
      >
        <div className="max-w-xl">
          <SelectableList stickyOffset="app-shell" />
        </div>
      </AppShell>
    );
  },
};
