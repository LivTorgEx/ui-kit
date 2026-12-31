import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2 } from "lucide-react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { InlineConfirm } from "./InlineConfirm";

const meta: Meta<typeof InlineConfirm> = {
  title: "Components/InlineConfirm",
  component: InlineConfirm,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof InlineConfirm>;

interface StoryChat {
  id: string;
  title: string;
}

const chats: readonly StoryChat[] = [
  { id: "forecast", title: "Forecast HYPE 1h" },
  { id: "positions", title: "Open positions" },
  { id: "grid", title: "Grid tips" },
];

/**
 * A chat list where the trash button turns its row into "Delete this chat?" in place: the page
 * is not dimmed. The second delete fails once, so the error shows and the row stays.
 */
export const DeleteInList: Story = {
  render: function DeleteInListStory() {
    const [rows, setRows] = useState(chats);
    const [asking, setAsking] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const [tries, setTries] = useState(0);
    return (
      <div className="flex max-w-sm flex-col border border-gray-200 dark:border-gray-700">
        {rows.map((chat) =>
          asking === chat.id ? (
            <InlineConfirm
              key={chat.id}
              intent="danger"
              message={`Delete "${chat.title}"?`}
              confirmLabel="Delete"
              cancelLabel="Cancel"
              error={failed ? "The chat could not be deleted. Try again." : undefined}
              onCancel={() => {
                setAsking(null);
                setFailed(false);
              }}
              onConfirm={() => {
                setTries(tries + 1);
                if (tries === 1) {
                  setFailed(true);
                  return;
                }
                setRows(rows.filter((row) => row.id !== chat.id));
                setAsking(null);
                setFailed(false);
              }}
            />
          ) : (
            <div key={chat.id} className="flex items-center gap-2 px-3 py-1">
              <Text as="span" variant="body-sm" className="min-w-0 flex-1" truncate>
                {chat.title}
              </Text>
              <Button
                type="button"
                variant="icon-ghost"
                size="2xs"
                aria-label={`Delete ${chat.title}`}
                onClick={() => setAsking(chat.id)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ),
        )}
      </div>
    );
  },
};

/** Waiting for the delete: Confirm shows its loading state and Cancel waits. */
export const Loading: Story = {
  args: {
    intent: "danger",
    message: 'Delete "Grid tips"?',
    confirmLabel: "Delete",
    cancelLabel: "Cancel",
    loading: true,
    onConfirm: () => undefined,
    onCancel: () => undefined,
  },
};
