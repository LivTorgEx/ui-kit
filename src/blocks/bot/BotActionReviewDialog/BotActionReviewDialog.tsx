"use client";

import type { ReactNode } from "react";
import { Button } from "../../../components/Button/Button";
import { Dialog } from "../../../components/Dialog/Dialog";
import { DialogActions } from "../../../components/Dialog/DialogActions";
import { Divider } from "../../../components/Divider/Divider";
import { SymbolView } from "../../../components/SymbolView/SymbolView";

export type BotActionReviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  marketName?: string;
  instrumentType?: string | null;
  inputTitle: string;
  inputDescription: string;
  reviewTitle: string;
  reviewDescription: string;
  reviewing: boolean;
  pending: boolean;
  canReview: boolean;
  canConfirm: boolean;
  reviewLabel?: string;
  confirmLabel: string;
  pendingLabel: string;
  onBack: () => void;
  onReview: () => void;
  onConfirm: () => void;
  children: ReactNode;
};

/** Two-step bot action dialog: inputs first, then a review with the market header and Confirm. */
export function BotActionReviewDialog({
  open,
  onOpenChange,
  marketName,
  instrumentType,
  inputTitle,
  inputDescription,
  reviewTitle,
  reviewDescription,
  reviewing,
  pending,
  canReview,
  canConfirm,
  reviewLabel = "Review changes",
  confirmLabel,
  pendingLabel,
  onBack,
  onReview,
  onConfirm,
  children,
}: BotActionReviewDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen);
      }}
      title={reviewing ? reviewTitle : inputTitle}
      description={reviewing ? reviewDescription : inputDescription}
      size="lg"
      fullScreen="auto"
      actions={
        <DialogActions>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={pending}
            onClick={() => (reviewing ? onBack() : onOpenChange(false))}
          >
            {reviewing ? "Back" : "Cancel"}
          </Button>
          <Button
            type="button"
            size="xs"
            disabled={pending || (reviewing ? !canConfirm : !canReview)}
            onClick={reviewing ? onConfirm : onReview}
          >
            {pending ? pendingLabel : reviewing ? confirmLabel : reviewLabel}
          </Button>
        </DialogActions>
      }
    >
      {reviewing && marketName ? (
        <>
          <SymbolView name={marketName} instrumentType={instrumentType} selected size="sm" />
          <Divider spacing="sm" />
        </>
      ) : null}
      {children}
    </Dialog>
  );
}
