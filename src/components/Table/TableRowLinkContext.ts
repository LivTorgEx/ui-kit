import { createContext } from "react";

/** Row link of the enclosing `TableRow`; `null` when the row has no `href`. */
export interface TableRowLinkValue {
  href: string;
  /** Callback ref for the row's `TableRowLink` anchor. */
  registerLink: (element: HTMLAnchorElement | null) => void;
}

export const TableRowLinkContext = createContext<TableRowLinkValue | null>(null);
