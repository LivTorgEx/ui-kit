import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmationProvider } from "../../context/ConfirmationContext";
import { useConfirmation } from "../../hooks/useConfirmation";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { ConfirmDialog } from "./ConfirmDialog";
import type { ConfirmDialogProps } from "./types";

/**
 * Confirmation dialog on the kit `Dialog`: `role="alertdialog"`, focus stays inside while it is
 * open and returns to the button that opened it. Focus starts on Cancel unless
 * `initialFocus="confirm"`. Esc, the close button and a click outside cancel, except while the
 * confirm action is pending.
 */
const meta: Meta<typeof ConfirmDialog> = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  tags: ["autodocs"],
  argTypes: {
    intent: { control: "select", options: ["default", "danger"] },
    initialFocus: { control: "select", options: ["cancel", "confirm"] },
    open: { control: false },
    onConfirm: { control: false },
    onCancel: { control: false },
  },
  args: {
    title: "Archive this project?",
    description: "Members keep read access. You can restore the project later.",
    confirmText: "Archive project",
  },
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

type StoryArgs = Omit<ConfirmDialogProps, "open" | "onConfirm" | "onCancel">;

function DialogDemo({ openLabel, ...args }: StoryArgs & { openLabel: string }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState("No answer yet.");

  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        {openLabel}
      </Button>
      <Text variant="body-sm" tone="muted">
        {result}
      </Text>
      <ConfirmDialog
        {...args}
        open={open}
        onCancel={() => {
          setOpen(false);
          setResult("Cancelled.");
        }}
        onConfirm={({ reason }) => {
          setOpen(false);
          setResult(reason ? `Confirmed. Reason: ${reason}` : "Confirmed.");
        }}
      />
    </div>
  );
}

export const Default: Story = {
  render: (args) => <DialogDemo {...args} openLabel="Archive project" />,
};

/** A destructive action: the confirm button uses the `danger` intent. */
export const Danger: Story = {
  args: {
    intent: "danger",
    title: "Remove this member?",
    description: "They lose access to every file in this project right away.",
    confirmText: "Remove member",
  },
  render: (args) => <DialogDemo {...args} openLabel="Remove member" />,
};

/** A ReactNode description, for example what happens and what does not. */
export const ConsequenceLists: Story = {
  args: {
    intent: "danger",
    title: "Close 3 projects?",
    confirmText: "Close 3 projects",
    description: (
      <div className="flex flex-col gap-3">
        <div>
          <Text as="p" variant="body-sm" weight="semibold">
            What happens
          </Text>
          <ul className="mt-1 list-disc pl-5">
            <li>Projects Alpha, Beta and Gamma stop accepting changes.</li>
            <li>12 members are notified.</li>
          </ul>
        </div>
        <div>
          <Text as="p" variant="body-sm" weight="semibold">
            What does not happen
          </Text>
          <ul className="mt-1 list-disc pl-5">
            <li>Files are not deleted.</li>
          </ul>
        </div>
      </div>
    ),
  },
  render: (args) => <DialogDemo {...args} openLabel="Close 3 projects" />,
};

/** Type to confirm: the confirm button stays disabled until the text matches exactly. */
export const TypeToConfirm: Story = {
  args: {
    intent: "danger",
    title: "Delete project Alpha?",
    description: "All 318 files are deleted. This cannot be undone.",
    confirmText: "Delete project",
    requireText: { value: "Alpha", label: "Type the project name Alpha to confirm" },
  },
  render: (args) => <DialogDemo {...args} openLabel="Delete project" />,
};

/** An optional reason; its trimmed text reaches `onConfirm`. */
export const WithReason: Story = {
  args: {
    title: "Suspend this member?",
    description: "They are signed out and cannot sign in until you restore them.",
    confirmText: "Suspend member",
    reason: { required: false, label: "Reason (optional)", maxLength: 500 },
  },
  render: (args) => <DialogDemo {...args} openLabel="Suspend member" />,
};

/** A related action next to the buttons, for example a safer alternative. */
export const SecondaryAction: Story = {
  args: {
    intent: "danger",
    title: "Delete this file?",
    description: "Linked pages will show a broken link.",
    confirmText: "Delete file",
  },
  render: function SecondaryActionStory(args) {
    const [open, setOpen] = useState(false);
    const [result, setResult] = useState("No answer yet.");
    const close = (message: string) => {
      setOpen(false);
      setResult(message);
    };

    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
          Delete file
        </Button>
        <Text variant="body-sm" tone="muted">
          {result}
        </Text>
        <ConfirmDialog
          {...args}
          open={open}
          secondaryAction={
            <Button variant="ghost" size="xs" onClick={() => close("Archived instead.")}>
              Archive instead
            </Button>
          }
          onCancel={() => close("Cancelled.")}
          onConfirm={() => close("Deleted.")}
        />
      </div>
    );
  },
};

/**
 * An async `onConfirm`: the dialog stays open and pending until the promise settles. The first
 * attempt fails and the error shows inside the dialog; the second attempt succeeds.
 */
export const AsyncWithError: Story = {
  args: {
    intent: "danger",
    title: "Remove this member?",
    description: "They lose access to every file in this project right away.",
    confirmText: "Remove member",
  },
  render: function AsyncWithErrorStory(args) {
    const [open, setOpen] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [error, setError] = useState<string | undefined>(undefined);

    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setAttempts(0);
            setError(undefined);
            setOpen(true);
          }}
        >
          Remove member
        </Button>
        <ConfirmDialog
          {...args}
          open={open}
          error={error}
          onCancel={() => setOpen(false)}
          onConfirm={async () => {
            setError(undefined);
            await new Promise<void>((resolve) => window.setTimeout(resolve, 1200));
            if (attempts === 0) {
              setAttempts(1);
              setError("This is the last owner of the project. Add another owner first.");
              throw new Error("last owner");
            }
            setOpen(false);
          }}
        />
      </div>
    );
  },
};

function HookDemo() {
  const confirm = useConfirmation();
  const [result, setResult] = useState("No answer yet.");

  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            const answer = await confirm({
              title: "Suspend this member?",
              description: "They are signed out and cannot sign in until you restore them.",
              intent: "danger",
              confirmText: "Suspend member",
              reason: { required: true, label: "Reason", maxLength: 200 },
            });
            setResult(answer.confirmed ? `Confirmed. Reason: ${answer.reason}` : "Cancelled.");
          }}
        >
          Object form
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={async () => {
            const confirmed = await confirm("Archive this project?", "You can restore it later.", {
              confirmText: "Archive project",
            });
            setResult(confirmed ? "Confirmed." : "Cancelled.");
          }}
        >
          Positional form
        </Button>
      </div>
      <Text variant="body-sm" tone="muted">
        {result}
      </Text>
    </div>
  );
}

/**
 * `useConfirmation()` inside a `ConfirmationProvider`. The object form resolves
 * `{ confirmed, reason }`; the positional form `(title, description, options)` resolves a boolean.
 */
export const UseConfirmation: Story = {
  render: () => (
    <ConfirmationProvider>
      <HookDemo />
    </ConfirmationProvider>
  ),
};
