"use client";

import { createContext } from "react";
import type { ChatMessageRole } from "../ChatMessage/chatMessageTypes";

/**
 * What a `ChatMessage` tells its `ChatThread`:
 * - `added`: it mounted;
 * - `settled`: it stopped streaming (or a tool stopped running);
 * - `failed`: it got an error.
 */
export interface ChatThreadMessageReport {
  kind: "added" | "settled" | "failed";
  role: ChatMessageRole;
  /** Still streaming (or a tool running) when it was added. */
  busy: boolean;
  /** The text to announce: the message's text, or its error for `failed`. */
  text: string;
}

export interface ChatThreadContextValue {
  report: (report: ChatThreadMessageReport) => void;
}

/** Set by `ChatThread` for its messages; `null` outside a thread. */
export const ChatThreadContext = createContext<ChatThreadContextValue | null>(null);
