import type { Meta, StoryObj } from "@storybook/react-vite";

import { Text } from "../../../components/Text/Text";
import { BotActionReviewDialog } from "./BotActionReviewDialog";

const meta: Meta<typeof BotActionReviewDialog> = {
  title: "Blocks/Bot/BotActionReviewDialog",
  component: BotActionReviewDialog,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof BotActionReviewDialog>;

const baseArgs = {
  open: true,
  onOpenChange: () => undefined,
  marketName: "ACT/USDT",
  instrumentType: "swap",
  inputTitle: "Batch bot actions",
  inputDescription:
    "Add actions as ordered steps. All steps are evaluated in order and applied once.",
  reviewTitle: "Review batch actions",
  reviewDescription:
    "Review the combined position, grid, and order changes before applying all steps at once.",
  pending: false,
  canReview: true,
  canConfirm: true,
  reviewLabel: "Review batch",
  confirmLabel: "Confirm & apply",
  pendingLabel: "Preparing preview…",
  onBack: () => undefined,
  onReview: () => undefined,
  onConfirm: () => undefined,
  children: <Text variant="body-sm">Dialog content</Text>,
};

export const Input: Story = { args: { ...baseArgs, reviewing: false } };

export const Review: Story = { args: { ...baseArgs, reviewing: true } };
