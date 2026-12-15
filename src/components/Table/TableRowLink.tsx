"use client";

import { useContext, type ReactNode } from "react";
import { TextLink, type TextLinkTone } from "../Link/TextLink";
import { TableRowLinkContext } from "./TableRowLinkContext";

export interface TableRowLinkProps {
  children: ReactNode;
  tone?: TextLinkTone;
}

/**
 * The focusable link of a `TableRow` with `href`. Put it in the row's first cell, around the
 * row's name. Its `href` comes from the row; clicks elsewhere on the row open it too.
 */
export function TableRowLink({ children, tone = "accent" }: TableRowLinkProps) {
  const rowLink = useContext(TableRowLinkContext);
  if (rowLink === null) {
    throw new Error("TableRowLink must be used inside a TableRow with an href");
  }
  const { href, registerLink } = rowLink;

  return (
    <TextLink href={href} ref={registerLink} tone={tone}>
      {children}
    </TextLink>
  );
}
