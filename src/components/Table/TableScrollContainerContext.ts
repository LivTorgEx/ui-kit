import { createContext } from "react";

/** The horizontal scroll container of the nearest `Table`; `TableDetailRow` keeps its width. */
export const TableScrollContainerContext = createContext<HTMLDivElement | null>(null);
