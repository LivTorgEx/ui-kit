import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown, ChevronUp, Copy, Download, ExternalLink, Pencil, Trash } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Button } from "../Button/Button";
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from "../Table/Table";
import { Text } from "../Text/Text";
import { ActionMenu, type ActionMenuEntry } from "./ActionMenu";

const noop = () => {};

const rowActions: readonly ActionMenuEntry[] = [
  { kind: "action", id: "edit", label: "Edit", icon: <Pencil size={14} />, onSelect: noop },
  { kind: "action", id: "duplicate", label: "Duplicate", icon: <Copy size={14} />, onSelect: noop },
  {
    kind: "action",
    id: "export",
    label: "Export CSV",
    icon: <Download size={14} />,
    onSelect: noop,
  },
  { kind: "separator", id: "danger-separator" },
  {
    kind: "action",
    id: "delete",
    label: "Delete",
    icon: <Trash size={14} />,
    tone: "danger",
    onSelect: noop,
  },
];

const meta: Meta<typeof ActionMenu> = {
  title: "Components/ActionMenu",
  component: ActionMenu,
  tags: ["autodocs"],
  argTypes: {
    align: { control: "select", options: ["start", "center", "end"] },
    size: { control: "select", options: ["default", "compact"] },
  },
  decorators: [
    (Story) => (
      <LinkProvider component={PreventDefaultLink}>
        <div className="flex min-h-72 items-start justify-center">
          <Story />
        </div>
      </LinkProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ActionMenu>;

export const Default: Story = {
  args: { label: "Order actions", items: rowActions },
};

export const Compact: Story = {
  args: { label: "Order actions", items: rowActions, size: "compact" },
};

/** Labels group items; links navigate through `LinkProvider` or open a new tab. */
export const LabelsAndLinks: Story = {
  args: {
    label: "Report actions",
    items: [
      { kind: "label", id: "view-label", label: "View" },
      { kind: "link", id: "open", label: "Open report", href: "/reports/42" },
      {
        kind: "link",
        id: "docs",
        label: "Report guide",
        icon: <ExternalLink size={14} />,
        href: "https://example.com",
        external: true,
      },
      { kind: "separator", id: "separator" },
      { kind: "label", id: "manage-label", label: "Manage" },
      { kind: "action", id: "rename", label: "Rename", onSelect: noop },
      { kind: "action", id: "archive", label: "Archive", disabled: true, onSelect: noop },
      { kind: "action", id: "delete", label: "Delete", tone: "danger", onSelect: noop },
    ],
  },
};

export const CustomTrigger: Story = {
  args: {
    label: "Bulk actions",
    items: rowActions,
    align: "start",
    renderTrigger: ({ open }) => (
      <Button variant="secondary" size="sm">
        Actions
        {open ? (
          <ChevronUp aria-hidden="true" size={14} className="ml-1" />
        ) : (
          <ChevronDown aria-hidden="true" size={14} className="ml-1" />
        )}
      </Button>
    ),
  },
};

/**
 * Keyboard: Tab to the trigger, then Enter, Space or ArrowDown opens on the first item and
 * ArrowUp on the last. ArrowUp/ArrowDown move (wrapping past the ends), Home/End jump, a
 * letter moves to the next item starting with it, Enter or Space runs it, and Esc or Tab
 * closes and returns focus to the trigger. The disabled item is skipped.
 */
export const KeyboardDemo: Story = {
  render: function KeyboardDemoStory() {
    const [lastAction, setLastAction] = useState("none");
    const items: readonly ActionMenuEntry[] = [
      { kind: "action", id: "approve", label: "Approve", onSelect: () => setLastAction("Approve") },
      { kind: "action", id: "assign", label: "Assign", onSelect: () => setLastAction("Assign") },
      { kind: "action", id: "archive", label: "Archive", disabled: true, onSelect: noop },
      { kind: "action", id: "comment", label: "Comment", onSelect: () => setLastAction("Comment") },
      { kind: "separator", id: "separator" },
      {
        kind: "action",
        id: "reject",
        label: "Reject",
        tone: "danger",
        onSelect: () => setLastAction("Reject"),
      },
    ];

    return (
      <div className="flex flex-col items-center gap-3">
        <ActionMenu label="Request actions" items={items} />
        <Text variant="caption" tone="muted">
          Last action: {lastAction}
        </Text>
      </div>
    );
  },
};

/**
 * The trigger and the menu stop click propagation, so opening the menu or choosing an item
 * does not trigger the clickable row.
 */
export const InClickableRow: Story = {
  render: function InClickableRowStory() {
    const [message, setMessage] = useState("Click a row or its menu");
    const regions = ["Region A", "Region B", "Region C"];

    return (
      <div className="w-full max-w-xl">
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Region</TableHeaderCell>
              <TableHeaderCell align="right">
                <span className="sr-only">Actions</span>
              </TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {regions.map((region) => (
              <TableRow
                key={region}
                interactive
                className="cursor-pointer"
                onClick={() => setMessage(`Row opened: ${region}`)}
              >
                <TableCell>{region}</TableCell>
                <TableCell align="right">
                  <ActionMenu
                    label={`Actions for ${region}`}
                    items={[
                      {
                        kind: "action",
                        id: "edit",
                        label: "Edit",
                        onSelect: () => setMessage(`Edit: ${region}`),
                      },
                      {
                        kind: "action",
                        id: "delete",
                        label: "Delete",
                        tone: "danger",
                        onSelect: () => setMessage(`Delete: ${region}`),
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Text variant="caption" tone="muted" className="mt-3">
          {message}
        </Text>
      </div>
    );
  },
};
