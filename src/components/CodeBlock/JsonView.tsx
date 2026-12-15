"use client";

import { useMemo } from "react";
import { CodeBlock, type CodeBlockProps } from "./CodeBlock";
import { formatJson, type JsonValue } from "./json";

export interface JsonViewProps extends Omit<CodeBlockProps, "code" | "language"> {
  value: JsonValue;
  /** Spaces per nesting level. */
  indent?: number;
}

/** Pretty-printed JSON in a `CodeBlock` (language "json"). */
export function JsonView({ value, indent = 2, ...props }: JsonViewProps) {
  const code = useMemo(() => formatJson(value, indent), [value, indent]);
  return <CodeBlock {...props} code={code} language="json" />;
}
