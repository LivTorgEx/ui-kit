"use client";

import { useId, useState, type ReactNode } from "react";
import { TextWrap } from "lucide-react";
import { Button } from "../Button/Button";
import { CopyButton } from "../CopyButton/CopyButton";
import { codeBlockPreVariants } from "./codeBlockVariants";

export interface CodeBlockProps {
  code: string;
  /** Heading shown above the code; also names the scrollable code region. */
  label?: ReactNode;
  /** Free-form language name shown next to the label, for example "json". */
  language?: string;
  /** Initial line-wrap state; the toolbar toggle changes it. */
  wrap?: boolean;
  /** Longer code is collapsed to this many lines with a "Show all" toggle; 0 never collapses. */
  maxLines?: number;
  /** Shows a copy button; it always copies the full code. */
  copyable?: boolean;
  /** Extra toolbar content, placed before the wrap and copy buttons. */
  actions?: ReactNode;
  /** Accessible name of the code region when there is no `label`. */
  ariaLabel?: string;
  wrapLabel?: string;
  copyLabel?: string;
  copiedLabel?: string;
  /** Text of the expand toggle for the given total line count. */
  expandLabel?: (lineCount: number) => string;
  collapseLabel?: string;
}

function defaultExpandLabel(lineCount: number): string {
  return `Show all ${lineCount} lines`;
}

/**
 * Monospace code with a toolbar (wrap toggle, copy) and a line-limited collapsed view. The code
 * region is keyboard-focusable so it can be scrolled without a pointer.
 */
export function CodeBlock({
  code,
  label,
  language,
  wrap = false,
  maxLines = 24,
  copyable = true,
  actions,
  ariaLabel = "Code",
  wrapLabel = "Wrap lines",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  expandLabel = defaultExpandLabel,
  collapseLabel = "Show fewer lines",
}: CodeBlockProps) {
  const labelId = useId();
  const codeId = useId();
  const [wrapped, setWrapped] = useState(wrap);
  const [expanded, setExpanded] = useState(false);

  const lines = code.split("\n");
  const collapsible = maxLines > 0 && lines.length > maxLines;
  const visibleCode = collapsible && !expanded ? lines.slice(0, maxLines).join("\n") : code;
  const hasLabel = Boolean(label);

  return (
    // Square corners by design (first release): no `rounded-*` on the code block.
    <div className="min-w-0 overflow-hidden border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-950">
      <div className="flex items-center gap-2 border-b border-gray-200 py-1 pl-3 pr-1 dark:border-gray-800">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {hasLabel ? (
            <span
              id={labelId}
              className="min-w-0 truncate text-xs font-medium text-gray-700 dark:text-gray-300"
            >
              {label}
            </span>
          ) : null}
          {language ? (
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-gray-500">
              {language}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {actions}
          <Button
            type="button"
            variant="icon-ghost"
            aria-label={wrapLabel}
            aria-pressed={wrapped}
            title={wrapLabel}
            onClick={() => setWrapped((current) => !current)}
            className="aria-pressed:bg-emerald-50 aria-pressed:text-emerald-700 dark:aria-pressed:bg-emerald-400/10 dark:aria-pressed:text-emerald-300"
          >
            <TextWrap aria-hidden="true" size={14} />
          </Button>
          {copyable ? (
            <CopyButton value={code} label={copyLabel} copiedLabel={copiedLabel} size="xs" />
          ) : null}
        </div>
      </div>
      <pre
        id={codeId}
        role="region"
        tabIndex={0}
        aria-labelledby={hasLabel ? labelId : undefined}
        aria-label={hasLabel ? undefined : ariaLabel}
        className={codeBlockPreVariants({ wrap: wrapped })}
      >
        <code>{visibleCode}</code>
      </pre>
      {collapsible ? (
        <div className="border-t border-gray-200 px-3 py-1.5 dark:border-gray-800">
          <Button
            type="button"
            variant="text"
            size="xs"
            aria-expanded={expanded}
            aria-controls={codeId}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? collapseLabel : expandLabel(lines.length)}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
