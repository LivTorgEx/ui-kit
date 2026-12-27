"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { Badge, type BadgeVariant } from "../Badge/Badge";
import { Button, type ButtonSize, type ButtonVariant } from "../Button/Button";
import { Command } from "../Command/Command";
import { CommandEmpty } from "../Command/CommandEmpty";
import { CommandGroup } from "../Command/CommandGroup";
import { CommandInput } from "../Command/CommandInput";
import { CommandItem } from "../Command/CommandItem";
import { CommandList } from "../Command/CommandList";
import { fieldLabelVariants, type FieldSize } from "../Field/_base";
import { Icon, type IconComponent } from "../Icon/Icon";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { Text } from "../Text/Text";
import { cn } from "../../utils/cn";
import { AutocompleteStatus } from "./AutocompleteStatus";
import { autocompleteTriggerVariants } from "./autocompleteVariants";
import { ASYNC_OPTIONS_DEFAULTS, defaultMinCharsText, useAsyncOptions } from "./useAsyncOptions";

export type AutocompleteSelectOption<V extends string | number> = {
  value: V;
  label: string;
  hint?: string;
  group?: string;
  badge?: {
    label: string;
    variant?: BadgeVariant;
  };
  metric?: {
    label: string;
    value: string;
  };
  disabled?: boolean;
};

export interface AutocompleteProps<V extends string | number> {
  label?: string;
  /**
   * The options to filter as the user types. With `loadOptions` the list shows the loaded options
   * instead, and `options` only supplies the label of a selected value that is not among them,
   * for example a value restored from the URL.
   */
  options: AutocompleteSelectOption<V>[];
  value: V | null;
  onChange: (next: V | null) => void;
  /**
   * Async mode: loads the options for the typed text (trimmed) instead of filtering `options`.
   * Calls are debounced; `signal` aborts when the text changes, the list closes or the field
   * unmounts. A picked option keeps its label after the loaded options change.
   */
  loadOptions?: (
    query: string,
    signal: AbortSignal,
  ) => Promise<readonly AutocompleteSelectOption<V>[]>;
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
  searchPlaceholder?: string;
  emptyText?: string;
  variant?: "default" | "compact";
  contentWidth?: "trigger" | "wide";
  endIcon?: IconComponent;
  triggerContent?: ReactNode;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  className?: string;
  disabled?: boolean;
  /** The label size, as on the other kit fields (`InputField`, `SelectField`). Defaults to `md`. */
  fieldSize?: FieldSize;
}

export function Autocomplete<V extends string | number>({
  label,
  options,
  value,
  onChange,
  loadOptions,
  minChars = ASYNC_OPTIONS_DEFAULTS.minChars,
  debounceMs = ASYNC_OPTIONS_DEFAULTS.debounceMs,
  loadingText = ASYNC_OPTIONS_DEFAULTS.loadingText,
  errorText = ASYNC_OPTIONS_DEFAULTS.errorText,
  minCharsText = defaultMinCharsText(minChars),
  placeholder = "Select an option",
  searchPlaceholder = "Search...",
  emptyText = "No matches",
  variant = "default",
  contentWidth = "trigger",
  endIcon,
  triggerContent,
  triggerVariant,
  triggerSize = "md",
  className,
  disabled = false,
  fieldSize = "md",
}: AutocompleteProps<V>) {
  const triggerId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  /** Async mode: the last picked option, so its label stays when the loaded options change. */
  const [pickedOption, setPickedOption] = useState<AutocompleteSelectOption<V> | null>(null);
  const asyncMode = loadOptions !== undefined;
  const asyncOptions = useAsyncOptions({ loadOptions, query, open, minChars, debounceMs });
  const listOptions = asyncMode ? asyncOptions.options : options;
  const selectedOption = asyncMode
    ? (listOptions.find((option) => option.value === value) ??
      options.find((option) => option.value === value) ??
      (pickedOption?.value === value ? pickedOption : undefined))
    : options.find((option) => option.value === value);
  const groupedOptions = useMemo(() => {
    const groups = new Map<string | undefined, AutocompleteSelectOption<V>[]>();

    listOptions.forEach((option) => {
      const group = groups.get(option.group) ?? [];
      group.push(option);
      groups.set(option.group, group);
    });

    return [...groups.entries()];
  }, [listOptions]);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    // The search text starts empty each time the list opens.
    if (!next) setQuery("");
  };

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      {label && (
        <label htmlFor={triggerId} className={fieldLabelVariants({ fieldSize })}>
          {label}
        </label>
      )}
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button
            id={triggerId}
            type="button"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            variant={triggerVariant ?? (variant === "compact" ? "ghost" : "field")}
            size={triggerSize}
            className={autocompleteTriggerVariants({ size: triggerSize })}
          >
            {triggerContent ?? (
              <>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <Text
                      as="span"
                      variant="body-sm"
                      tone={
                        selectedOption ? (variant === "compact" ? "inverse" : "default") : "muted"
                      }
                      weight={selectedOption ? "medium" : "normal"}
                      truncate
                    >
                      {selectedOption?.label ?? placeholder}
                    </Text>
                    {selectedOption?.badge && (
                      <Badge variant={selectedOption.badge.variant}>
                        {selectedOption.badge.label}
                      </Badge>
                    )}
                  </div>
                  {selectedOption?.hint && (
                    <Text as="span" variant="caption" tone="muted" truncate>
                      {selectedOption.hint}
                    </Text>
                  )}
                </div>
                {selectedOption?.metric && (
                  <div className="flex shrink-0 items-baseline justify-end gap-1 text-right">
                    <Text as="span" variant="label" tone="subtle">
                      {selectedOption.metric.label}
                    </Text>
                    <Text as="span" variant="metric" tone="inverse" weight="semibold">
                      {selectedOption.metric.value}
                    </Text>
                  </div>
                )}
                {endIcon && <Icon icon={endIcon} size="sm" tone="muted" />}
              </>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(
            contentWidth === "wide"
              ? "w-96 max-w-[calc(100vw-2rem)]"
              : "w-[var(--radix-popover-trigger-width)]",
            "p-0",
          )}
          align="start"
        >
          <Command shouldFilter={!asyncMode}>
            <CommandInput placeholder={searchPlaceholder} value={query} onValueChange={setQuery} />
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
              {groupedOptions.map(([group, groupOptions]) => {
                const items = groupOptions.map((option) => (
                  <CommandItem
                    key={String(option.value)}
                    value={`${option.label} ${option.hint ?? ""} ${group ?? ""} ${String(option.value)}`}
                    disabled={option.disabled}
                    onSelect={() => {
                      if (asyncMode) setPickedOption(option);
                      onChange(option.value);
                      changeOpen(false);
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-2">
                        <Text as="span" variant="body-sm" tone="inverse" weight="medium" truncate>
                          {option.label}
                        </Text>
                        {option.badge && (
                          <Badge variant={option.badge.variant}>{option.badge.label}</Badge>
                        )}
                      </div>
                      {option.hint && (
                        <Text as="span" variant="caption" tone="muted" truncate>
                          {option.hint}
                        </Text>
                      )}
                    </div>
                    {option.metric && (
                      <div className="flex shrink-0 items-baseline justify-end gap-1 text-right">
                        <Text as="span" variant="label" tone="subtle">
                          {option.metric.label}
                        </Text>
                        <Text as="span" variant="metric" tone="inverse" weight="semibold">
                          {option.metric.value}
                        </Text>
                      </div>
                    )}
                  </CommandItem>
                ));

                return group ? (
                  <CommandGroup key={group} heading={`${group} (${groupOptions.length})`}>
                    {items}
                  </CommandGroup>
                ) : (
                  items
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
