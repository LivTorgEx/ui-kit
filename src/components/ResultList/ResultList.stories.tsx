import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { ResultList, type ResultListItem } from "./ResultList";

const ITEMS: readonly ResultListItem[] = [
  { id: "1", label: "Project Alpha", outcome: "done" },
  { id: "2", label: "Project Beta", outcome: "done" },
  { id: "3", label: "Project Gamma", outcome: "unchanged", message: "Already archived." },
  {
    id: "4",
    label: "Project Delta",
    outcome: "skipped",
    message: "Only the owner can archive this project.",
  },
  {
    id: "5",
    label: "Project Epsilon",
    outcome: "failed",
    message: "The storage service did not answer. Request ID 7f3a91.",
  },
];

/**
 * Per-item results of a bulk action: the count per outcome, "Retry failed" while any item failed,
 * and one row per item. Each outcome pairs an icon with its label. The root is a group named by
 * the summary; focus it (`ref`) to move focus to the result after a run.
 */
const meta: Meta<typeof ResultList> = {
  title: "Components/ResultList",
  component: ResultList,
  tags: ["autodocs"],
  argTypes: {
    items: { control: false },
    onRetryFailed: { control: false },
  },
  args: {
    items: ITEMS,
  },
};

export default meta;
type Story = StoryObj<typeof ResultList>;

export const Default: Story = {
  render: (args) => (
    <div className="max-w-xl">
      <ResultList {...args} />
    </div>
  ),
};

/** Everything succeeded: no retry button. */
export const AllDone: Story = {
  args: {
    items: ITEMS.slice(0, 2),
  },
  render: (args) => (
    <div className="max-w-xl">
      <ResultList {...args} />
    </div>
  ),
};

/** Run, then retry the failed item; focus moves to the summary after each run. */
export const RetryFailed: Story = {
  render: function RetryFailedStory() {
    const [items, setItems] = useState<readonly ResultListItem[] | null>(null);
    const resultRef = useRef<HTMLDivElement>(null);

    const show = (next: readonly ResultListItem[]) => {
      setItems(next);
      // After the list renders with the new result.
      requestAnimationFrame(() => resultRef.current?.focus());
    };

    return (
      <div className="flex max-w-xl flex-col items-start gap-4">
        <Button type="button" variant="secondary" size="sm" onClick={() => show(ITEMS)}>
          Archive 5 projects
        </Button>
        {items ? (
          <ResultList
            ref={resultRef}
            items={items}
            onRetryFailed={() =>
              show(
                items.map((item) =>
                  item.outcome === "failed"
                    ? { id: item.id, label: item.label, outcome: "done" }
                    : item,
                ),
              )
            }
          />
        ) : null}
      </div>
    );
  },
};
