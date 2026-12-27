"use client";

import { useId, useMemo, useState } from "react";

import { Command } from "../Command/Command";
import { CommandEmpty } from "../Command/CommandEmpty";
import { CommandGroup } from "../Command/CommandGroup";
import { CommandInput } from "../Command/CommandInput";
import { CommandItem } from "../Command/CommandItem";
import { CommandList } from "../Command/CommandList";
import { fieldLabelVariants, type FieldSize } from "../Field/_base";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { AutocompleteStatus } from "../Autocomplete/AutocompleteStatus";
import {
  ASYNC_OPTIONS_DEFAULTS,
  defaultMinCharsText,
  useAsyncOptions,
} from "../Autocomplete/useAsyncOptions";
import { cn } from "../../utils/cn";

export type AutocompleteOption<V extends string | number> = {
  value: V;
  label: string;
  hint?: string;
};

export interface AutocompleteMultiselectProps<V extends string | number> {
  label?: string;
  /**
   * The options to filter as the user types. With `loadOptions` the list shows the loaded options
   * instead, and `options` only supplies the labels of selected values that are not among them,
   * for example values restored from the URL.
   */
  options: AutocompleteOption<V>[];
  selected: V[];
  onChange: (next: V[]) => void;
  /**
   * Async mode: loads the options for the typed text (trimmed) instead of filtering `options`.
   * Calls are debounced; `signal` aborts when the text changes, the list closes or the field
   * unmounts. Picked options keep their labels after the loaded options change.
   */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<readonly AutocompleteOption<V>[]>;
  /** Async mode: characters to type before loading starts. Defaults to 1; 0 loads on open. */
  minChars?: number;
  /** Async mode: wait after the last keystroke before loading. Defaults to 250 ms. */
  debounceMs?: number;
  /** Async mode: shown while options load. */
  loadingText?: string;
  /** Async mode: shown when loading fails; typing again retries. */
  errorText?: string;
  /** Async mode: shown while the text is shorter than `minChars`. */
  minCharsText?: string;
  placeholder?: string;
  emptyText?: string;
  error?: boolean;
  helperText?: string;
  /** Max chips visible inline before collapsing to a "+N more" indicator. Defaults to 3. */
  maxChips?: number;
  className?: string;
  disabled?: boolean;
  /** The label size, as on the other kit fields (`InputField`, `SelectField`). Defaults to `md`. */
  fieldSize?: FieldSize;
}

export function AutocompleteMultiselect<V extends string | number>({
  label,
  options,
  selected,
  onChange,
  loadOptions,
  minChars = ASYNC_OPTIONS_DEFAULTS.minChars,
  debounceMs = ASYNC_OPTIONS_DEFAULTS.debounceMs,
  loadingText = ASYNC_OPTIONS_DEFAULTS.loadingText,
  errorText = ASYNC_OPTIONS_DEFAULTS.errorText,
  minCharsText = defaultMinCharsText(minChars),
  placeholder = "Search...",
  emptyText = "No matches",
  error = false,
  helperText,
  maxChips = 3,
  className,
  disabled = false,
  fieldSize = "md",
}: AutocompleteMultiselectProps<V>) {
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  /** Async mode: every picked option, so chips keep their labels when the loaded options change. */
  const [pickedOptions, setPickedOptions] = useState<ReadonlyMap<V, AutocompleteOption<V>>>(
    () => new Map(),
  );
  const asyncMode = loadOptions !== undefined;
  const asyncOptions = useAsyncOptions({ loadOptions, query, open, minChars, debounceMs });
  const listOptions = asyncMode ? asyncOptions.options : options;

  const optionMap = useMemo(() => {
    const map = new Map<V, AutocompleteOption<V>>();
    // Async mode: loaded options win over `options`, which win over remembered picks.
    if (asyncMode) for (const [v, o] of pickedOptions) map.set(v, o);
    for (const o of options) map.set(o.value, o);
    if (asyncMode) for (const o of listOptions) map.set(o.value, o);
    return map;
  }, [asyncMode, pickedOptions, options, listOptions]);
  const selectedSet = useMemo(() => new Set<V>(selected), [selected]);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    // The search text starts empty each time the list opens.
    if (!next) setQuery("");
  };

  const toggle = (option: AutocompleteOption<V>) => {
    const value = option.value;
    if (selectedSet.has(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      if (asyncMode) setPickedOptions((current) => new Map(current).set(value, option));
      onChange([...selected, value]);
    }
  };

  const removeOne = (value: V) => {
    onChange(selected.filter((v) => v !== value));
  };

  const clearAll = () => {
    if (selected.length > 0) onChange([]);
  };

  const chips = selected.slice(0, maxChips);
  const overflow = selected.length - chips.length;

  return (
    <div className={cn("flex flex-col", className)}>
      {label && (
        <label htmlFor={triggerId} className={fieldLabelVariants({ fieldSize })}>
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <button
            id={triggerId}
            type="button"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              // Square corners by design (first release): no `rounded-*` on the combobox trigger.
              "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-none border bg-[#0b0d0f] px-2.5 py-1 text-left text-sm text-gray-100 transition-all",
              error
                ? "border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-400/20 focus:border-rose-400"
                : "border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 focus:border-emerald-400",
              disabled && "opacity-60 cursor-not-allowed",
            )}
          >
            {selected.length === 0 ? (
              <span className="text-sm text-gray-400 dark:text-gray-500">{placeholder}</span>
            ) : (
              <>
                {chips.map((v) => {
                  const opt = optionMap.get(v);
                  const text = opt?.label ?? String(v);
                  return (
                    <span
                      key={String(v)}
                      className="inline-flex max-w-[40%] items-center gap-1 rounded-full bg-teal-500/15 px-2 py-0.5 text-xs font-medium text-teal-700 dark:text-teal-200"
                    >
                      <span className="truncate">{text}</span>
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Remove ${text}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeOne(v);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            e.preventDefault();
                            removeOne(v);
                          }
                        }}
                        className="cursor-pointer rounded-full px-0.5 text-teal-500 hover:text-teal-300 dark:text-teal-300 dark:hover:text-teal-100"
                      >
                        ×
                      </span>
                    </span>
                  );
                })}
                {overflow > 0 && (
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    +{overflow}
                  </span>
                )}
                <span
                  role="button"
                  tabIndex={0}
                  aria-label="Clear all"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearAll();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      e.preventDefault();
                      clearAll();
                    }
                  }}
                  className="ml-auto cursor-pointer rounded-full px-1.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  Clear
                </span>
              </>
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
          <Command shouldFilter={!asyncMode}>
            <CommandInput placeholder={placeholder} value={query} onValueChange={setQuery} />
            {asyncMode ? (
              <AutocompleteStatus
                status={asyncOptions.status}
                hasOptions={listOptions.length > 0}
                minCharsText={minCharsText}
                loadingText={loadingText}
                errorText={errorText}
                emptyText={emptyText}
              />
            ) : null}
            <CommandList
              aria-busy={asyncMode && asyncOptions.status === "loading" ? true : undefined}
            >
              {asyncMode ? null : <CommandEmpty>{emptyText}</CommandEmpty>}
              <CommandGroup>
                {listOptions.map((opt) => {
                  const active = selectedSet.has(opt.value);
                  return (
                    <CommandItem
                      key={String(opt.value)}
                      value={`${opt.label} ${opt.hint ?? ""} ${String(opt.value)}`}
                      onSelect={() => toggle(opt)}
                    >
                      <span
                        className={cn(
                          "inline-flex h-4 w-4 items-center justify-center rounded border text-[10px]",
                          active ? "border-teal-500 bg-teal-500 text-white" : "border-gray-400/60",
                        )}
                        aria-hidden="true"
                      >
                        {active ? "✓" : ""}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{opt.label}</span>
                        {opt.hint && (
                          <span className="truncate text-[10px] uppercase tracking-wider text-gray-500">
                            {opt.hint}
                          </span>
                        )}
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {helperText && (
        <p
          className={cn(
            "mt-1.5 text-xs",
            error ? "text-rose-400" : "text-gray-500 dark:text-gray-400",
          )}
        >
          {helperText}
        </p>
      )}
    </div>
  );
}
