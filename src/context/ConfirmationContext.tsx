"use client";

import React, { createContext, useMemo, useState } from "react";
import type {
  ConfirmationFn,
  ConfirmationOptions,
  ConfirmationRequest,
  ConfirmationResult,
} from "../hooks/useConfirmation";
import { ConfirmDialog } from "../components/ConfirmDialog/ConfirmDialog";

interface OpenConfirmation {
  /** Changes for every request, so a request that replaces an open one starts fresh. */
  key: number;
  request: ConfirmationRequest;
  settle: (result: ConfirmationResult) => void;
}

export const ConfirmationContext = createContext<ConfirmationFn | null>(null);

export function ConfirmationProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<OpenConfirmation | null>(null);

  const confirm = useMemo<ConfirmationFn>(() => {
    const ask = (request: ConfirmationRequest) =>
      new Promise<ConfirmationResult>((resolve) => {
        const settle = (result: ConfirmationResult) => {
          setCurrent((open) => (open?.settle === settle ? null : open));
          resolve(result);
        };
        setCurrent((open) => ({ key: (open?.key ?? 0) + 1, request, settle }));
      });

    function confirmWith(request: ConfirmationRequest): Promise<ConfirmationResult>;
    function confirmWith(
      title: string,
      description?: string,
      options?: ConfirmationOptions,
    ): Promise<boolean>;
    function confirmWith(
      requestOrTitle: ConfirmationRequest | string,
      description?: string,
      options?: ConfirmationOptions,
    ): Promise<ConfirmationResult | boolean> {
      if (typeof requestOrTitle !== "string") return ask(requestOrTitle);
      return ask({ ...options, title: requestOrTitle, description }).then(
        (result) => result.confirmed,
      );
    }

    return confirmWith;
  }, []);

  return (
    <ConfirmationContext.Provider value={confirm}>
      {children}
      {current ? (
        <ConfirmDialog
          key={current.key}
          open
          {...current.request}
          onCancel={() => current.settle({ confirmed: false })}
          onConfirm={(input) => current.settle({ confirmed: true, reason: input.reason })}
        />
      ) : null}
    </ConfirmationContext.Provider>
  );
}
