import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToastProvider } from "../../context/ToastContext";
import { useToast } from "../../hooks/useToast";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";

/**
 * Toasts come from `useToast()` inside a `ToastProvider`. They stack at the bottom right
 * (oldest first, at most `maxVisible`), close by themselves (8 s for errors, 5 s otherwise),
 * pause while hovered or focused, and close with their button or Esc. F8 focuses the list.
 * `update(id, options)` replaces a toast's content in place and restarts its countdown.
 */
const meta: Meta<typeof ToastProvider> = {
  title: "Components/Toast",
  component: ToastProvider,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ToastProvider>;

export const Tones: Story = {
  render: function TonesStory() {
    const toast = useToast();
    return (
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toast.show({ title: "Export started", description: "Region A, 312 rows" })}
        >
          Info
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toast.success("Order saved", "Order 1042 was updated.")}
        >
          Success
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            toast.show({
              tone: "warning",
              title: "Visitors are delayed",
              description: "Numbers for the last hour are incomplete.",
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toast.error("Could not save the order", "The server did not respond.")}
        >
          Error
        </Button>
      </div>
    );
  },
};

export const WithAction: Story = {
  render: function WithActionStory() {
    const toast = useToast();
    return (
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          toast.show({
            tone: "success",
            title: "Region B archived",
            action: {
              label: "Undo",
              onAction: () => toast.show({ title: "Region B restored" }),
            },
          })
        }
      >
        Archive region
      </Button>
    );
  },
};

/** More toasts than `maxVisible` (4) wait and appear when a slot frees up. */
export const Stacking: Story = {
  render: function StackingStory() {
    const toast = useToast();
    return (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          for (let index = 1; index <= 6; index += 1) {
            toast.show({ title: `Import ${index} finished`, description: `${index * 25} rows` });
          }
        }}
      >
        Show six toasts
      </Button>
    );
  },
};

export const Persistent: Story = {
  render: function PersistentStory() {
    const toast = useToast();
    return (
      <div className="flex flex-col items-start gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            toast.show({
              tone: "warning",
              title: "Maintenance tonight",
              description: "Orders are read-only from 02:00 to 03:00 UTC.",
              durationMs: Infinity,
            })
          }
        >
          Show until dismissed
        </Button>
        <Text variant="caption" tone="muted">
          `durationMs: Infinity` keeps the toast until it is closed.
        </Text>
      </div>
    );
  },
};

/**
 * A pending toast that settles: `show` with `durationMs: Infinity`, then `update` with the
 * result. The toast keeps its place, the new tone and text are announced, and the countdown
 * starts with the settled duration (5 s, or 8 s for an error).
 */
export const PendingThenSettled: Story = {
  render: function PendingThenSettledStory() {
    const toast = useToast();
    const run = (outcome: "success" | "error") => {
      const id = toast.show({
        title: "Exporting Region A",
        description: "312 rows. This can take a few seconds.",
        durationMs: Infinity,
      });
      window.setTimeout(() => {
        if (outcome === "success") {
          toast.update(id, {
            tone: "success",
            title: "Region A exported",
            description: "312 rows are ready to download.",
          });
        } else {
          toast.update(id, {
            tone: "error",
            title: "Could not export Region A",
            description: "The server did not respond. Try again.",
          });
        }
      }, 2500);
    };
    return (
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => run("success")}>
          Export, then succeed
        </Button>
        <Button variant="secondary" size="sm" onClick={() => run("error")}>
          Export, then fail
        </Button>
      </div>
    );
  },
};
