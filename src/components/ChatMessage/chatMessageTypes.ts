/** Who a chat message is from; `ChatMessage` has one look each. */
export type ChatMessageRole = "user" | "assistant" | "system" | "tool";

/** The state of a `tool` message: the call runs, ended, or failed. */
export type ChatToolStatus = "running" | "done" | "failed";
